import os, uuid, json
from flask import Flask, request, jsonify
from dotenv import load_dotenv
from pathlib import Path

load_dotenv()
BASE = Path(__file__).parent.resolve()
DATA = BASE / "data"
RAW = DATA / "raw_audio"
FEAT = DATA / "features"
JSONL = DATA / "jsonl"
OUT = DATA / "lora_out"

for p in [RAW, FEAT, JSONL, OUT]:
    p.mkdir(parents=True, exist_ok=True)

from src.perception.vad_diar import run_vad_diarization
from src.perception.asr import run_asr
from src.perception.asr_events import run_events
from src.fuse.fuse_tokens import build_examples, write_sft_jsonl
from src.train.train_lora import train_lora
from src.infer.infer_qa import load_lora_model, answer_question

app = Flask(__name__)
model_cache = {"pipe": None}  # lazy-load LoRA model

@app.route("/ingest", methods=["POST"])
def ingest():
    """
    Upload audio -> run VAD/diar + ASR + events -> store feature JSON
    returns feature_id
    """
    if "file" not in request.files:
        return jsonify({"error":"no file"}), 400
    f = request.files["file"]
    auid = str(uuid.uuid4())
    ext = os.path.splitext(f.filename)[1] or ".wav"
    wav_path = RAW / f"{auid}{ext}"
    f.save(wav_path)

    # 1) VAD + diar
    diar = run_vad_diarization(str(wav_path))
    # 2) ASR
    asr = run_asr(str(wav_path))
    # 3) Events
    events = run_events(str(wav_path))

    feat = {"audio_id": auid, "audio_path": str(wav_path), "diar": diar, "asr": asr, "events": events}
    feat_path = FEAT / f"{auid}.json"
    feat_path.write_text(json.dumps(feat, ensure_ascii=False, indent=2))
    return jsonify({"feature_id": auid})

@app.route("/build_qa", methods=["POST"])
def build_qa():
    """
    Build QA examples from features (auto + templated) -> write train/valid jsonl
    body: { "feature_ids": ["..", ".."], "lang": "hi-IN", "split_ratio": 0.9 }
    """
    body = request.get_json(force=True)
    fids = body.get("feature_ids", [])
    lang = body.get("lang", "en")
    split_ratio = float(body.get("split_ratio", 0.9))

    feats = []
    for fid in fids:
        p = FEAT / f"{fid}.json"
        if p.exists():
            feats.append(json.loads(p.read_text()))
    exs = build_examples(feats, default_lang=lang)
    train_path, valid_path = write_sft_jsonl(exs, JSONL, split_ratio=split_ratio)
    return jsonify({"train_jsonl": str(train_path), "valid_jsonl": str(valid_path), "count": len(exs)})

@app.route("/train", methods=["POST"])
def train():
    """
    LoRA train on jsonl
    body: { "train_jsonl": "...", "valid_jsonl": "...", "epochs": 3 }
    """
    body = request.get_json(force=True)
    train_jsonl = body["train_jsonl"]
    valid_jsonl = body["valid_jsonl"]
    epochs = int(body.get("epochs", 3))
    ckpt_dir = OUT / f"run_{uuid.uuid4().hex[:8]}"
    ckpt_dir.mkdir(parents=True, exist_ok=True)
    train_lora(train_jsonl, valid_jsonl, str(ckpt_dir), epochs=epochs)
    # reset cache
    model_cache["pipe"] = None
    return jsonify({"checkpoint_dir": str(ckpt_dir)})

@app.route("/qa", methods=["POST"])
def qa():
    """
    Answer a question about a new or existing audio.
    Accepts either feature_id OR file upload.
    body fields: question (required)
    """
    question = request.form.get("question") or (request.json or {}).get("question")
    if not question:
        return jsonify({"error":"question required"}), 400

    feat = None
    if "file" in request.files:
        f = request.files["file"]
        auid = str(uuid.uuid4())
        ext = os.path.splitext(f.filename)[1] or ".wav"
        wav_path = RAW / f"{auid}{ext}"
        f.save(wav_path)
        diar = run_vad_diarization(str(wav_path))
        asr = run_asr(str(wav_path))
        events = run_events(str(wav_path))
        feat = {"audio_id": auid, "audio_path": str(wav_path), "diar": diar, "asr": asr, "events": events}
    else:
        data = request.get_json(force=True)
        fid = data.get("feature_id")
        p = FEAT / f"{fid}.json"
        if not p.exists():
            return jsonify({"error":"feature not found"}), 404
        feat = json.loads(p.read_text())

    # build single-turn prompt
    from src.fuse.fuse_tokens import features_to_prompt
    input_tokens = features_to_prompt(feat)

    if model_cache["pipe"] is None:
        # load latest checkpoint (or base with no adapters)
        latest = sorted(OUT.glob("run_*/final"), key=os.path.getmtime)
        ckpt = str(latest[-1]) if latest else None
        model_cache["pipe"] = load_lora_model(ckpt_dir=ckpt)

    ans = answer_question(model_cache["pipe"], input_tokens, question)
    return jsonify({"answer": ans, "input_tokens_preview": input_tokens[:4000]})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=7860, debug=True)
