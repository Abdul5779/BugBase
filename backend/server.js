require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Routes
const activityRoutes = require('./routes/activity');
app.use('/api/bugs/:id/comments', require('./routes/comments'));
app.use('/api/bugs/:id/activity', activityRoutes.bugRouter);
app.use('/api/bugs', require('./routes/bugs'));
app.use('/api/activity', activityRoutes.recentRouter);

// Centralized error handling
app.use(require('./middleware/errorHandler'));

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;