from pydantic import BaseModel
from typing import Optional, List, Dict

class AadhaarData(BaseModel):
    name: Optional[str] = None
    father_name: Optional[str] = None
    dob: Optional[str] = None
    gender: Optional[str] = None
    aadhaar_number: Optional[str] = None
    phone_number: Optional[str] = None
    address: Optional[str] = None

class IntentRequest(BaseModel):
    text: str
    voice: bool = False
    profile: Optional[Dict] = None

class IntentResponse(BaseModel):
    intent: str
    reasoning: str
    steps: List[str]
    quick_advice: Optional[str] = None

class ChatRequest(BaseModel):
    message: str
    profile: Optional[Dict] = None

class StepUpdate(BaseModel):
    current_step: int
    context: Dict
