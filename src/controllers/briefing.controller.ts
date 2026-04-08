import { Request, Response } from 'express';
import { SupabaseService } from '../services/supabase.service.js';
import { BriefingService } from '../services/briefing.service.js';
import logger from '../config/logger.js';

export class BriefingController {
  static async triggerTestBriefing(req: Request, res: Response): Promise<void> {
    const requestId = req.headers['x-request-id'];
    
    try {
      const isPreview = req.query.preview === 'true';
      const advisors = await SupabaseService.getAllAdvisors();
      if (!advisors.length) {
        res.status(404).json({ error: 'No advisors found' });
        return;
      }

      const advisor = advisors[0];
      const result = await BriefingService.processAdvisorBriefing(advisor, { preview: isPreview });
      
      if (isPreview && typeof result === 'string') {
        res.setHeader('Content-Type', 'text/html');
        res.send(result);
        return;
      }

      if (result === true) {
        logger.info('Manual test briefing triggered', { requestId, email: advisor.email });
        res.json({ message: 'Briefing sent', recipient: advisor.email });
        return;
      }

      res.json({ message: 'No active students to brief' });
    } catch (error: any) {
      logger.error('Briefing controller failed', { requestId, error: error.message });
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
