import os
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
print(f"DEBUG: api_key='{api_key}'")
print(f"DEBUG: length={len(api_key) if api_key else 0}")

if api_key:
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-2.0-flash')
    try:
        response = model.generate_content("Hi")
        print(f"SUCCESS: {response.text}")
    except Exception as e:
        print(f"FAILURE: {e}")
else:
    print("API KEY IS MISSING")
