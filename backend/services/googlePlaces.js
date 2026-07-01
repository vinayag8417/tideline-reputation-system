async function fetchRealGoogleReviews(businessName, city) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;

  if (!apiKey || apiKey.trim() === '') {
    return null;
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
      body: JSON.stringify({ textQuery: `${businessName} ${city || ""}`.trim() })
    });
    
    const searchData = await searchRes.json();
    const place = (searchData.places || [])[0];
    
    if (!place) {
      return null;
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

    const reviews = (details.reviews || []).map((r, i) => {
        const dateObj = r.publishTime ? new Date(r.publishTime) : new Date();
        return {
            id: "google-real-" + (r.name || i),
            source: "Google",
            author: r.authorAttribution?.displayName || "Google user",
            rating: r.rating || 5,
            text: r.text?.text || r.originalText?.text || "",
            date: dateObj.toISOString().split('T')[0]
        };
    }).filter(r => r.text); // Only include reviews with text

    return reviews;
  } catch (e) {
    console.error("Error fetching real Google reviews:", e);
    return null;
  }
}

module.exports = {
  fetchRealGoogleReviews
};
