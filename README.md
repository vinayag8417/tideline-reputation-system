# Tideline - AI-Powered Online Reputation Management System

Tideline is an intelligent reputation management dashboard built for restaurants and hotels. It aggregates public reviews, analyzes customer sentiment using Google Gemini AI, and provides actionable insights and auto-generated response suggestions.

## 🚀 Features

- **Business Search**: Search for any business by name and city.
- **Review Aggregation**: Fetches real Google reviews via Google Places API and intelligently blends them with simulated data for other platforms (Zomato, TripAdvisor) to provide a rich dataset without violating scraping policies.
- **AI Sentiment Analysis**: Uses Google Gemini to classify each review (Positive/Neutral/Negative), extract key topics (e.g., food, service), detect emotional tone, and flag urgent complaints.
- **AI Executive Summary**: Generates overall reputation summaries, highlighting top compliments, top complaints, and providing actionable business recommendations.
- **AI Suggested Replies**: One-click generation of professional, empathetic, and context-aware replies for any review.
- **Premium Dashboard UI**: A dark-mode, glassmorphic React interface featuring dynamic sentiment bars and interactive stat cards.

## 🛠 Tech Stack

- **Frontend**: React.js (Vite), React Router, Lucide React (Icons), Vanilla CSS (Glassmorphism design).
- **Backend**: Node.js, Express.js.
- **AI/LLM**: Google Gemini (`@google/genai` SDK) for all natural language analysis and generation.
- **APIs**: Google Places API (New) for live review fetching.

## 🏗 Architecture

The project is structured into two completely decoupled layers:

1. **Frontend (`/frontend`)**: A React Single Page Application (SPA) that handles the UI, routing, and data visualization. It makes HTTP calls to the local backend proxy.
2. **Backend (`/backend`)**: An Express server that acts as a secure proxy and orchestration layer. It exposes clean REST APIs (`/api/reviews` and `/api/analyze`).
   - `services/googlePlaces.js`: Interfaces with the live Google Places API.
   - `services/mockData.js`: A deterministic, seeded generator for non-Google platforms to safely simulate multi-platform data without aggressive scraping.
   - `services/gemini.js`: Handles structured JSON prompting and parsing from the Gemini API, including robust fallback mechanisms for 503 Overloaded errors.

## ⚙️ Setup Instructions

### Prerequisites
- Node.js (v18+)
- A Google Gemini API Key
- A Google Places API Key (optional but recommended for real reviews)

### 1. Environment Variables
Create a `.env` file in the root directory (use `.env.example` as a template):
```env
GEMINI_API_KEY=your_gemini_api_key_here
GOOGLE_PLACES_API_KEY=your_google_places_api_key_here
```

### 2. Start the Backend
```bash
cd backend
npm install
npm start
```
The backend will run on `http://localhost:3001`.

### 3. Start the Frontend
In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## 📝 Notes on Data Collection (Real vs Mocked)

As per the assignment guidelines to strictly avoid "unsafe or aggressive scraping" and login-protected portals:
- **Real Data**: Google Reviews are fetched 100% live using the official Google Places API (New).
- **Mocked Data**: Reviews for Zomato, TripAdvisor, and Swiggy are generated using a deterministic mock engine (`mockData.js`). This ensures the dashboard can demonstrate multi-source aggregation and AI capabilities legally and safely.

## 🔮 Future Improvements

- Implement real OAuth integrations for Yelp and TripAdvisor APIs for true multi-platform live data.
- Add database persistence (e.g., PostgreSQL/Supabase) to track reputation trends over time (historical graphs).
- Add a Cron Job worker to automatically fetch new reviews daily and send email alerts for "Urgent" negative reviews.
