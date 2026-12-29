import express from 'express';
import cors from 'cors';
import { config } from './config';
import routes from './routes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

const app = express();

// CORS configuration
app.use(
  cors({
    origin: config.corsOrigin.split(',').map(o => o.trim()),
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  })
);

// Body parsing with a reasonable size limit
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false }));

// API routes
app.use('/api', routes);

// 404 handler (must come after routes)
app.use(notFoundHandler);

// Centralized error handler (must be last)
app.use(errorHandler);

export default app;
