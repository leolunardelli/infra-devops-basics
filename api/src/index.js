const express = require('express');
const healthRouter = require('./routes/health');
const itemsRouter = require('./routes/items');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Routes
app.use('/api/health', healthRouter);
app.use('/api/items', itemsRouter);

// Root
app.get('/', (req, res) => {
  res.json({
    name: 'Infra DevOps Basics API',
    version: '1.0.0',
    endpoints: ['/api/health', '/api/items'],
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Error handler
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API running on port ${PORT}`);
});

module.exports = app;
