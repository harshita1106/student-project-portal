import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDatabase } from './config/db.js';
import apiRouter from './routes/api.routes.js';
import { errorHandler } from './middleware/errorHandler.middleware.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS with support for credentials
app.use(cors({
  origin: '*', // Allow all for convenience in project portal, can narrow to local URL if desired
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[HTTP] ${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// Mount API routes
app.use('/api', apiRouter);

// Root Check-in Route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Student Mini Project Management Portal API is running.',
    timestamp: new Date(),
    uptime: process.uptime()
  });
});

// Centralized error handling
app.use(errorHandler);

// Connect database then start server
const startServer = async () => {
  await connectDatabase();
  
  app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`🔥 Server listening on port: ${PORT}`);
    console.log(`🌐 API Endpoint: http://localhost:${PORT}/api`);
    console.log(`==================================================`);
  });
};

startServer().catch(err => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
