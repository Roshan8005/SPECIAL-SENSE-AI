"""
Hardware-aware QLoRA fine-tuning script for Master Syllabus (master-tutor).
- 12+ GB VRAM: Qwen/Qwen2.5-7B-Instruct
- 6-8 GB VRAM: Qwen/Qwen2.5-3B-Instruct (or meta-llama/Llama-3.2-3B-Instruct)
- CPU-only: exits with guidance to use training/train_colab_unsloth.ipynb on Colab T4.
"""

from pathlib import Path
import sys


def detect_vram_gb() -> float:
    try:
        import torch

        if torch.cuda.is_available():
            props = torch.cuda.get_device_properties(0)
            return round(props.total_memory / (1024**3), 2)
    except Exception:
        pass
    return 0.0


def select_base_model(vram_gb: float) -> str | None:
    if vram_gb >= 12.0:
        return "Qwen/Qwen2.5-7B-Instruct"
    if vram_gb >= 6.0:
        return "Qwen/Qwen2.5-3B-Instruct"
    return None


def main() -> None:
    vram = detect_vram_gb()
    model_id = select_base_model(vram)
    if model_id is None:
        print(
            f"[CPU-Only Detected | VRAM={vram} GB] Local QLoRA training is disabled on CPU-only hardware.\n"
            "Use training/train_colab_unsloth.ipynb on a free Google Colab T4 GPU (15 GB VRAM),\n"
            "export the Q4_K_M .gguf file, and run: ollama create master-tutor -f training/Modelfile"
        )
        sys.exit(0)

    print(f"[GPU Detected | VRAM={vram} GB] Selected base model: {model_id}")
    from datasets import load_dataset
    from peft import LoraConfig
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
    from trl import SFTConfig, SFTTrainer

    dataset_path = Path(__file__).resolve().parent / "dataset_all.jsonl"
    out_dir = Path(__file__).resolve().parent / "checkpoints" / "master-tutor-qlora"

    bnb = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16,
        bnb_4bit_use_double_quant=True,
    )
    tokenizer = AutoTokenizer.from_pretrained(model_id)
    model = AutoModelForCausalLM.from_pretrained(model_id, quantization_config=bnb, device_map="auto")
    ds = load_dataset("json", data_files=str(dataset_path), split="train")

    lora = LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05, bias="none", task_type="CAUSAL_LM")
    args = SFTConfig(
        output_dir=str(out_dir),
        per_device_train_batch_size=2,
        gradient_accumulation_steps=4,
        num_train_epochs=2,
        learning_rate=2e-4,
        logging_steps=10,
        save_strategy="epoch",
    )
    trainer = SFTTrainer(model=model, args=args, train_dataset=ds, peft_config=lora, processing_class=tokenizer)
    trainer.train()
    trainer.save_model(str(out_dir))
    print(f"Saved QLoRA adapter to {out_dir}")


if __name__ == "__main__":
    main()
