import cron from 'node-cron';
import { BriefingService } from '../services/briefing.service.js';
import logger from '../config/logger.js';
import { SYSTEM_CONFIG } from '../config/constants.js';

/**
 * Initializes the daily briefing cron job.
 * 
 * Schedule: 7:45 AM Central Time
 * Chosen to ensure briefings are in the inbox just before the standard 8:00 AM start,
 * while allowing a window for late-night data syncs to complete.
 */
export function initBriefingCron(): void {
  const schedule = SYSTEM_CONFIG.BRIEFING_CRON_SCHEDULE;
  const timezone = SYSTEM_CONFIG.TIMEZONE;

  cron.schedule(schedule, async () => {
    await BriefingService.runDailyBriefingSweep();
  }, {
    timezone
  });

  logger.info(`Scheduled job: Daily Briefings at ${schedule} [${timezone}]`);
}
