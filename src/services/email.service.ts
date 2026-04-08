import { config } from '../config/env.js';
import { Student } from '../types/index.js';
import logger from '../config/logger.js';
import { generateEmailHtml } from '../templates/email.template.js';
import { resend } from '../config/resend.js';

export class EmailService {
  static async sendBriefing(advisorEmail: string, advisorName: string, students: Student[], briefingText: string): Promise<void> {
    const html = generateEmailHtml(advisorName, briefingText, students);

    const { error } = await resend.emails.send({
      from: config.resend.fromEmail,
      to: advisorEmail,
      subject: `Morning Briefing: ${students.length} Student Action Items`,
      html,
    });

    if (error) {
      logger.error('Resend briefing email failed', { advisorEmail, error });
      throw error;
    }
  }

  static getPreviewHtml(advisorName: string, students: Student[], briefingText: string): string {
    return generateEmailHtml(advisorName, briefingText, students);
  }

  static async sendSimpleResponse(advisorEmail: string, subject: string, bodyText: string): Promise<void> {
    const { error } = await resend.emails.send({
      from: config.resend.fromEmail,
      to: advisorEmail,
      subject,
      text: bodyText,
    });

    if (error) {
      logger.error('Resend simple response failed', { advisorEmail, subject, error });
      throw error;
    }
  }
}
