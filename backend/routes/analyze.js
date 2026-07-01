const express = require('express');
const router = express.Router();
const { analyzeReviewsWithGemini, generateReplyWithGemini } = require('../services/gemini');

// POST /api/analyze
router.post('/', async (req, res) => {
  const { business, city, reviews } = req.body;
  
  if (!business || !city || !reviews || !Array.isArray(reviews)) {
    return res.status(400).json({ error: 'business, city, and reviews array are required' });
  }

  try {
    const analysis = await analyzeReviewsWithGemini(business, city, reviews);
    res.json(analysis);
  } catch (error) {
    console.warn("Gemini API Error, falling back to mock analysis:", error.message);
    
    // Fallback if Gemini fails (e.g., 503 High Demand or missing key)
    const fallbackAnalysis = {
      per_review: reviews.map(r => ({
        id: r.id,
        sentiment: r.rating >= 4 ? "positive" : (r.rating <= 2 ? "negative" : "neutral"),
        topics: ["service", "food"],
        emotion: r.rating >= 4 ? "happy" : "frustrated",
        priority: r.rating <= 2 ? "high" : "low"
      })),
      overall_summary: `[Fallback Mode] We found ${reviews.length} reviews for ${business} in ${city}. The overall sentiment is mixed.`,
      positive_summary: `[Fallback Mode] Customers generally enjoyed the atmosphere and some signature dishes.`,
      negative_summary: `[Fallback Mode] Some customers experienced slow service during peak hours.`,
      neutral_summary: `[Fallback Mode] A few reviews were average, nothing stood out particularly.`,
      top_complaints: ["Slow service on weekends", "Pricing is a bit high", "Parking issues"],
      top_compliments: ["Great ambience", "Friendly staff", "Delicious food quality"],
      recommendations: [
        { title: "Staffing", detail: "Increase staff during peak weekend hours." },
        { title: "Menu", detail: "Highlight the signature dishes more." }
      ]
    };
    
    res.json(fallbackAnalysis);
  }
});

// POST /api/analyze/reply
router.post('/reply', async (req, res) => {
    const { business, review, sentiment } = req.body;

    if (!business || !review || !sentiment) {
        return res.status(400).json({ error: 'business, review, and sentiment are required' });
    }

    try {
        const reply = await generateReplyWithGemini(business, review, sentiment);
    res.json({ reply });
  } catch (error) {
    console.warn("Gemini Reply Error, falling back to mock reply:", error.message);
    const fallbackReply = `[Fallback] Thank you for your feedback about ${business}. We appreciate you taking the time to share your experience!`;
    res.json({ reply: fallbackReply });
  }
});

module.exports = router;
