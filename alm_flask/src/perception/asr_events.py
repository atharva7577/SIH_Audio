# src/perception/asr_events.py
import os
import io
import csv
import urllib.request
from pathlib import Path

import numpy as np
import torch
import torchaudio

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

# ----- Config for panns labels file -----
PANN_HOME = Path(os.path.expanduser("~")) / "panns_data"
PANN_HOME.mkdir(parents=True, exist_ok=True)
LABELS_CSV = PANN_HOME / "class_labels_indices.csv"
# Use GitHub raw (Zenodo link is flaky)
LABELS_URL = (
    "https://raw.githubusercontent.com/qiuqiangkong/"
    "audioset_tagging_cnn/master/metadata/class_labels_indices.csv"
)

_at = None         # AudioTagging wrapper
_labels = None     # list[str]


def _download_labels_csv():
    """Download the AudioSet labels CSV to LABELS_CSV using urllib (works on Windows)."""
    tmp_path = LABELS_CSV.with_suffix(".tmp")
    urllib.request.urlretrieve(LABELS_URL, tmp_path)
    tmp_path.replace(LABELS_CSV)


def _read_labels_csv(path: Path) -> list[str]:
    """Read labels from CSV; expect header with display_name and >= 527 rows."""
    with path.open("r", encoding="utf-8") as f:
        text = f.read()

    # Guard: if it’s an HTML error page
    if text.lstrip().startswith("<") and "</html>" in text.lower():
        raise ValueError("Labels CSV looks like HTML, not CSV")

    f = io.StringIO(text)
    reader = csv.DictReader(f)
    if "display_name" not in reader.fieldnames:
        raise ValueError("CSV missing 'display_name' column")
    labels = [row["display_name"] for row in reader if row.get("display_name")]
    if len(labels) < 500:  # AudioSet has 527 classes
        raise ValueError(f"Too few labels parsed: {len(labels)}")
    return labels


def _ensure_labels():
    """Ensure LABELS_CSV exists and is valid; load labels into _labels."""
    global _labels
    if _labels is not None:
        return

    needs_download = False
    if not LABELS_CSV.exists():
        needs_download = True
    else:
        try:
            _ = _read_labels_csv(LABELS_CSV)
        except Exception:
            needs_download = True

    if needs_download:
        LABELS_CSV.parent.mkdir(parents=True, exist_ok=True)
        _download_labels_csv()

    _labels = _read_labels_csv(LABELS_CSV)


def _ensure_32k_mono(wav_path: str):
    """Load audio -> 32 kHz mono float32 numpy array as PANNs expects."""
    wav, sr = torchaudio.load(wav_path)  # (C, T)
    if wav.size(0) > 1:
        wav = wav.mean(dim=0, keepdim=True)
    if sr != 32000:
        wav = torchaudio.functional.resample(wav, orig_freq=sr, new_freq=32000)
    return wav.squeeze(0).detach().cpu().numpy().astype(np.float32)  # (T,)


def _get_evt():
    """
    Lazy-load the PANNs AudioTagging model AFTER making sure labels CSV is valid.
    We import panns_inference only here to avoid it importing a bad CSV on module import.
    """
    global _at, _labels
    if _at is None:
        _ensure_labels()  # makes sure labels CSV exists and is valid
        from panns_inference import AudioTagging  # local import by design

        # NOTE: we rely on the default checkpoint discovery in panns_inference.
        # If you manually downloaded the .pth, you can pass checkpoint_path=...
        _at = AudioTagging(checkpoint_path=None, device=DEVICE)
        # Make sure the wrapped model is in eval mode
        _at.model.eval()

    return _at, _labels


def run_events(wav_path: str, topk: int = 5):
    """
    Returns top-k audio tags:
    [
      {"label": "Airplane", "score": 0.91},
      ...
    ]
    """
    at, labels = _get_evt()
    audio_32k = _ensure_32k_mono(wav_path)              # numpy (T,)
    x = torch.from_numpy(audio_32k)[None, :].to(DEVICE) # tensor (1, T)  <-- key fix

    with torch.inference_mode():
        # Call the underlying model directly to avoid the 1D shape bug in .inference()
        output = at.model(x, None)                      # dict with 'clipwise_output'
        clipwise = output["clipwise_output"]            # (1, 527)
        probs = clipwise[0].detach().cpu().numpy()

    idx = np.argsort(-probs)[:topk].tolist()
    return [{"label": labels[i], "score": float(probs[i])} for i in idx]
