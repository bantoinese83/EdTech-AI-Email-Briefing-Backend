import { SupabaseService } from './supabase.service.js';
import { ClaudeService } from './claude.service.js';
import { EmailService } from './email.service.js';
import logger from '../config/logger.js';
import { Advisor } from '../types/index.js';

/**
 * Service dedicated to the orchestration of the advisor briefing lifecycle.
 * Single Responsibility: Coordinating cross-service data flow for briefings.
 */
export class BriefingService {
  /**
   * Generates and sends a briefing for a single advisor.
   */
  static async processAdvisorBriefing(advisor: Advisor, options: { preview?: boolean } = {}): Promise<string | boolean> {
    try {
      const students = await SupabaseService.getAdvisorBriefingData(advisor.id);
      
      if (!students || students.length === 0) {
        logger.debug('No active students for advisor', { email: advisor.email });
        return false;
      }

      const briefingText = await ClaudeService.generateDailyBriefing(advisor.full_name, students);
      
      if (options.preview) {
        return EmailService.getPreviewHtml(advisor.full_name, students, briefingText);
      }

      await EmailService.sendBriefing(advisor.email, advisor.full_name, students, briefingText);
      
      return true;
    } catch (error) {
      logger.error('Failed to process individual advisor briefing', { email: advisor.email, error });
      return false;
    }
  }

  /**
   * Orchestrates the daily briefing run for all active advisors.
   */
  static async runDailyBriefingSweep(): Promise<{ successful: number; failed: number }> {
    logger.info('Starting global advisor briefing sweep');
    
    const advisors = await SupabaseService.getAllAdvisors();
    let successful = 0;
    
    for (const advisor of advisors) {
      const isSent = await this.processAdvisorBriefing(advisor);
      if (isSent) successful++;
    }

    const failed = advisors.length - successful;
    logger.info('Completed global briefing sweep', { successful, failed });
    
    return { successful, failed };
  }
}
