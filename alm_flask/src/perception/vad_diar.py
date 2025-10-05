import librosa
import numpy as np
from resemblyzer import VoiceEncoder
from spectralcluster import SpectralClusterer, RefinementOptions, RefinementName
import torch

# --- Silero VAD (returns model, utils) ---
vad_model, utils = torch.hub.load(
    repo_or_dir="snakers4/silero-vad",
    model="silero_vad",
    trust_repo=True
)
# utils has EXACTLY 5 items:
# (get_speech_timestamps, save_audio, read_audio, VADIterator, collect_chunks)
(get_speech_timestamps, save_audio, read_audio, VADIterator, collect_chunks) = utils


def run_vad_diarization(wav_path: str, sr=16000):
    """
    Runs VAD using Silero + speaker diarization using resemblyzer embeddings
    and spectral clustering with autotune enabled.
    Returns list of {spk, t0, t1} segments.
    """
    # --- VAD ---
    wav = read_audio(wav_path, sampling_rate=sr)
    ts = get_speech_timestamps(wav, vad_model, sampling_rate=sr)
    segs = [(t["start"] / sr, t["end"] / sr) for t in ts]
    if not segs:
        return []

    # --- Extract speaker embeddings ---
    enc = VoiceEncoder()
    y, _ = librosa.load(wav_path, sr=sr, mono=True)
    embs, spans = [], []
    for t0, t1 in segs:
        clip = y[int(t0 * sr):int(t1 * sr)]
        if len(clip) < int(0.3 * sr):
            continue
        embs.append(enc.embed_utterance(clip))
        spans.append((t0, t1))

    if len(embs) < 2:
        # only one speaker
        return [{"spk": "S1", "t0": float(t0), "t1": float(t1)} for t0, t1 in spans]

    # --- Spectral clustering with proper refinement sequence ---
    try:
        refinement_opts = RefinementOptions(
            refinement_sequence=[
                RefinementName.GaussianBlur,
                RefinementName.RowWiseThreshold,   # required for autotune
                RefinementName.Symmetrize,
                RefinementName.Diffuse,
                RefinementName.RowWiseNormalize,
            ],
            gaussian_blur_sigma=1.0,
        )

        clust = SpectralClusterer(
            min_clusters=1,
            max_clusters=4,
            autotune=True,  # keep autotune ON
            refinement_options=refinement_opts
        )

        labels = clust.predict(np.vstack(embs))

    except Exception as e:
        # Fallback to single speaker if clustering fails
        print(f"[WARN] Diarization clustering failed: {e}")
        labels = np.zeros(len(spans), dtype=int)

    # --- Build diarization segments ---
    diar = [
        {"spk": f"S{int(l)+1}", "t0": float(t0), "t1": float(t1)}
        for (t0, t1), l in zip(spans, labels)
    ]
    return diar
