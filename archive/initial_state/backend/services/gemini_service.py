import os
import json
import logging
from typing import List, Optional, Dict, Any
import google.generativeai as genai
from PIL import Image
from dotenv import load_dotenv

load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class GeminiService:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        self.model_name = os.getenv("MODEL_NAME", "gemini-2.5-flash")
        
        if not self.api_key:
            logger.warning("GEMINI_API_KEY is missing. AI features will be disabled.")
            self.model = None
        else:
            genai.configure(api_key=self.api_key)
            self.model = genai.GenerativeModel(self.model_name)

    async def analyze_xray(self, image_path: str) -> Dict[str, Any]:
        if not self.model:
            return {"error": "API Key missing"}

        try:
            img = Image.open(image_path)
            
            prompt = """
            You are a senior radiologist and medical educator. 
            Analyze this X-ray image for educational purposes.
            Provide a structured response in JSON format exactly as follows:
            {
              "anatomy": "Name of the bone or region",
              "study_type": "Type of X-ray study (e.g., AP View)",
              "findings": "Detailed description of what is seen",
              "impression": "Clinical impression",
              "diagnosis": "Likely diagnosis or differential",
              "confidence": 0.95,
              "normal_vs_abnormal": {
                "normal": "What this region looks like normally",
                "abnormal": "What are the specific abnormal signs in this image"
              },
              "how_to_read": [
                "Step 1: Check alignment...",
                "Step 2: Inspect cortex..."
              ],
              "learning_points": [
                "Point 1...",
                "Point 2..."
              ],
              "follow_up_questions": [
                "Question 1?",
                "Question 2?"
              ]
            }
            Ensure the JSON is valid and strictly follows the schema.
            """
            
            response = self.model.generate_content([prompt, img])
            
            # Extract JSON from response
            text = response.text
            # Simple JSON extraction logic
            start_idx = text.find('{')
            end_idx = text.rfind('}') + 1
            if start_idx != -1 and end_idx != -1:
                json_str = text[start_idx:end_idx]
                return json.loads(json_str)
            else:
                return {"error": "Failed to parse AI response as JSON", "raw": text}
                
        except Exception as e:
            logger.error(f"Error in analyze_xray: {str(e)}")
            return {"error": str(e)}

    async def chat(self, message: str, history: List[Dict[str, str]] = [], context: Optional[str] = None) -> str:
        if not self.model:
            return "Gemini API key is not configured. Please add it to your .env file."

        try:
            # Prepare chat
            chat_session = self.model.start_chat(history=[
                {"role": "user" if h["role"] == "user" else "model", "parts": [h["content"]]}
                for h in history
            ])
            
            system_prompt = "You are HoloMedAI, an expert medical tutor specializing in anatomy and radiology. Be professional, educational, and concise. "
            if context:
                system_prompt += f"Context: {context}. "
            
            full_message = f"{system_prompt}\n\nUser: {message}"
            response = chat_session.send_message(full_message)
            return response.text
            
        except Exception as e:
            logger.error(f"Error in chat: {str(e)}")
            return f"Error: {str(e)}"

# Singleton instance
gemini_service = GeminiService()
