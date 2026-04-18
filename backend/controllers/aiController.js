const { GoogleGenerativeAI } = require('@google/generative-ai');
const Request = require('../models/Request');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper to clean JSON
const cleanAIResponse = (text) => {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(text);
  } catch (e) {
    console.error("Original Text from AI:", text);
    throw new Error("Invalid AI JSON format");
  }
};

// ─── AI Insights ──────────────────────────────────────────────
const getAIInsights = async (req, res) => {
  try {
    const requests = await Request.find().populate('author', 'name').lean();
    // Use gemini-2.0-flash (Newest stable model)
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    const prompt = `Return a JSON object analyzing these requests: ${JSON.stringify(requests.slice(0,3))}. 
    Format: {"summary": "string", "trends": [], "recommendations": []}`;
    
    const result = await model.generateContent(prompt);
    res.json(cleanAIResponse(result.response.text()));
  } catch (err) {
    console.error('AI Insights Error:', err.message);
    res.status(500).json({ message: "AI Error: " + err.message });
  }
};

// ─── Request Suggestions ──────────────────────────────────────
const getRequestSuggestions = async (req, res) => {
  try {
    const { title, description } = req.body;
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `Analyze request - Title: "${title}", Desc: "${description}". 
    Return ONLY JSON: {"category": "string", "urgency": "string", "tags": [], "rewrite": "string", "tips": "string"}`;
    
    const result = await model.generateContent(prompt);
    res.json(cleanAIResponse(result.response.text()));
  } catch (err) {
    console.error('AI Suggest Error:', err.message);
    res.status(500).json({ message: "AI Error: " + err.message });
  }
};

// ─── AI Chatbot ───────────────────────────────────────────────
const chatWithAI = async (req, res) => {
  try {
    const { message, history } = req.body;
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    let chatHistory = [];
    if (history && history.length > 0) {
      chatHistory = history.map(h => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }],
      }));
      if (chatHistory[0].role !== 'user') chatHistory.shift();
    }

    const chat = model.startChat({ history: chatHistory });
    const result = await chat.sendMessage(message);
    res.json({ reply: result.response.text() });
  } catch (err) {
    console.error('AI Chat Error:', err.message);
    res.status(500).json({ message: "AI Error: " + err.message });
  }
};

module.exports = { getAIInsights, getRequestSuggestions, chatWithAI };
