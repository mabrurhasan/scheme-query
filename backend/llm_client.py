"""
LLM Client: Ollama only (NO OpenAI, NO Anthropic)
"""

import os
import traceback
import requests


class LLMClient:
    def __init__(self):
        self.provider = os.getenv("LLM_PROVIDER", "ollama").lower()

    def _call_ollama(self, system_prompt: str, user_prompt: str) -> str:
        prompt = f"""
SYSTEM:
{system_prompt}

USER:
{user_prompt}
"""

        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": "qwen2.5:1.5b",
                "prompt": prompt,
                "stream": False
            },
            timeout=120
        )

        response.raise_for_status()
        return response.json().get("response", "")

    def generate(self, system_prompt: str, user_prompt: str, language: str = "en") -> str:
        try:
            return self._call_ollama(system_prompt, user_prompt)

        except Exception as e:
            print("\n[LLM ERROR]")
            traceback.print_exc()
            return "AI service temporarily unavailable."


_llm_client = None

def get_llm_client():
    global _llm_client
    if _llm_client is None:
        _llm_client = LLMClient()
    return _llm_client