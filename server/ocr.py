import pytesseract
from PIL import Image
import io

def perform_ocr(image_bytes):
    try:
        image = Image.open(io.BytesIO(image_bytes))
        # Pytesseract needs the binary installed.
        # For this demo, we assume it's available or we catch the error.
        text = pytesseract.image_to_string(image)
        return text
    except Exception as e:
        print(f"OCR Error: {e}")
        return "MOCK AADHAAR TEXT: NAME RAJESH KUMAR DOB 10/05/1985 GENDER MALE AADHAAR 1234 5678 9012 ADDRESS MUMBAI"
