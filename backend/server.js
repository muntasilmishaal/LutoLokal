
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/recipes', require('./routes/recipes'));
app.use('/api/suggestions', require('./routes/suggestions'));
app.use('/api/mealplans', require('./routes/mealplans'));
app.use('/api/grocery', require('./routes/grocery'));
app.use('/api/favorites', require('./routes/favorites'));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'LutoLokal API running' });
});

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB error:', err.message);
  });
