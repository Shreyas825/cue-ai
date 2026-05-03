# CUE.AI: Calm Intelligence Crisis Assistant
## Presentation Reference Document

This document contains all the necessary details, architecture breakdowns, and feature summaries required to build your PowerPoint (PPT) presentation for CUE.AI.

---

## 1. Project Overview & Mission (Slide 1-2)
**Project Name**: CUE.AI
**Tagline**: Calm Intelligence for Critical Moments.
**The Problem**: During a crisis (medical, travel, legal, scam), users experience cognitive overload. Existing apps are cluttered, complex, and assume high tech-literacy, making them useless for rural populations or elderly users in high-stress situations.
**The Solution**: CUE.AI is a "Zero-Choice" emergency guidance platform. It removes decision fatigue by providing a tactile, highly accessible interface that delivers personalized, step-by-step instructions powered by AI, tailored to the user's demographic profile.

---

## 2. System Architecture (Slide 3)

### Frontend (Client-Side)
- **Framework**: React 19 powered by Vite for lightning-fast performance.
- **Styling**: Tailwind CSS, utilizing a custom "Calm Intelligence" design system. High-contrast colors, thick borders, and large tap targets designed specifically for rural demographics and varying lighting conditions.
- **Animations**: `framer-motion` for smooth, calming transitions and interactive elements (like the draggable chat button).
- **Icons**: `lucide-react` for universally recognizable symbols.
- **Native Web APIs**:
  - **Web Speech API**: Integrated into the chatbot for seamless Voice-to-Text input, breaking down literacy barriers.
  - **Geolocation API**: Powers the one-tap Panic Button to fetch precise GPS coordinates instantly.

### Backend (Server-Side)
- **Framework**: Python with FastAPI (chosen for high performance and async capabilities).
- **AI Engine**: Google Gemini API (`gemini-1.5-pro` & `gemini-1.5-flash`).
- **Document Processing**: `PyPDF2` and `pdfplumber` for handling complex file uploads, specifically enabling the decryption and parsing of password-protected e-Aadhaar PDFs.
- **Security**: CORS middleware enabled to ensure secure cross-origin requests between the React frontend and Python backend.

---

## 3. Core Features & Implemented Plan (Slides 4-6)

### A. Intelligent Onboarding (Aadhaar OCR)
- **What it does**: Users upload their Aadhaar card (Image or PDF). If it's a password-protected e-Aadhaar, the backend automatically attempts to decrypt it using standard formats (e.g., first 4 letters of name + birth year).
- **AI Vision**: Uses Gemini Vision to extract details and structure them into JSON (Name, DOB, Gender, Aadhaar Number).
- **Why it matters**: Zero manual data entry. The system uses this demographic data to personalize crisis advice (e.g., tailoring medical advice differently for a 65-year-old female vs. a 20-year-old male).

### B. The "Zero-Choice" Interface
- **Design Philosophy**: No complex menus or nested settings. The landing page features 4 massive, color-coded, tactile buttons (Medical, Scam, Travel, Legal).
- **Visual Feedback**: Real-time "Processing" screens assure the user that the AI is working, preventing the feeling that the app has frozen.

### C. Floating Voice-Activated Chatbot
- **Implementation**: A draggable, floating action button that persists across all screens.
- **Accessibility**: Includes a built-in microphone button leveraging the browser's Native Speech Recognition. Users can speak their emergency in their native language (currently defaulting to Indian English `en-IN`, expandable to Hindi/regional languages).

### D. Smart Panic Button
- **Implementation**: A pulsing red button fixed to the bottom left of the screen.
- **Action**: When tapped, it immediately requests the user's GPS coordinates and generates an actionable "CRITICAL EMERGENCY" protocol, formatting the exact Latitude/Longitude to be transmitted to the nearest helpline (e.g., 112).

---

## 4. API Endpoints Overview (Slide 7)
If judges ask about backend infrastructure, you can present these three core endpoints:
1. **`POST /extract-aadhaar`**: Accepts `multipart/form-data`. Handles decryption, OCR via Gemini Vision, and returns a sanitized JSON profile.
2. **`POST /detect-intent`**: Accepts user crisis text and their demographic profile. Prompts Gemini to return a highly structured JSON response containing: `intent`, `quick_advice`, and an array of actionable `steps`.
3. **`POST /chat`**: Standard conversational endpoint for the floating AI assistant.

---

## 5. Future Roadmap (Slide 8)
*Things you can mention as the "Next Steps" for the project:*
- **PWA Integration**: Converting CUE.AI into a Progressive Web App so it works entirely offline (Offline Brain).
- **Multilingual Support**: Expanding the Voice-to-Text API and Gemini prompts to fully support Hindi, Kannada, and other regional languages.
- **Automated Helpline Dispatch**: Integrating Twilio/SMS APIs so the Panic Button automatically sends an SMS with the GPS location to local authorities.
