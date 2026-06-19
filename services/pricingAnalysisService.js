const { askGroq } = require("../utils/groq");

async function analyzeCompetitorPrices(competitors, location) {
  const competitorText = competitors.map((c, i) =>
    `${i + 1}. ${c.name} | City: ${c.city || "N/A"} | Area: ${c.area || "N/A"} | Rating: ${c.rating || "N/A"} | Monthly: Rs${c.monthlyPrice || "N/A"} | Quarterly: Rs${c.quarterlyPrice || "N/A"} | Yearly: Rs${c.yearlyPrice || "N/A"} | Facilities: ${c.facilities || "N/A"}`
  ).join("\n");

  const systemPrompt = `You are a gym market pricing analyst. Analyze the provided competitor data and recommend optimal pricing.
Output strictly as JSON with no markdown formatting:
{
  "competitorsAnalyzed": number,
  "priceRange": { "low": number, "high": number, "average": number },
  "commonFacilities": string[],
  "marketGaps": string[],
  "suggestedPrices": {
    "monthly": number,
    "quarterly": number,
    "yearly": number,
    "discountStrategy": string,
    "premiumPackage": string
  },
  "recommendation": string
}`;

  const userMessage = `Analyze these ${competitors.length} gym competitors in ${location.city || location.area || "the area"} and recommend pricing:

${competitorText}

Consider: location, ratings, facilities, and price range. Provide realistic Indian market pricing in INR.`;

  const result = await askGroq(systemPrompt, userMessage, "openai/gpt-oss-120b");

  if (!result.configured || result.error) {
    return result;
  }

  try {
    const parsed = JSON.parse(result.content);
    return { configured: true, analysis: parsed };
  } catch {
    return { configured: true, analysis: { raw: result.content } };
  }
}

module.exports = { analyzeCompetitorPrices };
