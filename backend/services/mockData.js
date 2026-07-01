// A simple deterministic random generator based on a seed string
function seededRandom(seedStr) {
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(31, h) + seedStr.charCodeAt(i) | 0;
  }
  return function() {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0 / 4294967296;
  }
}

// Simple seeded PRNG that returns [0, 1)
function createSeededRNG(seed) {
  let state = 0;
  for (let i = 0; i < seed.length; i++) {
    state = Math.imul(31, state) + seed.charCodeAt(i) | 0;
  }
  return function() {
    state ^= state << 13;
    state ^= state >> 17;
    state ^= state << 5;
    return ((state < 0 ? ~state + 1 : state) % 100000) / 100000;
  }
}

const FIRST_NAMES = ["Aarav", "Priya", "Rahul", "Sneha", "Vikram", "Anjali", "Rohan", "Neha", "Aditya", "Kavya", "Sam", "Jessica", "David", "Emily", "Michael"];
const LAST_NAMES = ["Sharma", "Patel", "Singh", "Kumar", "Gupta", "Desai", "Joshi", "Smith", "Johnson", "Brown", "Davis", "Miller"];
const PLATFORMS = ["Google", "Zomato", "TripAdvisor", "Swiggy", "Reddit"];

const POSITIVE_TEMPLATES = [
  "Absolutely loved {business}! The food was amazing and the ambience was perfect.",
  "Great experience at {business}. The staff was very attentive and friendly.",
  "One of the best places in {city}. Highly recommend the signature dishes.",
  "Will definitely visit {business} again. Great value for money.",
  "A hidden gem in {city}. Everything from starters to dessert was spot on."
];

const NEGATIVE_TEMPLATES = [
  "Disappointed with {business}. The service was extremely slow.",
  "Food at {business} was okay, but completely overpriced for the portion size.",
  "Waited 45 minutes for a table at {business} despite having a reservation. Unacceptable.",
  "The ambience at {business} is nice, but the food was cold and lacked flavor.",
  "Would not recommend {business}. Hygiene standards seemed questionable."
];

const NEUTRAL_TEMPLATES = [
  "{business} is a decent spot in {city}. Nothing extraordinary, but not bad either.",
  "Average experience at {business}. Food was okay, service was okay.",
  "Visited {business} for lunch. It was fine, but I've had better in {city}.",
  "It's a nice place, but parking near {business} is a nightmare.",
  "Standard fare at {business}. Good if you're in the neighborhood."
];

function generateMockReviews(businessName, city, count = 12) {
  const seed = `${businessName}-${city}`.toLowerCase();
  const rng = createSeededRNG(seed);
  
  const reviews = [];
  
  for (let i = 0; i < count; i++) {
    const isPositive = rng() > 0.4; // 60% positive
    const isNegative = !isPositive && rng() > 0.5; // 20% negative, 20% neutral
    
    let templateList = NEUTRAL_TEMPLATES;
    let rating = 3;
    
    if (isPositive) {
      templateList = POSITIVE_TEMPLATES;
      rating = Math.floor(rng() * 2) + 4; // 4 or 5
    } else if (isNegative) {
      templateList = NEGATIVE_TEMPLATES;
      rating = Math.floor(rng() * 2) + 1; // 1 or 2
    }
    
    const template = templateList[Math.floor(rng() * templateList.length)];
    const text = template.replace(/{business}/g, businessName).replace(/{city}/g, city);
    
    const author = `${FIRST_NAMES[Math.floor(rng() * FIRST_NAMES.length)]} ${LAST_NAMES[Math.floor(rng() * LAST_NAMES.length)]}`;
    const platform = PLATFORMS[Math.floor(rng() * PLATFORMS.length)];
    
    // Date within the last 60 days
    const daysAgo = Math.floor(rng() * 60);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    
    reviews.push({
      id: `rev-${Math.floor(rng() * 1000000)}`,
      source: platform,
      author,
      rating,
      text,
      date: date.toISOString().split('T')[0]
    });
  }
  
  // Sort by date, newest first
  return reviews.sort((a, b) => new Date(b.date) - new Date(a.date));
}

module.exports = {
  generateMockReviews
};
