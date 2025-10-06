import os, torch
from transformers import AutoTokenizer, AutoModelForCausalLM
from peft import PeftModel

LLM_BASE = os.getenv("LLM_BASE","TinyLlama/TinyLlama-1.1B-Chat-v1.0")
MAXLEN = int(os.getenv("MAX_SEQ_LEN","2048"))

def load_lora_model(ckpt_dir=None):
    tok = AutoTokenizer.from_pretrained(LLM_BASE)
    model = AutoModelForCausalLM.from_pretrained(
        LLM_BASE,
        device_map=os.getenv("DEVICE_MAP","auto"),
        load_in_4bit=True
    )
    if ckpt_dir:
        model = PeftModel.from_pretrained(model, ckpt_dir)
    return {"tok": tok, "model": model}

def answer_question(pipe, input_tokens: str, question: str) -> str:
    tok, model = pipe["tok"], pipe["model"]
    prompt = (
        "<|system|>\nYou are an Audio Scene Assistant.\n"
        f"<|user|>\n{input_tokens}\n\nQuestion: {question}\nAnswer:\n<|assistant|>\n"
    )
    ids = tok(prompt, return_tensors="pt", truncation=True, max_length=MAXLEN).to(model.device)
    with torch.inference_mode():
        out = model.generate(**ids, max_new_tokens=256, do_sample=False)
    return tok.decode(out[0][ids["input_ids"].shape[1]:], skip_special_tokens=True).strip()
