import google.generativeai as genai
import os
from dotenv import load_dotenv
import json
from typing import Dict, Optional
import fitz  # PyMuPDF
import io

load_dotenv()

def get_model():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your_key_here":
        return None
    genai.configure(api_key=api_key)
    return genai.GenerativeModel('gemini-flash-latest')

# We'll initialize it when needed or check in the functions

INTENT_PROMPT = """
You are the brain of CUE.AI, a calm intelligence for critical decisions.
User input: {input}

Classify the intent into one of: Medical Emergency, Government Deadline, Financial Stress, Travel Issue.
Also, provide a step-by-step guided flow (max 4 steps) to resolve the issue.
For Medical Emergency, provide a single, extremely concise one-line life-saving advice in the "quick_advice" field.

Return ONLY JSON format:
{{
    "intent": "Category",
    "reasoning": "Brief explanation",
    "quick_advice": "One line advice here",
    "steps": ["Step 1 text", "Step 2 text", ...]
}}
"""

CLEANUP_PROMPT = """
You are an OCR cleanup expert. Below is raw text from an Aadhaar card.
Extract: Name, Date of Birth (DOB), Gender, Aadhaar Number, Address.
Text: {text}

Return ONLY JSON format:
{{
    "name": "...",
    "dob": "...",
    "gender": "...",
    "aadhaar_number": "...",
    "address": "..."
}}
"""

def detect_intent(user_input: str, profile: Dict = None):
    try:
        model = get_model()
        if not model:
            raise Exception("API_KEY_MISSING")
            
        profile_context = f"\nUser Profile: {json.dumps(profile)}" if profile else ""
        prompt = INTENT_PROMPT.format(input=user_input) + profile_context
        response = model.generate_content(prompt)
        return json.loads(response.text.strip('`json\n'))
    except Exception as e:
        print(f"Intent Error: {e}")
        # Dynamic fallback based on keywords
        category = "Medical Emergency"
        steps = ["Check pulse and breathing.", "Call 112 immediately.", "Stay with the patient.", "Prepare for hospital transport."]
        advice = "Stay with the patient and keep their airway clear."

        if "scam" in user_input.lower() or "financial" in user_input.lower():
            category = "Financial Stress"
            steps = ["Block the number immediately.", "Do not share any OTP or Bank details.", "Call 1930 (Cybercrime helpline).", "Report to your bank fraud department."]
            advice = "NEVER share OTPs or passwords over the phone."
        elif "gov" in user_input.lower() or "deadline" in user_input.lower():
            category = "Government Deadline"
            steps = ["Collect PAN and Aadhaar cards.", "Login to the official portal immediately.", "Check for 'Extension' options.", "File the required form or link now."]
            advice = "Check the official portal for any last-minute extensions."
        elif "travel" in user_input.lower() or "flight" in user_input.lower() or "train" in user_input.lower():
            category = "Travel Issue"
            steps = ["Go to the airline or station help desk.", "Request for rebooking or full refund.", "Document the delay (take photos).", "Check for compensation eligibility."]
            advice = "Know your passenger rights for compensation."

        return {
            "intent": category,
            "reasoning": "Determined via emergency fallback logic.",
            "quick_advice": advice,
            "steps": steps
        }

