const express = require('express');
const courseRouter = require('./routes/courseRouter');

const app = express();

app.use(express.json());

// Health check endpoint (used by Railway & CI tests)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Mount the router
app.use('/courses', courseRouter);

// Fallback for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

module.exports = app;
