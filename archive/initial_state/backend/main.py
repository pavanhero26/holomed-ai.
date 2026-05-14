import os
import shutil
import uuid
import json
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv

from services.gemini_service import gemini_service
from services.pdf_service import pdf_service

load_dotenv()

app = FastAPI(title="HoloMedAI API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Storage paths
UPLOAD_DIR = "uploads"
REPORT_DIR = "reports"
BONES_DATA_PATH = os.path.join("data", "bones.json")

for d in [UPLOAD_DIR, REPORT_DIR]:
    if not os.path.exists(d):
        os.makedirs(d)

# Static files for models and images
app.mount("/assets", StaticFiles(directory="../assets"), name="assets")
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.mount("/reports", StaticFiles(directory="reports"), name="reports")

# Models
class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []
    context: Optional[str] = None

class AnalysisResult(BaseModel):
    id: str
    image_url: str
    analysis: dict

# Bone data loading
def load_bones_data():
    if os.path.exists(BONES_DATA_PATH):
        with open(BONES_DATA_PATH, "r") as f:
            return json.load(f)
    return {}

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "gemini_api": "configured" if os.getenv("GEMINI_API_KEY") else "missing",
        "model": os.getenv("MODEL_NAME", "gemini-2.5-flash")
    }

@app.get("/supported-bones")
def get_supported_bones():
    bones = load_bones_data()
    return list(bones.keys())

@app.get("/bones/{bone_name}")
def get_bone_info(bone_name: str):
    bones = load_bones_data()
    bone_info = bones.get(bone_name.lower())
    if not bone_info:
        raise HTTPException(status_code=404, detail="Bone not found")
    return bone_info

@app.post("/analyze-xray")
async def analyze_xray(file: UploadFile = File(...)):
    # Save file
    file_id = str(uuid.uuid4())
    ext = os.path.splitext(file.filename)[1]
    filename = f"{file_id}{ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Analyze with Gemini
    analysis = await gemini_service.analyze_xray(file_path)
    
    if "error" in analysis:
        # If real AI fails, return mock data for demo purposes if DEBUG is true
        if os.getenv("DEBUG") == "true":
             analysis = {
                "anatomy": "Femur",
                "study_type": "AP X-ray",
                "findings": "DEMO MODE: There is a transverse fracture through the mid-diaphysis of the femur with minimal displacement.",
                "impression": "Mid-shaft femoral fracture.",
                "diagnosis": "Transverse femoral shaft fracture.",
                "confidence": 0.85,
                "normal_vs_abnormal": {
                    "normal": "Smooth cortical margins and uniform bone density.",
                    "abnormal": "Lucent fracture line disrupting the cortex."
                },
                "how_to_read": ["Inspect cortical continuity", "Check for step-off", "Evaluate soft tissues"],
                "learning_points": ["Femoral fractures require significant force", "Watch for fat embolism syndrome"],
                "follow_up_questions": ["What is the classification of this fracture?", "What are the surgical options?"]
            }
        else:
            raise HTTPException(status_code=500, detail=analysis["error"])

    return {
        "id": file_id,
        "image_url": f"/uploads/{filename}",
        "analysis": analysis
    }

@app.post("/chat")
async def chat(request: ChatRequest):
    history = [msg.model_dump() for msg in request.history]
    response = await gemini_service.chat(request.message, history, request.context)
    return {"response": response}

@app.post("/export-pdf")
async def export_pdf(data: dict = Body(...)):
    image_url = data.get("image_url")
    image_path = None
    if image_url:
        # Convert URL to local path
        image_path = image_url.replace("/uploads/", "uploads/")
    
    pdf_path = pdf_service.generate_report(data.get("analysis", {}), image_path)
    return {"pdf_url": f"/{pdf_path.replace(os.sep, '/')}"}

if __name__ == "__main__":
    import uvicorn
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host=host, port=port)
