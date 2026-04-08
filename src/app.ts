import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import crypto from 'node:crypto';
import { rateLimit } from 'express-rate-limit';
import { SYSTEM_CONFIG } from './config/constants.js';
import healthRoutes from './routes/health.route.js';
import testBriefingRoutes from './routes/test-briefing.route.js';
import webhookResendRoutes from './routes/webhook-resend.route.js';
import logger from './config/logger.js';

const app: Application = express();

// Request ID Middleware for tracing
app.use((req: Request, res: Response, next: NextFunction) => {
  const requestId = req.headers['x-request-id'] || crypto.randomUUID();
  req.headers['x-request-id'] = requestId;
  next();
});

// Rate Limiting - Global & Route Specific
const limiter = rateLimit({
  windowMs: SYSTEM_CONFIG.RATE_LIMIT_WINDOW_MS,
  limit: SYSTEM_CONFIG.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
});

app.use(helmet());
app.use(cors());
app.use(morgan('combined', { 
  stream: { write: (message: string) => logger.info(message.trim()) } 
}));
app.use(express.json());

// Public Routes
app.use('/health', healthRoutes);

// Protected/Business Routes
app.use('/test-briefing', limiter, testBriefingRoutes);
app.use('/webhook/resend', limiter, webhookResendRoutes);

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error('Unhandled overall application error', { error: err.message, stack: err.stack });
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
