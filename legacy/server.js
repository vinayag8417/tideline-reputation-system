// Minimal proxy so the static frontend can call the Anthropic API
// from your own machine (Claude.ai's artifact runtime injects the key
// automatically, but a locally-run static file cannot).
//
// Setup:
//   npm install express node-fetch dotenv
//   echo "ANTHROPIC_API_KEY=sk-ant-...your key..." > .env
//   node server.js
//   open http://localhost:3000
//
// In index.html, change the fetch URL from:
//   https://api.anthropic.com/v1/messages
// to:
//   /api/claude

require("dotenv").config();
const express = require("express");
const fetch = require("node-fetch");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(__dirname)); // serves index.html

app.get("/api/status", (_req, res) => {
  const key = process.env.ANTHROPIC_API_KEY;
  res.json({
    aiAvailable: Boolean(key && key.trim() && !key.includes("your_api_key")),
    googleAvailable: Boolean(process.env.GOOGLE_PLACES_API_KEY)
  });
});

app.post("/api/claude", async (req, res) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || !apiKey.trim() || apiKey.includes("your_api_key")) {
    return res.status(503).json({
      error: {
        type: "missing_api_key",
        message: "ANTHROPIC_API_KEY is not set in .env — add your Claude key and restart the server."
      }
    });
  }
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify(req.body)
    });
    const data = await r.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});

// ---------------------------------------------------------------
// REAL CONNECTOR: Google Places API (Text Search + Place Details)
// Requires GOOGLE_PLACES_API_KEY in .env (free tier available).
// Falls back gracefully — if no key is set, /api/google-reviews
// returns {available:false} and the frontend should fall back to mock data.
// ---------------------------------------------------------------
app.get("/api/google-reviews", async (req, res) => {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const { business, city } = req.query;

  if (!apiKey) {
    return res.json({ available: false, reason: "GOOGLE_PLACES_API_KEY not set in .env" });
  }
  if (!business) {
    return res.status(400).json({ available: false, reason: "Missing ?business= query param" });
  }

  try {
    // 1. Text Search to find the place_id
    const searchUrl = "https://places.googleapis.com/v1/places:searchText";
    const searchRes = await fetch(searchUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "places.id,places.displayName,places.rating,places.userRatingCount,places.formattedAddress"
      },
      body: JSON.stringify({ textQuery: `${business} ${city || ""}`.trim() })
    });
    const searchData = await searchRes.json();
    const place = (searchData.places || [])[0];
    if (!place) {
      return res.json({ available: true, found: false, reason: "No matching Google Places result" });
    }

    // 2. Place Details to fetch up to 5 real reviews (Google's API cap)
    const detailsUrl = `https://places.googleapis.com/v1/places/${place.id}`;
    const detailsRes = await fetch(detailsUrl, {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "displayName,rating,userRatingCount,reviews"
      }
    });
    const details = await detailsRes.json();

    const reviews = (details.reviews || []).map((r, i) => ({
      id: "google-real-" + (r.name || i),
      source: "google",
      sourceLabel: "Google",
      sourceColor: "#4285F4",
      author: r.authorAttribution?.displayName || "Google user",
      rating: r.rating || null,
      text: r.text?.text || r.originalText?.text || "",
      date: r.publishTime ? r.publishTime.slice(0, 10) : null
    })).filter(r => r.text);

    res.json({
      available: true,
      found: true,
      place: { name: place.displayName?.text, rating: place.rating, totalReviews: place.userRatingCount, address: place.formattedAddress },
      reviews
    });
  } catch (e) {
    res.status(500).json({ available: true, found: false, reason: String(e) });
  }
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Tideline running at http://localhost:${PORT}`));
