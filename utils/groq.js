const axios = require("axios");

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_BASE = process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1";
const DEFAULT_MODEL = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

async function askGroq(systemPrompt, userMessage, model = DEFAULT_MODEL, maxTokens = 1024, timeoutMs = 20000) {
  if (!GROQ_API_KEY) {
    return { error: "GROQ_API_KEY is not configured. Add it to .env to enable AI features.", configured: false };
  }
  const start = Date.now();
  if (process.env.NODE_ENV !== "production") {
    console.log(`[Groq] model=${model} maxTokens=${maxTokens} timeout=${timeoutMs}ms`);
  }
  try {
    const { data } = await axios.post(
      `${GROQ_BASE}/chat/completions`,
      {
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        temperature: 0.7,
        max_tokens: maxTokens,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        timeout: timeoutMs,
      }
    );
    const elapsed = Date.now() - start;
    const content = data.choices?.[0]?.message?.content || "";
    const cleaned = content.replace(/```json\s*/gi, "").replace(/```\s*$/gm, "").trim();
    if (process.env.NODE_ENV !== "production") {
      console.log(`[Groq] ${elapsed}ms response length=${content.length} choices=${data.choices?.length || 0}`);
      if (content) console.log(`[Groq] response preview: ${content.substring(0, 200)}`);
    }
    return { content: cleaned, configured: true };
  } catch (err) {
    const elapsed = Date.now() - start;
    if (err.code === "ECONNABORTED" || elapsed >= timeoutMs) {
      return { error: "AI request timed out after " + (timeoutMs / 1000) + "s. Please try again.", configured: true, timedOut: true };
    }
    const msg = err.response?.data?.error?.message || err.message;
    if (process.env.NODE_ENV !== "production") {
      console.log(`[Groq] ERROR after ${elapsed}ms: ${msg.substring(0, 150)}`);
    }
    return { error: msg, configured: true };
  }
}

module.exports = { askGroq };