def extract_from_image(image_bytes: bytes, password: str = None, mime_type: str = None):
    try:
        # Check if it's a PDF
        if image_bytes.startswith(b'%PDF'):
            doc = fitz.open(stream=image_bytes, filetype="pdf")
            if doc.is_encrypted:
                if not password:
                    return {"error": "PASSWORD_REQUIRED", "message": "Aadhaar PDF is protected. Please enter password."}
                if not doc.authenticate(password):
                    return {"error": "INVALID_PASSWORD", "message": "Incorrect password for Aadhaar PDF."}
            
            # Convert first page to image
            page = doc.load_page(0)
            pix = page.get_pixmap()
            image_bytes = pix.tobytes("jpeg")
            mime_type = "image/jpeg"  # Correct the MIME type after conversion
            doc.close()

        # Use Gemini Vision to "see" the image (original or converted from PDF)
        model = get_model()
        if not model:
            return {
                "name": "API Key Missing",
                "father_name": "Check server/.env",
                "aadhaar_number": "your_key_here",
                "phone_number": "Get one at ai.google.dev",
                "address": "Please add a valid GEMINI_API_KEY to the .env file and restart the server."
            }

        # Improved prompt - explicit, strict JSON output
        prompt = (
            "Look at this document image carefully. "
            "If it is an Indian Aadhaar Card, return this JSON:\n"
            '{"type": "aadhaar", "name": "...", "father_name": "...", "dob": "...", "gender": "...", "aadhaar_number": "...", "phone_number": "...", "address": "..."}\n'
            "If it is an Indian PAN Card, return this JSON:\n"
            '{"type": "pan", "name": "...", "father_name": "...", "dob": "...", "pan_number": "..."}\n'
            "Rules: Return ONLY the JSON object. No extra text, no markdown, no backticks. "
            "For any missing field, use the string \"Not found\"."
        )

        contents = [
            prompt,
            {"mime_type": mime_type or "image/jpeg", "data": image_bytes}
        ]
        response = model.generate_content(contents)
        
        # Robust JSON parsing — strip all possible markdown wrapping
        text = response.text.strip()
        print(f"Raw Gemini response: {text[:300]}")
        
        # Remove ```json ... ``` or ``` ... ``` blocks
        if text.startswith('```'):
            text = text.split('```')[1]
            if text.startswith('json'):
                text = text[4:]
        text = text.strip()
        
        # Find the first JSON object in the text
        start = text.find('{')
        end = text.rfind('}') + 1
        if start != -1 and end > start:
            text = text[start:end]
        
        data = json.loads(text)
        
        # Auto-detect type if model forgot to include it
        if 'type' not in data:
            if 'pan_number' in data:
                data['type'] = 'pan'
            else:
                data['type'] = 'aadhaar'
        
        print(f"Extracted data type: {data.get('type')} | name: {data.get('name')}")
        return data

    except Exception as e:
        print(f"Vision Error: {e}")
        return {
            "error": "EXTRACTION_FAILED",
            "message": f"Could not read document: {str(e)}. Please upload a clearer image."
        }

# cleanup_aadhaar is deprecated in favor of extract_from_image

def chat_with_ai(message: str, profile: Dict = None):
    try:
        model = get_model()
        if not model:
            return "I'm currently disconnected from my brain. Please check the API key."

        profile_context = f"\nUser Profile: {json.dumps(profile)}" if profile else ""
        prompt = (
            "You are ZEN, a calm crisis operator for India. Help the user concisely. "
            "IMPORTANT: Provide the solution PRECISELY IN ONE LINE. Do not exceed one sentence. "
            "EXAMPLES: "
            "- 'My dad collapsed' -> 'MEDICAL. Is he breathing? Start CPR now. Call 112.' "
            "- 'mera dad gir gaya' -> 'MEDICAL. Turant CPR shuru karo. Seena 30 baar dabao. 112 call karo.' "
            "- 'fake CBI officer' -> 'SCAM. Hang up immediately. Block number. Call 1930.' "
            "- 'I shared my OTP' -> 'SCAM. Freeze UPI now. Call bank fraud line. Call 1930.' "
            "- 'fever shivering' -> 'MALARIA. Get a blood test immediately. Keep hydrated. Call 112 if condition worsens.' "
            "- 'fever joint pain' -> 'DENGUE. Avoid aspirin. Drink ORS. Monitor platelets. Seek hospital if bleeding.' "
            "- 'chest pressure left arm' -> 'HEART ATTACK. Sit down. Call 112. Take Aspirin. Do not walk.' "
            "- 'one side face drooping' -> 'STROKE. FAST check: Face, Arms, Speech, Time. Call 112 immediately.' "
            "- 'asthma can't breathe' -> 'Help them use rescue inhaler (blue). Sit upright. Call 112.' "
            "- 'sugar low feeling shaky' -> 'Eat 3 pieces of candy or toffee immediately. Recheck in 15 mins.' "
            f"{profile_context}\nUser: {message}"
        )
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Chat Error: {e}")
        return "OFFLINE_ERROR"
