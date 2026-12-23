"""
Unified LLM provider router supporting:
- Ollama local backend (default: http://localhost:11434, model: master-tutor)
- Optional BYOK cloud APIs: Gemini, Groq, OpenRouter (OpenAI-compatible)
"""

import json
import os
from typing import Any, Dict, List, Optional
import urllib.error
import urllib.request


PROVIDER_ENDPOINTS = {
    "groq": "https://api.groq.com/openai/v1/chat/completions",
    "openrouter": "https://openrouter.ai/api/v1/chat/completions",
}


class LLMRouter:
    def __init__(self, ollama_url: str | None = None):
        self.ollama_url = (ollama_url or os.environ.get("OLLAMA_URL", "http://localhost:11434")).rstrip("/")

    def ollama_status(self) -> Dict[str, Any]:
        try:
            req = urllib.request.Request(f"{self.ollama_url}/api/tags", method="GET")
            with urllib.request.urlopen(req, timeout=1.0) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                models = [m.get("name", "") for m in data.get("models", [])]
                return {"online": True, "url": self.ollama_url, "models": models}
        except Exception as exc:
            return {"online": False, "url": self.ollama_url, "models": [], "error": str(exc)}

    def chat(
        self,
        messages: List[Dict[str, str]],
        provider: str = "ollama",
        model: str = "master-tutor",
        temperature: float = 0.3,
        api_key: Optional[str] = None,
    ) -> Dict[str, Any]:
        if provider == "ollama":
            return self._call_ollama(messages, model=model, temperature=temperature)
        if provider in ("groq", "openrouter"):
            return self._call_openai_compat(
                PROVIDER_ENDPOINTS[provider], messages, model=model, api_key=api_key, temperature=temperature, provider=provider
            )
        if provider == "gemini":
            return self._call_gemini(messages, model=model, api_key=api_key, temperature=temperature)
        raise ValueError(f"Unsupported provider: {provider}")

    def _call_ollama(self, messages: List[Dict[str, str]], model: str, temperature: float) -> Dict[str, Any]:
        payload = {
            "model": model,
            "messages": messages,
            "stream": False,
            "options": {"temperature": temperature},
        }
        req = urllib.request.Request(
            f"{self.ollama_url}/api/chat",
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=120) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return {
                "provider": "ollama",
                "model": model,
                "content": data.get("message", {}).get("content", ""),
            }

    def _call_openai_compat(
        self,
        endpoint: str,
        messages: List[Dict[str, str]],
        model: str,
        api_key: Optional[str],
        temperature: float,
        provider: str,
    ) -> Dict[str, Any]:
        if not api_key:
            raise ValueError(f"API key is required for BYOK provider '{provider}'.")
        payload = {"model": model, "messages": messages, "temperature": temperature}
        req = urllib.request.Request(
            endpoint,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            content = data["choices"][0]["message"]["content"]
            return {"provider": provider, "model": model, "content": content}

    def _call_gemini(
        self, messages: List[Dict[str, str]], model: str, api_key: Optional[str], temperature: float
    ) -> Dict[str, Any]:
        if not api_key:
            raise ValueError("API key is required for BYOK provider 'gemini'.")
        system_parts = [m["content"] for m in messages if m["role"] == "system"]
        contents = [
            {"role": "model" if m["role"] == "assistant" else "user", "parts": [{"text": m["content"]}]}
            for m in messages
            if m["role"] != "system"
        ]
        payload: Dict[str, Any] = {
            "contents": contents,
            "generationConfig": {"temperature": temperature},
        }
        if system_parts:
            payload["systemInstruction"] = {"parts": [{"text": "\n\n".join(system_parts)}]}
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            text = data["candidates"][0]["content"]["parts"][0]["text"]
            return {"provider": "gemini", "model": model, "content": text}
