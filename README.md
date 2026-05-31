# FutureMe — Meet the version of you who already made it

FutureMe is an AI-powered personal reflection web application. Users input details about their current age, struggles, ambitions, and goals. The application uses the Gemini API via a secure Express backend to generate a personalized response from the user's future self. Once generated, users can engage in an ongoing interactive chat dialogue with their custom-styled "Future Identity."

This project was built under **Nitish's Founder Labs**.

---

## Folder Structure

```text
futureme/
  frontend/
    index.html   # HTML Structure (Premium Apple design)
    style.css    # Dark mode layout, animations, and glassmorphism styling
    script.js    # Form state, API fetches, clipboard copy, and chat engine
  backend/
    server.js    # Express application & Gemini integration routes
    package.json # Dependencies (express, cors, dotenv, @google/generative-ai)
    .env         # Environment configuration (API Key)
  README.md      # Setup guide and instructions
```

---

## API Endpoints

### 1. `POST /api/generate-futureme`
Submits user reflections and returns details about their future identity.

*   **Request Body:**
    ```json
    {
      "name": "Susanka",
      "age": "23",
      "goal": "Build a successful AI startup",
      "struggle": "Lack of consistency",
      "oneYearVision": "Running a profitable AI company",
      "tone": "Brutally Honest"
    }
    ```

*   **Response Payload:**
    ```json
    {
      "success": true,
      "data": {
        "message": "...",
        "futureIdentity": "...",
        "nextMoves": ["...", "...", "..."],
        "habit": "...",
        "warning": "...",
        "mantra": "..."
      }
    }
    ```

### 2. `POST /api/chat-futureme`
Continues the dialogue with FutureMe keeping previous chat context.

*   **Request Body:**
    ```json
    {
      "userProfile": {
        "name": "Nitish",
        "age": "23",
        "goal": "Build a successful AI startup",
        "struggle": "Lack of consistency",
        "oneYearVision": "Running a profitable AI company",
        "tone": "Brutally Honest"
      },
      "chatHistory": [
        { "role": "user", "message": "Will I actually make it?" },
        { "role": "futureme", "message": "Only if your daily actions stop negotiating..." }
      ],
      "question": "What should I focus on this week?"
    }
    ```

*   **Response Payload:**
    ```json
    {
      "success": true,
      "reply": "..."
    }
    ```

---

## Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v16+ is recommended).

### 1. Setup Environment Variables
1. Navigate to the `backend/` directory.
2. Open `.env` (already pre-created for convenience).
3. Replace the placeholder value with your actual Gemini API Key:
   ```env
   GEMINI_API_KEY=AIzaSy...
   PORT=5000
   ```

### 2. Install & Start Backend Server
Run these commands in your terminal from the workspace root:

```bash
cd backend
npm install
npm run dev
```

The Express server will start up on port `5000` (or the port defined in your `.env` file).

### 3. Open the Frontend
Once the server is running, the frontend is served statically by the Express backend.
Simply open your web browser and navigate to:

👉 **[http://localhost:5000](http://localhost:5000)**

You can also double click or host the `frontend/index.html` file using any static server (like Liveserver), because CORS is configured.
