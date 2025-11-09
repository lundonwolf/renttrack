/**
 * Express Server
 * Main application entry point
 */

import express from 'express';
import cors from 'cors';
import { config, validateConfig } from './config/config';
import { prisma, disconnectDatabase } from './models/database';

// Import routes
import authRoutes from './routes/authRoutes';
import renterRoutes from './routes/renterRoutes';
import paymentRoutes from './routes/paymentRoutes';
import reportRoutes from './routes/reportRoutes';
import documentRoutes from './routes/documentRoutes';
import invoiceRoutes from './routes/invoiceRoutes';
import utilityRoutes from './routes/utilityRoutes';
import settingsRoutes from './routes/settingsRoutes';

// Import middleware
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

/**
 * Initialize Express application
 */
const app = express();

/**
 * Middleware
 */
app.use(cors(config.cors));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging in development
if (config.nodeEnv === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

/**
 * API Routes
 */
app.use('/api/auth', authRoutes);
app.use('/api/renters', renterRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/utilities', utilityRoutes);
app.use('/api/settings', settingsRoutes);

/**
 * Error handling
 */
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Start server
 */
const startServer = async () => {
  try {
    // Validate configuration
    validateConfig();

    // Test database connection
    await prisma.$connect();
    console.log('✓ Database connected successfully');

    // Start listening
    app.listen(config.port, () => {
      console.log(`✓ Server running on port ${config.port}`);
      console.log(`✓ Environment: ${config.nodeEnv}`);
      console.log(`✓ API available at http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

/**
 * Graceful shutdown
 */
const shutdown = async () => {
  console.log('\nShutting down gracefully...');
  await disconnectDatabase();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Start the server
startServer();
