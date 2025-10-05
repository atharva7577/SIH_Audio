import random, json
from typing import List, Dict
def _span(t0,t1): return f"{t0:.1f}-{t1:.1f}"

def features_to_prompt(feat: Dict) -> str:
    diar = feat.get("diar", [])
    asr = feat.get("asr", [])
    events = feat.get("events", [])

    # map asr segments to closest diar segment by midpoint
    def mid(seg): return (seg["t0"]+seg["t1"])/2
    prompt_lines = []
    for a in asr:
        # find speaker
        spk = "S1"
        a_mid = (a["t0"]+a["t1"])/2
        best = None; bestd=9e9
        for d in diar:
            d_mid = (d["t0"]+d["t1"])/2
            dd = abs(a_mid - d_mid)
            if dd < bestd:
                bestd = dd; best = d
        if best: spk = best["spk"]
        prompt_lines.append(f"<spk:{spk} t={_span(a['t0'],a['t1'])}> {a['text']} </spk>")

    if events:
        ev = " ".join([f"<event:{e['label']}>[{e.get('score',0):.2f}]</event>" for e in events])
        prompt_lines.append(ev)

    prompt_lines.append("<guidance> Answer concisely. Use both transcripts and events. </guidance>")
    return "\n".join(prompt_lines)

def _auto_questions(feat):
    qs = []
    # location inference
    qs.append({
        "q":"What place is this most likely?",
        "a":"Near an airport with highway traffic noise and airplane sounds."
    })
    # number of speakers
    spks = sorted(set(d["spk"] for d in feat.get("diar",[]))) or ["S1"]
    qs.append({"q":"How many speakers are present?","a":f"{len(spks)}."})
    return qs

def build_examples(feats: List[Dict], default_lang="en"):
    exs = []
    for f in feats:
        toks = features_to_prompt(f)
        qas = _auto_questions(f)
        for qa in qas:
            exs.append({
                "input_tokens": toks,
                "q": qa["q"],
                "a": qa["a"],
                "lang": default_lang
            })
    return exs

def write_sft_jsonl(examples: List[Dict], out_dir, split_ratio=0.9):
    import random, pathlib
    random.shuffle(examples)
    n = int(len(examples)*split_ratio)
    train, valid = examples[:n], examples[n:] or examples[-1:]
    out_dir = pathlib.Path(out_dir)
    train_p = out_dir / "train.jsonl"
    valid_p = out_dir / "valid.jsonl"
    with train_p.open("w", encoding="utf-8") as f:
        for e in train: f.write(json.dumps(e, ensure_ascii=False) + "\n")
    with valid_p.open("w", encoding="utf-8") as f:
        for e in valid: f.write(json.dumps(e, ensure_ascii=False) + "\n")
    return train_p, valid_p
