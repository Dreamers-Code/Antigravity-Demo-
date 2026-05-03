# Election Assistant

**Live URL:** [https://election-assistant-placeholder.run.app](https://election-assistant-placeholder.run.app)

## Problem Statement
Build an interactive assistant that educates users about the election process with a step-by-step election timeline showing all phases: Announcement → Nomination → Campaigning → Voting Day → Counting → Results. Include an interactive quiz after each step to test understanding, a Gemini AI-powered chatbot that answers user questions about elections in simple language, a progress tracker showing how far through the education journey the user is, a glossary of election terms (like EVM, constituency, manifesto, ballot) with simple explanations, and a country selector.

## Architecture
```text
[ User Browser ]
       |
       | (HTTPS / JSON / UI interactions)
       v
[ Google Cloud Run (Flask App container) ]
       |
       +---> [ Google Secret Manager ] (Fetches API Keys)
       +---> [ Gemini 1.5 Flash API ]  (Chatbot Logic)
       +---> [ Cloud Translate API ]   (Hindi/English Toggle)
       +---> [ Firebase Firestore ]    (Leaderboard DB)
```

## Google Services Used
- **Google Cloud Run:** To deploy our containerized Flask application for high availability.
- **Gemini 1.5 Flash API:** To power the highly-responsive election Q&A chatbot.
- **Google Cloud Secret Manager:** To fetch the Gemini and other API keys securely at runtime.
- **Google Translate API:** To provide a real-time language toggle (English / Hindi).
- **Firebase Firestore:** To anonymously store and retrieve user quiz scores for a live leaderboard.

## Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd election-assistant
   ```

2. **Create a virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up Environment Variables:**
   Rename `.env.example` to `.env` and fill in your API keys.
   ```bash
   cp .env.example .env
   ```

5. **Run tests:**
   ```bash
   pytest
   ```

6. **Run the application locally:**
   ```bash
   python app.py
   ```
   Open `http://127.0.0.1:8080` in your browser.

## Screenshots
Please see the `screenshots/` directory for visual demonstrations of the timeline, quiz confetti animation, chatbot, mobile responsive layout, and dark mode features.

## Key Prompts Used During Vibe Coding
1. "Build an interactive assistant that educates users about the election process with a step-by-step election timeline..."
2. "Store ALL API keys in environment variables — never hardcode. Add input sanitization on every user input field using bleach library..."
3. "Compress and optimize all images — use WebP format where possible. Minify CSS using a build step..."
4. "Use semantic HTML throughout: <nav>, <main>, <section>..."
5. "Create a tests/ folder with test_app.py containing test_homepage_loads, test_gemini_endpoint_exists..."
6. "Integrate Gemini 1.5 Flash API, Google Cloud Run, Secret Manager, Translate API, Firebase Firestore..."
7. "UI Requirements: Dark mode toggle, Mobile responsive 375px width, Smooth CSS transitions..."

## What We Would Add With More Time
- **User Authentication:** Allow users to log in (e.g., via Google OAuth) so they can save their progress across sessions.
- **More Countries:** Expand the timeline and quiz data to include specific educational nuances for the USA, UK, and other democratic systems.
- **Audio Output:** Text-to-speech integration using Google Cloud Text-to-Speech API for users with visual impairments.
