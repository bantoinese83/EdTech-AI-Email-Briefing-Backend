import app from './app.js';
import { config } from './config/env.js';
import { initBriefingCron } from './jobs/briefing.cron.js';
import logger from './config/logger.js';

const PORT = config.port;

const server = app.listen(PORT, () => {
  logger.info(`🚀 Server is running on port ${PORT}`, { 
    env: config.nodeEnv, 
    timezone: 'America/Chicago' 
  });
  
  // Initialize background jobs
  initBriefingCron();
});

// Graceful Shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    logger.info('Process terminated.');
    process.exit(0);
  });
});
