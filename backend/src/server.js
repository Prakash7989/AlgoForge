const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const setupSocket = require('./config/socket');
const problemRoutes = require('./routes/problemRoutes');
const executeRoutes = require('./routes/executeRoutes');
const submitRoutes = require('./routes/submitRoutes');

const app = express();
const server = http.createServer(app);
const io = setupSocket(server);

// Attach io to app to access in controllers
app.set('io', io);

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// Routes
app.use('/api/problem', problemRoutes);
app.get('/api/problems', (req, res, next) => {
  const problemController = require('./controllers/problemController');
  problemController.getAllProblems(req, res, next);
});
app.use('/api/execute', executeRoutes);
app.use('/api/submit', submitRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  res.status(500).json({
    success: false,
    error: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`AlgoForge Backend running on port ${PORT}`);
  console.log()
});
