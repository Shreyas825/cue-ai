import os
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=api_key)

models_to_try = ['gemini-flash-latest', 'gemini-1.5-flash', 'gemini-1.5-flash-latest']

for m_name in models_to_try:
    print(f"--- Trying model: {m_name} ---")
    try:
        model = genai.GenerativeModel(m_name)
        response = model.generate_content("Hi")
        print(f"SUCCESS: {response.text}")
        break
    except Exception as e:
        print(f"FAILURE for {m_name}: {e}")
