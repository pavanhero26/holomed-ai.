from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class BoneInfo(BaseModel):
    name: str
    region: str
    overview: str
    function: str
    articulations: List[str]
    landmarks: List[str]
    muscle_attachments: List[str]
    blood_supply: str
    nerve_relations: str
    ossification: str
    common_fractures: List[str]
    clinical_significance: str
    xray_appearance: str
    mnemonics: List[str]
    viva_questions: List[str]
    key_facts: List[str]
    clinical_pearls: List[str]
    exam_tips: List[str]
    board_questions: List[Dict[str, Any]]

class XrayAnalysisRequest(BaseModel):
    image_data: str # base64 encoded image

class XrayAnalysisResponse(BaseModel):
    anatomy_identified: str
    technical_quality: str
    findings: str
    impression: str
    differential_diagnosis: List[str]
    normal_vs_abnormal_comparison: str
    how_to_read_this_xray: List[str]
    key_red_flags: List[str]
    teaching_points: List[str]
    recommended_questions: List[str]
    clinical_correlation: str
    treatment_overview: str
    follow_up_questions: List[str]
    board_style_questions: List[Dict[str, str]]
    confidence: float

class QuizQuestion(BaseModel):
    id: str
    question: str
    options: List[str]
    correct_answer: str
    explanation: str
    difficulty: str
    tags: List[str]

class QuizResult(BaseModel):
    score: int
    accuracy: float
    streak: int
    weak_topics: List[str]
    session_id: str

class ChatRequest(BaseModel):
    message: str
    history: List[Dict[str, Any]] = []
    context: Optional[Dict] = None

class ChatResponse(BaseModel):
    answer: str
    suggested_questions: List[str] = []
    sources: List[str] = []
    history: List[Dict[str, Any]] = []

class PDFExportRequest(BaseModel):
    content: Dict
    title: str = "Medical Analysis Report"

class SettingsResponse(BaseModel):
    backend_status: str
    gemini_configured: bool
    active_model: str
    analysis_mode: str = "Educational"
    api_key_detected: bool

class ClinicalCaseRequest(BaseModel):
    topic: str
    difficulty: str = "Medium"

class ClinicalCaseResponse(BaseModel):
    case_id: str
    patient_history: str
    symptoms: List[str]
    examination_findings: str
    initial_questions: List[Dict[str, str]]
    correct_diagnosis: str
    differential_diagnosis: List[str]
    recommended_imaging: str
    expert_reasoning: List[str]
    management_plan: str
    anatomy_review: str

class NotesSimplifierRequest(BaseModel):
    text: str
    filename: Optional[str] = "Pasted Text"

class NotesSimplifierResponse(BaseModel):
    id: Optional[str] = None
    title: str
    simple_explanation: str
    key_concepts: List[str]
    flowchart: str
    mnemonics: List[str]
    viva_questions: List[str]
    mcqs: List[Dict[str, Any]]
    summary: str
    date: Optional[str] = None
    category: str = "Notes Simplifier"
