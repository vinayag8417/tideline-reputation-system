const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from the root .env file, or a local one
dotenv.config({ path: '../.env' });
dotenv.config();

const reviewsRoutes = require('./routes/reviews');
const analyzeRoutes = require('./routes/analyze');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/reviews', reviewsRoutes);
app.use('/api/analyze', analyzeRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
