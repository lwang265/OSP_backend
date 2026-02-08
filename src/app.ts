import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';

import { config } from './config';
import { connectDatabase } from './config/database';
import routes from './routes';
import { notFoundHandler, errorHandler } from './middleware';

// Create Express application
const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for HTML test page
}));

// CORS configuration
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'X-API-Key'],
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (for test HTML page)
app.use(express.static(path.join(__dirname, '../public')));

// API routes
app.use('/api', routes);

// Root redirect to test page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Start server
const startServer = async (): Promise<void> => {
  try {
    // Connect to MongoDB
    await connectDatabase();

    // Start listening
    app.listen(config.port, () => {
      console.log(`
========================================
  Online Survey Platform API Server
========================================
  Environment: ${config.nodeEnv}
  Port: ${config.port}
  API Base: http://localhost:${config.port}/api
  Health: http://localhost:${config.port}/api/health
  Test UI: http://localhost:${config.port}
========================================
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Export app for testing
export { app };

// Start server if not in test mode
if (process.env.NODE_ENV !== 'test') {
  startServer();
}
