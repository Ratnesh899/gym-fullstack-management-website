const { GoogleGenAI } = require("@google/genai");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY in environment variables");
}

let client;
try {
  client = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
} catch (err) {
  throw new Error("Failed to initialize Gemini client: " + err.message);
}

async function askGemini(systemPrompt, userMessage, model = "gemini-2.0-flash") {
  if (!client) {
    return { error: "GEMINI_API_KEY is not configured. Add it to .env to enable AI features.", configured: false };
  }
  try {
    const result = await client.models.generateContent({
      model,
      contents: [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "user", parts: [{ text: userMessage }] },
      ],
      config: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
    });
    const text = result?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = text.replace(/```json\s*/gi, "").replace(/```\s*$/gm, "").trim();
    return { content: cleaned, configured: true };
  } catch (err) {
    return { error: err.message, configured: true };
  }
}

module.exports = { askGemini };
