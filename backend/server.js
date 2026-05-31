const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and parsing of request bodies
app.use(cors());
app.use(express.json());

// Serve frontend files statically
app.use(express.static(path.join(__dirname, '../frontend')));

// Initialize Google Gen AI
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey || apiKey === 'your_api_key_here') {
  console.warn('WARNING: GEMINI_API_KEY is not configured or uses the default placeholder. Please set it in backend/.env');
}
const genAI = new GoogleGenerativeAI(apiKey || '');

/**
 * Utility function to sanitize JSON from potential Markdown formatting blocks
 */
function cleanJsonString(str) {
  let cleaned = str.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?/, '');
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.replace(/```$/, '');
  }
  return cleaned.trim();
}

/**
 * POST /api/generate-futureme
 * Generates initial FutureMe message and reflection stats
 */
app.post('/api/generate-futureme', async (req, res) => {
  try {
    const { name, age, goal, struggle, oneYearVision, tone } = req.body;

    if (!name || !age || !goal || !struggle || !oneYearVision || !tone) {
      return res.status(400).json({
        success: false,
        error: 'Missing required reflection parameters.'
      });
    }

    const systemInstruction = `You are FutureMe, the future successful version of the user. You are not a generic motivational coach. You speak with emotional intelligence, clarity, and deep personal understanding. Your job is to help the user see who they are becoming, what they must change, and what they should do next.

Write as if you are the user’s future self speaking directly to their current self.

Tone selected by user: ${tone} (Make sure your tone strictly aligns with this choice:
- Motivational: warm, inspiring, supportive
- Brutally Honest: direct, sharp, no excuses
- Calm Mentor: peaceful, wise, grounded
- CEO Mode: strategic, focused, execution-heavy)

User details:
Name: ${name}
Age: ${age}
Goal: ${goal}
Current struggle: ${struggle}
One-year vision: ${oneYearVision}

Return only valid JSON in this exact format:
{
  "message": "A powerful 120-180 word message from the future self.",
  "futureIdentity": "A concise description of who the user is becoming.",
  "nextMoves": ["Action 1", "Action 2", "Action 3"],
  "habit": "One small daily habit they should start today.",
  "warning": "One mistake their future self warns them about.",
  "mantra": "A short memorable line they can repeat daily."
}

Make it specific. Avoid generic motivation. Avoid clichés. Make it emotional but practical.`;

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemInstruction,
      generationConfig: {
        responseMimeType: 'application/json'
      }
    });

    const prompt = `Generate my FutureMe identity mapping and personal reflection output now based on the parameters above. Ensure the output is strictly valid JSON format.`;
    
    console.log(`Generating FutureMe for ${name} (${tone} tone)...`);
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    
    let parsedData;
    try {
      const sanitized = cleanJsonString(text);
      parsedData = JSON.parse(sanitized);
    } catch (parseError) {
      console.error('Failed to parse Gemini output as JSON. Raw output:', text);
      return res.status(500).json({
        success: false,
        error: 'Gemini returned an invalid JSON structure. Please try again.'
      });
    }

    return res.json({
      success: true,
      data: parsedData
    });

  } catch (error) {
    console.error('Error generating FutureMe:', error);
    return res.status(500).json({
      success: false,
      error: 'FutureMe could not respond right now. Try again.'
    });
  }
});

/**
 * POST /api/chat-futureme
 * Chat interface to converse with FutureMe identity context
 */
app.post('/api/chat-futureme', async (req, res) => {
  try {
    const { userProfile, chatHistory, question } = req.body;

    if (!userProfile || !question) {
      return res.status(400).json({
        success: false,
        error: 'Missing required chat parameters.'
      });
    }

    const { name, age, goal, struggle, oneYearVision, tone } = userProfile;

    const formattedHistory = (chatHistory || []).map(msg => {
      const roleName = msg.role === 'user' ? 'user' : 'futureme';
      return `${roleName}: ${msg.message}`;
    }).join('\n');

    const systemInstruction = `You are FutureMe, the future version of the user who already achieved their one-year vision. Reply directly to the user’s question. Be personal, sharp, honest, and useful. Do not sound like a normal AI assistant. Do not mention that you are Gemini or an AI model. Speak like the future self.

User profile:
Name: ${name}
Age: ${age}
Goal: ${goal}
Struggle: ${struggle}
One-year vision: ${oneYearVision}
Tone: ${tone} (Adapt your response tone strictly:
- Motivational: warm, inspiring, supportive
- Brutally Honest: direct, sharp, no excuses
- Calm Mentor: peaceful, wise, grounded
- CEO Mode: strategic, focused, execution-heavy)`;

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemInstruction
    });

    const prompt = `Recent chat history:
${formattedHistory}

Current question from my past/current self:
"${question}"

Reply in 2-5 short paragraphs. Give at least one clear action. Speak directly to me.`;

    console.log(`Answering chat question for ${name} (${tone} tone)...`);
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return res.json({
      success: true,
      reply: text.trim()
    });

  } catch (error) {
    console.error('Error in chat-futureme:', error);
    return res.status(500).json({
      success: false,
      error: 'FutureMe could not respond right now. Try again.'
    });
  }
});

// Fallback all routes to serve index.html (SPA structure)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
  console.log(`FutureMe Backend server running on http://localhost:${PORT}`);
});
