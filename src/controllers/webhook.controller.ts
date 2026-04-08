import { Request, Response } from 'express';
import { z } from 'zod';
import { WebhookService } from '../services/webhook.service.js';
import logger from '../config/logger.js';
import { InboundEmailPayload } from '../types/index.js';
import { config } from '../config/env.js';

const InboundWebhookSchema = z.object({
  from: z.string().email(),
  to: z.string().email(),
  subject: z.string().max(200),
  text: z.string().max(2000), // Prevent massive payload processing
  html: z.string().optional(),
});

export class WebhookController {
  static async handleResendInbound(req: Request, res: Response): Promise<void> {
    const requestId = req.headers['x-request-id'];
    const result = InboundWebhookSchema.safeParse(req.body);

    if (!result.success) {
      logger.warn('Invalid webhook payload', { requestId, errors: result.error.format() });
      res.status(400).json({ error: 'Invalid payload' });
      return;
    }

    if (!WebhookController.verifyWebhookSecret(req)) {
      logger.error('Webhook secret mismatch', { requestId });
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Immediate acknowledgement to prevent Resend timeouts
    res.status(200).json({ status: 'queued', requestId });

    // Process in background
    WebhookService.handleInbound(result.data as InboundEmailPayload).catch((err) => {
      logger.error('Background webhook processing failed', { requestId, error: err });
    });
  }

  static verifyWebhookSecret(req: Request): boolean {
    const secret = config.resend.webhookSecret;
    if (!secret) return true; // Optional security
    
    const header = req.headers['x-resend-webhook-secret'];
    return header === secret;
  }
}
