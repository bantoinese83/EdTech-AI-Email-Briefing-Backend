import app from './app.js';
import { config } from './config/env.js';
import { initBriefingCron } from './jobs/briefing.cron.js';
import logger from './config/logger.js';

const server = app.listen(config.port, () => {
  console.log('\n' + ' '.repeat(2) + '🌟 EdTech AI Briefing Service'.padEnd(50));
  console.log(' '.repeat(2) + '━'.repeat(50));
  console.log(`  🟢 Status      │ Active`);
  console.log(`  🌍 Environment │ ${config.nodeEnv}`);
  console.log(`  📡 Internal    │ http://localhost:${config.port}`);
  console.log(`  🏥 Health      │ http://localhost:${config.port}/health`);
  console.log(' '.repeat(2) + '━'.repeat(50) + '\n');

  logger.info(`Server started on port ${config.port} [${config.nodeEnv}]`);
  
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
