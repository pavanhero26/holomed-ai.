import os
import json
import base64
import logging
import httpx
import asyncio
from fastapi import FastAPI, HTTPException, UploadFile, File, Body, Form, APIRouter
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from pathlib import Path
from typing import List, Dict, Any, Optional
from datetime import datetime

# Load .env from project root
ROOT_DIR = Path(__file__).resolve().parents[1]
load_dotenv(ROOT_DIR / ".env")

# Ensure required directories exist
UPLOAD_DIR = ROOT_DIR / "uploads"
DATA_DIR = ROOT_DIR / "data"
UPLOAD_DIR.mkdir(exist_ok=True)
DATA_DIR.mkdir(exist_ok=True)

from models import (
    BoneInfo, XrayAnalysisResponse, ChatRequest, ChatResponse,
    PDFExportRequest, SettingsResponse, ClinicalCaseRequest, ClinicalCaseResponse,
    NotesSimplifierRequest, NotesSimplifierResponse
)
from app.services.llm_service import llm_service
from pdf_generator import generate_medical_report_pdf

# Optional imports for file processing
try:
    from pypdf import PdfReader
    import docx
except ImportError:
    logging.warning("pypdf or python-docx not installed. File processing limited.")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="HoloMedAI Local API")

# CORS configuration - specifically allowing frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- PHASE 2, 3, 4: HEALTH ENDPOINT ---
@app.get("/health")
async def root_health_check():
    """Non-blocking health check at root level."""
    ollama_running = False
    status = "healthy"
    
    try:
        # Phase 4: Connectivity test to Ollama tags endpoint with 5s timeout
        async with httpx.AsyncClient(timeout=5.0) as client:
            ollama_url = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
            response = await client.get(f"{ollama_url}/api/tags")
            if response.status_code == 200:
                ollama_running = True
            else:
                status = "degraded"
    except Exception as e:
        logger.warning(f"Ollama health check failed: {e}")
        status = "degraded"
        ollama_running = False

    return {
        "status": status,
        "provider": "ollama",
        "model": os.getenv("OLLAMA_MODEL", "llama3.1:8b"),
        "ollama_running": ollama_running,
        "timestamp": datetime.now().isoformat()
    }

# Router for all other API endpoints
router = APIRouter(prefix="/api")

@router.get("/health")
async def api_health_check():
    """Redundant health check under /api for compatibility."""
    return await root_health_check()

@router.get("/settings", response_model=SettingsResponse)
async def get_settings():
    return {
        "backend_status": "Operational",
        "gemini_configured": False,
        "active_model": llm_service.model,
        "analysis_mode": "Local AI",
        "api_key_detected": True
    }

# Phase 8: Aligned route for anatomy
@router.post("/anatomy/bone")
async def get_bone_details_post(request: Dict = Body(...)):
    try:
        bone_name = request.get("bone_name", "Femur")
        return await llm_service.get_bone_info(bone_name)
    except Exception as e:
        logger.error(f"Bone detail error: {e}")
        raise HTTPException(status_code=500, detail={"success": False, "error": str(e)})

@router.get("/anatomy/{bone_name}")
async def get_bone_details_get(bone_name: str):
    """Return anatomy data for a bone from static JSON.
    Normalizes case and falls back to generic data if not found.
    """
    from pathlib import Path
    data_path = Path(__file__).resolve().parents[1] / "data" / "anatomy_data.json"
    try:
        with open(data_path, "r", encoding="utf-8") as f:
            anatomy = json.load(f)
    except Exception as e:
        logger.error(f"Failed to load anatomy data: {e}")
        raise HTTPException(status_code=500, detail="Anatomy data unavailable")
    bone_key = bone_name.strip().lower()
    # anatomy may be dict of bones keyed by name
    if isinstance(anatomy, dict):
        for bone in anatomy.values():
            if bone.get("name", "").lower() == bone_key:
                return bone
    else:
        for bone in anatomy.get("bones", []):
            if bone.get("name", "").lower() == bone_key:
                return bone
    # fallback generic
    return {
        "name": bone_name.title(),
        "region": "General",
        "overview": "Data not available for this bone.",
        "function": "N/A",
        "articulations": [],
        "landmarks": [],
        "muscle_attachments": [],
        "blood_supply": "N/A",
        "nerve_relations": "N/A",
        "ossification": "N/A",
        "clinical_significance": "N/A",
        "common_fractures": [],
        "mnemonics": [],
        "viva_questions": [],
        "key_facts": []
    }

