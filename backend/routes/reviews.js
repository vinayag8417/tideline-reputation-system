const express = require('express');
const router = express.Router();
const { generateMockReviews } = require('../services/mockData');
const { fetchRealGoogleReviews } = require('../services/googlePlaces');

// GET /api/reviews?business=Name&city=City
router.get('/', async (req, res) => {
  const { business, city } = req.query;
  
  if (!business || !city) {
    return res.status(400).json({ error: 'business and city are required' });
  }

  try {
    // 1. Fetch up to 5 real Google reviews
    const realGoogleReviews = await fetchRealGoogleReviews(business, city);
    
    // 2. Generate 10 mock reviews for other platforms
    let mockReviews = generateMockReviews(business, city, 10);
    
    // If real Google reviews succeeded, remove Google mock reviews to avoid duplicates
    if (realGoogleReviews && realGoogleReviews.length > 0) {
        mockReviews = mockReviews.filter(r => r.source !== "Google");
    }

    // Combine real and mock reviews, sort by date newest first
    const allReviews = [...(realGoogleReviews || []), ...mockReviews]
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json({ reviews: allReviews });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

module.exports = router;
