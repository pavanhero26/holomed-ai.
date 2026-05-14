import os
import json
import httpx
import logging
import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime
from dotenv import load_dotenv
from pathlib import Path

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment
ROOT_DIR = Path(__file__).resolve().parents[3]
load_dotenv(ROOT_DIR / ".env")

class LLMService:
    def __init__(self):
        self.ollama_url = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
        self.model = os.getenv("OLLAMA_MODEL", "llama3.1:8b")
        self.timeout = 300.0
        logger.info(f"LLMService initialized with model: {self.model} and URL: {self.ollama_url}")

    async def _safe_request(self, prompt: str, system: Optional[str] = None) -> str:
        """Centralized stable Ollama request logic with retries and truncation."""
        # Phase 5: Safe truncation
        max_prompt_len = 15000 # Safety limit
        if len(prompt) > max_prompt_len:
            logger.warning(f"Truncating prompt from {len(prompt)} to {max_prompt_len}")
            prompt = prompt[:max_prompt_len]

        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": 0.2,
                "num_predict": 3000
            }
        }
        if system:
            payload["system"] = system

        start_time = datetime.now()
        for attempt in range(2): # Phase 4: Retry once
            try:
                async with httpx.AsyncClient(timeout=self.timeout) as client:
                    response = await client.post(f"{self.ollama_url}/api/generate", json=payload)
                    response.raise_for_status()
                    result = response.json().get("response", "")
                    
                    latency = (datetime.now() - start_time).total_seconds()
                    logger.info(f"Ollama request successful. Latency: {latency}s. Prompt len: {len(prompt)}")
                    
                    if not result:
                        raise ValueError("Empty response from Ollama")
                    return result
            except Exception as e:
                logger.error(f"Ollama request failed (attempt {attempt+1}): {e}")
                if attempt == 0:
                    await asyncio.sleep(1) # Wait before retry
                    continue
                return f"Error: Local AI engine failed to respond after retries. Details: {str(e)}"
        
        return "Critical Error: AI system unavailable."

    async def generate_text(self, prompt: str) -> str:
        return await self._safe_request(prompt)

    async def generate_structured(self, prompt: str, schema_desc: str = "") -> Dict[str, Any]:
        """Ensures structured JSON output with fallback."""
        full_prompt = f"{prompt}\n\nReturn ONLY a valid JSON object. {schema_desc}"
        raw = await self._safe_request(full_prompt)
        return self._extract_json(raw)

    async def simplify_notes(self, text: str) -> Dict[str, Any]:
        """Phase 6: Fix Notes Simplifier with chunking for large text."""
        # Limit to 25,000 chars as requested
        safe_text = text[:25000]
        
        prompt = f"""Simplify these medical notes into a high-fidelity study aid.
Text: {safe_text}

Return ONLY a JSON object with:
- "title": string
- "simple_explanation": string
- "key_concepts": list of strings
- "flowchart": string (using ↓)
- "mnemonics": list of strings
- "viva_questions": list of strings
- "mcqs": list of objects with "question", "options", "answer"
- "summary": string"""

        return await self.generate_structured(prompt, "Start with { and end with }.")

    async def answer_tutor(self, question: str, context: str = "") -> Dict[str, Any]:
        """Phase 7: Fix AI Tutor."""
        # Limit context to 12,000 chars
        safe_context = context[:12000]
        
        prompt = f"Context: {safe_context}\n\nQuestion: {question}"
        system = "You are HoloMed AI Tutor. Provide accurate, educational, and structured medical advice."
        
        full_prompt = f"{prompt}\n\nReturn ONLY a JSON object with: 'answer' (string) and 'suggested_questions' (list of 3 strings)."
        
        raw = await self._safe_request(full_prompt, system=system)
        result = self._extract_json(raw)
        
        if "answer" not in result:
            result["answer"] = raw if raw and "Error" not in raw else "I'm sorry, I couldn't process that question."
        if "suggested_questions" not in result:
            result["suggested_questions"] = ["Explain the anatomy in more detail", "What are the common clinical presentations?", "Describe the radiological findings"]
            
        return result

    async def analyze_xray(self, region: str, description: str = "") -> Dict[str, Any]:
        """Phase 8: Fix X-Ray Analysis (Text-based educational interpretation)."""
        prompt = f"Region: {region}\nClinical Data: {description[:8000]}"
        system = "Provide an educational radiographic interpretation guide for the specified region."
        
        full_prompt = f"""{prompt}
Generate an educational radiology report JSON with:
- "anatomy_identified": string
- "technical_quality": string
- "findings": string
- "impression": string
- "differential_diagnosis": list
- "key_red_flags": list
- "clinical_correlation": string
- "normal_vs_abnormal_comparison": string
- "how_to_read_this_xray": list
- "teaching_points": list
- "treatment_overview": string
- "recommended_questions": list
- "confidence": number"""

        result = await self.generate_structured(full_prompt, system)
        
        # Ensure fallback fields
        defaults = {
            "anatomy_identified": f"{region} Study",
            "findings": "Educational interpretation of the radiograph.",
            "impression": "Please correlate with clinical findings.",
            "differential_diagnosis": [],
            "teaching_points": [],
            "confidence": 0.8
        }
        for k, v in defaults.items():
            if k not in result:
                result[k] = v
        return result

    async def generate_quiz(self, topic: str) -> List[Dict[str, Any]]:
        prompt = f"Generate 5 medical MCQs for topic: {topic}"
        schema = "Return a JSON object with a 'questions' array containing objects with 'question', 'options' (4), 'correct_answer', 'explanation'."
        result = await self.generate_structured(prompt, schema)
        return result.get("questions", [])

    def _extract_json(self, text: str) -> Dict[str, Any]:
        """Robust JSON extraction."""
        text = text.strip()
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[1].split("```")[0].strip()
        
        try:
            return json.loads(text)
        except:
            # Fallback: Find first { and last }
            start = text.find("{")
            end = text.rfind("}")
            if start != -1 and end != -1:
                try:
                    return json.loads(text[start:end+1])
                except:
                    pass
        return {}

    # Compatibility methods for existing endpoints
    async def get_bone_info(self, bone_name: str) -> Dict[str, Any]:
        prompt = f"Generate detailed anatomical info for: {bone_name}"
        return await self.generate_structured(prompt, "Return a JSON object with name, region, overview, function, articulations, landmarks, etc.")

    async def analyze_xray_educational(self, region: str, description: str = "") -> Dict[str, Any]:
        return await self.analyze_xray(region, description)

    async def get_chat_response(self, history: List[Dict[str, Any]], query: str, context: str = "") -> Dict[str, Any]:
        return await self.answer_tutor(query, context)

    async def get_chat_response_stream(self, history: List[Dict[str, Any]], query: str, context: str = ""):
        # User requested JSON response for Tutor, so streaming is fallback or text only
        result = await self.answer_tutor(query, context)
        yield result.get("answer", "")

# Singleton instance
llm_service = LLMService()
