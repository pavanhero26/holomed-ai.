// backend/api/health.py
import os
from fastapi import APIRouter, HTTPException
from services.ollama_service import OllamaService
from services.anatomy_service import AnatomyService

router = APIRouter()

@router.get("/health")
async def health_check():
    try:
        ollama_status = await OllamaService().health_check()
    except Exception as e:
        ollama_status = False
    anatomy_loaded = AnatomyService.is_loaded()
    model = OllamaService().model_name if OllamaService().model_name else None
    return {
        "backend": "online",
        "ollama": "online" if ollama_status else "offline",
        "model": model,
        "anatomyData": "loaded" if anatomy_loaded else "missing"
    }
