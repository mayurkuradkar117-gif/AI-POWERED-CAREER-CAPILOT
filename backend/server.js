require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

const connectDB = require('./src/config/db');

// Connect to MongoDB Database
connectDB();

const app = express();

// Security and utility middleware - Helmet temporarily disabled for local dev
// app.use(helmet({
//   crossOriginResourcePolicy: false, // allows images/files to be accessed by localhost frontend
//   contentSecurityPolicy: {
//     directives: {
//       defaultSrc: ["'self'"],
//       scriptSrc: ["'self'", "'unsafe-inline'"],
//       styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
//       fontSrc: ["'self'", "https://fonts.gstatic.com"],
//       imgSrc: ["'self'", "data:", "https:"],
//       connectSrc: ["'self'"],
//     },
//   },
// }));
app.use(cors({
  origin: '*', // allow development clients to request resources
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Setup file uploads folder statically
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Route mounts
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/profile', require('./src/routes/profile'));
app.use('/api/resume', require('./src/routes/resume'));
app.use('/api/roadmap', require('./src/routes/roadmap'));
app.use('/api/ai', require('./src/routes/ai'));

// Serve static files from frontend's dist folder
const frontendDistPath = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  
  // Serve index.html for all non-api routes (SPA fallback)
  app.get('*', (req, res, next) => {
    if (!req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
      res.sendFile(path.join(frontendDistPath, 'index.html'));
    } else {
      next();
    }
  });
} else {
  // Base route for connectivity check (if frontend not built)
  app.get('/', (req, res) => {
    res.json({ 
      message: 'Welcome to DevPilot AI API Gateway', 
      status: 'online', 
      version: '1.0.0',
      mode: process.env.GEMINI_API_KEY ? 'live-ai' : 'mock-ai'
    });
  });
}

// Custom 404 Handler for API routes
app.use('/api/*', (req, res, next) => {
  res.status(404).json({ message: 'API Endpoint Not Found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Error Stack:', err.stack);
  
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message || 'An internal server error occurred',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
