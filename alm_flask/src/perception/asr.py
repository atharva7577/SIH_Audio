import torch
import torchaudio
from faster_whisper import WhisperModel

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
_model = None

def _get_asr_model():
    """Lazy-load Whisper ASR model (small) using faster-whisper."""
    global _model
    if _model is None:
        _model = WhisperModel("small", device=DEVICE, compute_type="int8")
    return _model

def run_asr(wav_path: str):
    """
    Runs speech-to-text on the given audio file.
    Returns the transcription string.
    """
    model = _get_asr_model()
    segments, info = model.transcribe(wav_path, beam_size=5)
    text = " ".join([seg.text for seg in segments])
    return text.strip()
