const { GoogleGenAI } = require('@google/genai');

async function analyzeReviewsWithGemini(businessName, city, reviews) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const prompt = `
You are an expert AI for an Online Reputation Management system.
Analyze the following reviews for ${businessName} in ${city}.

Reviews:
${JSON.stringify(reviews, null, 2)}

Return a JSON object matching exactly this structure (do not include markdown codeblocks or anything else, just valid JSON):
{
  "per_review": [
    {
      "id": "review id",
      "sentiment": "positive" | "negative" | "neutral",
      "topics": ["topic1", "topic2"],
      "emotion": "happy" | "frustrated" | "indifferent" | etc,
      "priority": "high" | "medium" | "low"
    }
  ],
  "overall_summary": "1-2 sentences summarizing overall reputation",
  "positive_summary": "1 sentence summarizing positive feedback",
  "negative_summary": "1 sentence summarizing negative feedback",
  "neutral_summary": "1 sentence summarizing neutral feedback",
  "top_complaints": ["complaint 1", "complaint 2", ... max 5],
  "top_compliments": ["compliment 1", "compliment 2", ... max 5],
  "recommendations": [
    {
      "title": "Actionable suggestion title",
      "detail": "Why and what to do based on reviews"
    }
  ]
}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });
    
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

async function generateReplyWithGemini(businessName, review, sentiment) {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is missing in environment variables.");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `
You are the owner of ${businessName}. Write a professional, empathetic, and brand-safe reply to the following ${sentiment} customer review. 
Do not include any placeholders like [Your Name]. Keep it concise.

Review: "${review.text}"
Rating: ${review.rating}/5
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Gemini Reply Error:", error);
        throw error;
    }
}

module.exports = {
  analyzeReviewsWithGemini,
  generateReplyWithGemini
};
