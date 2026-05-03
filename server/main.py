from fastapi import FastAPI, UploadFile, File, Form
from typing import Optional
from fastapi.middleware.cors import CORSMiddleware
from models import AadhaarData, IntentRequest, IntentResponse, ChatRequest
from ocr import perform_ocr
from ai import detect_intent, extract_from_image, chat_with_ai
import uvicorn

app = FastAPI(title="CUE.AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
def read_root():
    return {"message": "CUE.AI API is running. Use /docs for API documentation or visit the frontend at http://localhost:5173"}


@app.post("/upload-aadhaar")
async def upload_aadhaar(file: UploadFile = File(...), password: Optional[str] = Form(None)):
    contents = await file.read()
    print(f"Received file: {file.filename}, type: {file.content_type}, size: {len(contents)} bytes")
    structured_data = extract_from_image(contents, password, file.content_type)
    print(f"Returning to frontend: {structured_data}")
    return structured_data

@app.post("/detect-intent", response_model=IntentResponse)
async def get_intent(req: IntentRequest):
    return detect_intent(req.text, req.profile)

@app.post("/chat")
async def chat(req: ChatRequest):
    response = chat_with_ai(req.message, req.profile)
    return {"response": response}

@app.get("/health")
def health():
    return {"status": "ok"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
