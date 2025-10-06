import os, json
from datasets import load_dataset
from transformers import AutoTokenizer, AutoModelForCausalLM, TrainingArguments, Trainer, DataCollatorForLanguageModeling
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
import bitsandbytes as bnb
import torch

LLM_BASE = os.getenv("LLM_BASE","TinyLlama/TinyLlama-1.1B-Chat-v1.0")
MAXLEN = int(os.getenv("MAX_SEQ_LEN","2048"))

def _format_row(ex):
    sys = "You are an Audio Scene Assistant. Use events, speakers, and transcripts."
    prompt = f"{ex['input_tokens']}\n\nQuestion: {ex['q']}\nAnswer:"
    return {"text": f"<|system|>\n{sys}\n<|user|>\n{prompt}\n<|assistant|>\n{ex['a']}"}

def train_lora(train_jsonl, valid_jsonl, out_dir, epochs=3):
    tok = AutoTokenizer.from_pretrained(LLM_BASE, use_fast=True)
    model = AutoModelForCausalLM.from_pretrained(
        LLM_BASE,
        device_map=os.getenv("DEVICE_MAP","auto"),
        torch_dtype=torch.bfloat16 if torch.cuda.is_available() else torch.float32,
        load_in_4bit=True,
        quantization_config=bnb.nn.quantization.QuantizationConfig(load_in_4bit=True),
    )
    model = prepare_model_for_kbit_training(model)
    peft_cfg = LoraConfig(r=8, lora_alpha=16, lora_dropout=0.05,
                          target_modules=["q_proj","k_proj","v_proj","o_proj"])
    model = get_peft_model(model, peft_cfg)

    ds = load_dataset("json", data_files={"train":train_jsonl, "valid":valid_jsonl})
    ds = ds.map(_format_row)
    def tokenize(b):
        out = tok(b["text"], truncation=True, max_length=MAXLEN)
        out["labels"] = out["input_ids"].copy()
        return out
    dsc = ds.map(tokenize, batched=True, remove_columns=ds["train"].column_names)
    coll = DataCollatorForLanguageModeling(tok, mlm=False)

    args = TrainingArguments(
        output_dir=out_dir, num_train_epochs=epochs,
        per_device_train_batch_size=1, gradient_accumulation_steps=16,
        learning_rate=2e-4, logging_steps=20, save_steps=500,
        bf16=torch.cuda.is_available(), evaluation_strategy="steps",
        eval_steps=500
    )
    trainer = Trainer(model=model, args=args,
                      train_dataset=dsc["train"], eval_dataset=dsc["valid"],
                      data_collator=coll)
    trainer.train()
    (os.path.join(out_dir,"final") and os.makedirs(os.path.join(out_dir,"final"), exist_ok=True))
    model.save_pretrained(os.path.join(out_dir,"final"))