# Compatibility route
@router.get("/bones/{bone_name}")
async def get_bone_details(bone_name: str):
    return await llm_service.get_bone_info(bone_name)

# Phase 8: Aligned route for xray
@router.post("/xray/analyze")
async def analyze_xray_aligned(file: UploadFile = File(...)):
    try:
        filename = file.filename.lower() if file.filename else ""
        region = "General"
        if "chest" in filename or "cxr" in filename: region = "Chest"
        elif "head" in filename or "skull" in filename: region = "Skull"
        return await llm_service.analyze_xray(region, f"Analysis of {filename}")
    except Exception as e:
        logger.error(f"X-ray analysis failed: {e}")
        raise HTTPException(status_code=500, detail={"success": False, "error": str(e)})

# Compatibility route
@router.post("/analyze-xray")
async def analyze_xray(file: UploadFile = File(...)):
    return await analyze_xray_aligned(file)

@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        context_str = json.dumps(request.context) if request.context else ""
        result = await llm_service.answer_tutor(request.message, context_str)
        return {
            "answer": result.get("answer", "I encountered an error."),
            "suggested_questions": result.get("suggested_questions", []),
            "sources": result.get("sources", []),
            "history": request.history
        }
    except Exception as e:
        logger.error(f"Chat error: {e}")
        return {
            "answer": f"System Error: {str(e)}",
            "suggested_questions": ["Retry last question", "Help"],
            "history": request.history
        }

# Phase 8: Aligned route for notes
@router.post("/notes/simplify", response_model=NotesSimplifierResponse)
async def simplify_notes_aligned(file: Optional[UploadFile] = File(None), text: Optional[str] = Form(None)):
    try:
        extracted_text = ""
        if file:
            content = await file.read()
            if file.filename.endswith(".pdf"):
                from io import BytesIO
                reader = PdfReader(BytesIO(content))
                for page in reader.pages:
                    extracted_text += page.extract_text() + "\n"
                    if len(extracted_text) > 25000: break
            elif file.filename.endswith(".docx"):
                from io import BytesIO
                doc = docx.Document(BytesIO(content))
                for para in doc.paragraphs:
                    extracted_text += para.text + "\n"
                    if len(extracted_text) > 25000: break
            else:
                extracted_text = content.decode("utf-8", errors="ignore")
        elif text:
            extracted_text = text
        
        if not extracted_text.strip():
            raise ValueError("No text extracted from source.")

        result = await llm_service.simplify_notes(extracted_text[:25000])
        result["id"] = f"NOTE-{os.urandom(4).hex()}"
        result["date"] = datetime.now().strftime("%Y-%m-%d %H:%M")
        result["title"] = result.get("title", "Simplified Notes")
        return result
    except Exception as e:
        logger.error(f"Simplification error: {e}")
        raise HTTPException(status_code=500, detail={"success": False, "error": str(e)})

# Compatibility route
@router.post("/simplify-notes")
async def simplify_notes(file: Optional[UploadFile] = File(None), text: Optional[str] = Form(None)):
    return await simplify_notes_aligned(file, text)

# Phase 8: Aligned route for quiz
@router.post("/quiz/generate")
async def generate_quiz_aligned(request: Dict = Body(...)):
    try:
        topic = request.get("topic", "Anatomy")
        return await llm_service.generate_quiz(topic)
    except Exception as e:
        logger.error(f"Quiz error: {e}")
        return []

# Compatibility route
@router.post("/generate-quiz")
async def generate_quiz(request: Dict = Body(...)):
    return await generate_quiz_aligned(request)

@router.post("/generate-case", response_model=ClinicalCaseResponse)
async def generate_case(request: ClinicalCaseRequest):
    try:
        return await llm_service.generate_clinical_case(request.topic, request.difficulty)
    except Exception as e:
        logger.error(f"Case generation error: {e}")
        raise HTTPException(status_code=500, detail={"success": False, "error": str(e)})

@router.post("/export-pdf")
async def export_pdf(request: PDFExportRequest):
    try:
        pdf_buffer = generate_medical_report_pdf(request.content, request.title)
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{request.title.replace(" ", "_")}.pdf"'}
        )
    except Exception as e:
        logger.error(f"PDF error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

app.include_router(router)

@app.get("/")
async def root():
    return {"message": "HoloMedAI Local API is running", "health_check": "/health"}

if __name__ == "__main__":
    import uvicorn
    import sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)

