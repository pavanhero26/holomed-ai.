import os
import logging
import httpx
import asyncio
from typing import Optional

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434")
DEFAULT_MODELS = ["phi3:mini", "gemma3:4b", "llama3.2:3b"]

logger = logging.getLogger(__name__)

class OllamaService:
    def __init__(self):
        self.model: Optional[str] = None
        self.client = httpx.AsyncClient(timeout=60)

    async def health_check(self) -> bool:
        try:
            resp = await self.client.get(f"{OLLAMA_URL}/api/tags")
            return resp.status_code == 200
        except Exception as e:
            logger.warning(f"Ollama health check failed: {e}")
            return False

    async def get_available_model(self) -> Optional[str]:
        try:
            resp = await self.client.get(f"{OLLAMA_URL}/api/tags")
            if resp.status_code != 200:
                return None
            tags = resp.json().get("models", [])
            available = [m["name"] for m in tags]
            for pref in DEFAULT_MODELS:
                if pref in available:
                    self.model = pref
                    logger.info(f"Selected Ollama model: {pref}")
                    return pref
            logger.warning("No preferred Ollama model found.")
            return None
        except Exception as e:
            logger.error(f"Failed to fetch Ollama models: {e}")
            return None

    async def generate_response(self, prompt: str) -> str:
        if not self.model:
            await self.get_available_model()
        if not self.model:
            return "AI service is temporarily unavailable. Please ensure Ollama is running."
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
        }
        for attempt in range(2):  # one retry
            try:
                resp = await self.client.post(f"{OLLAMA_URL}/api/generate", json=payload)
                if resp.status_code == 200:
                    return resp.json().get("response", "")
                else:
                    logger.warning(f"Ollama generate failed (status {resp.status_code}). Attempt {attempt+1}")
            except Exception as e:
                logger.warning(f"Ollama generate exception: {e}. Attempt {attempt+1}")
            await asyncio.sleep(1)  # brief pause before retry
        return "AI service is temporarily unavailable. Please ensure Ollama is running."

# Instantiate a singleton for the app to import
ollama_service = OllamaService()
