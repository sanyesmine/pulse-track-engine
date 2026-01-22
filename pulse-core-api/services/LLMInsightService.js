// Handles AI-powered insights generation using OpenAI.
// If the API fails or quota is exceeded, returns a fallback insight object.
const OpenAI = require("openai");

class LLMInsightService {
  static async generateInsights(summary) {
    try {
      const client = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });

      const prompt = `
You are a product analytics expert.

Given this analytics summary, provide:
1. Key insights
2. Bottlenecks in the funnel
3. Actionable recommendations

Analytics summary:
${JSON.stringify(summary, null, 2)}
`;

      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 300,
        temperature: 0.3,
      });

      return {
        source: "openai",
        content: response.choices[0].message.content,
      };

    } catch (err) {
      console.error("LLM Insight error:", err.message);

      // 🔥 FALLBACK (VERY IMPORTANT)
      return {
        source: "fallback",
        content: `
Key Insight:
- Most users drop after page_view, before form_submit.

Funnel Observation:
- Scroll depth engagement is lower than page views.

Recommendations:
- Improve CTA visibility above the fold.
- Reduce friction in the form.
- Add trust signals before submission.
`,
        note: "OpenAI quota exceeded – fallback insights used",
      };
    }
  }
}

module.exports = LLMInsightService;
