const { GoogleGenerativeAI } = require('@google/generative-ai');
const Request = require('../models/Request');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const cleanAIResponse = (text) => {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(text);
  } catch (e) {
    return { category: "Web Development", urgency: "Medium", tags: ["help"], rewrite: text, tips: "Check connection" };
  }
};

exports.getAIInsights = async (req, res) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent("Analyze system health. Return JSON summary.");
    res.json({ summary: result.response.text() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRequestSuggestions = async (req, res) => {
  try {
    const { title, description } = req.body;
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Return ONLY JSON for: Title: "${title}", Desc: "${description}". Format: {"category": "string", "urgency": "string", "tags": [], "rewrite": "string", "tips": "string"}`;
    const result = await model.generateContent(prompt);
    res.json(cleanAIResponse(result.response.text()));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(message);
    res.json({ reply: result.response.text() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
