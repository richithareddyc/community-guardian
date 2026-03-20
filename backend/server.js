require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const alertsRouter = require('./routes/alerts');

const app = express();

app.use(cors());
app.use(express.json());

// Mount all alert routes under /api/alerts
app.use('/api/alerts', alertsRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

// Only start listening if this file is run directly (not during tests)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Community Guardian backend running on http://localhost:${PORT}`);
    console.log(`AI key configured: ${process.env.ANTHROPIC_API_KEY ? 'YES' : 'NO — fallback only'}`);
  });
}

module.exports = app;