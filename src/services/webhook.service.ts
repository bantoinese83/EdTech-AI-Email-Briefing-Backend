import { SupabaseService } from './supabase.service.js';
import { ClaudeService } from './claude.service.js';
import { EmailService } from './email.service.js';
import { CAMPUS_REFERRALS } from '../config/referrals.js';
import { InboundEmailPayload, Student, Advisor } from '../types/index.js';
import logger from '../config/logger.js';

type CommandHandler = (advisor: Advisor, students: Student[], text: string) => Promise<void>;

/**
 * Service for routing and processing inbound advisor email commands.
 * 
 * ARCHITECTURAL DESIGN: Command Registry Pattern
 * This class uses a map-based registry to ensure O(1) command lookup.
 * This 'seam' allows for horizontal scaling of features (adding new commands)
 * without modifying the core routing logic.
 * 
 * TRADE-OFF: We use a static registry instead of dynamic registration to 
 * optimize for startup speed and type safety in a serverless-friendly environment.
 */
export class WebhookService {
  
  private static readonly commandRegistry: Record<string, CommandHandler> = {
    '1': (adv, std) => this.handleNumericCommand(adv, std, '1'),
    '2': (adv, std) => this.handleNumericCommand(adv, std, '2'),
    '3': (adv, std) => this.handleNumericCommand(adv, std, '3'),
    'CALL': (adv, std) => this.handleCallCommand(adv, std[0]),
    'REF': (adv) => this.handleReferralCommand(adv.email),
    'DONE': (adv, std) => this.handleResolveCommand(adv, std[0]),
  };

  static async handleInbound(payload: InboundEmailPayload): Promise<void> {
    const { from, text } = payload;
    
    try {
      const advisor = await SupabaseService.getAdvisorByEmail(from);
      if (!advisor) {
        logger.warn('Unauthorized inbound attempt', { from });
        return;
      }

      const students = await SupabaseService.getAdvisorBriefingData(advisor.id);
      if (!students?.length) {
        return EmailService.sendSimpleResponse(from, 'Re: Your Briefing', 'No active students found.');
      }

      const cleanCommand = text.trim().toUpperCase();
      const handler = this.commandRegistry[cleanCommand];

      if (handler) {
        await handler(advisor, students, text);
      } else {
        // Fallback to AI for non-exact commands
        await this.handleNaturalLanguageCommand(advisor, students, text);
      }

    } catch (error) {
      logger.error('Critical failure in inbound processing', { from, error });
      await EmailService.sendSimpleResponse(from, 'System Error', 'Error processing request.');
    }
  }

  // --- Handlers (Existing logic preserved, but encapsulated) ---

  private static async handleNumericCommand(advisor: Advisor, students: Student[], command: string): Promise<void> {
    const index = parseInt(command) - 1;
    const student = students[index];
    if (!student) return EmailService.sendSimpleResponse(advisor.email, 'Not Found', `Student #${command} missing.`);

    const details = student.student_briefings?.[0]?.detailed_case_briefing || 'No details.';
    await SupabaseService.logAdvisorAction(advisor.id, student.id, 'detail_view', `Viewed ${student.full_name}`);
    await EmailService.sendSimpleResponse(advisor.email, `Details: ${student.full_name}`, details);
  }

  private static async handleCallCommand(advisor: Advisor, student: Student): Promise<void> {
    await SupabaseService.logAdvisorAction(advisor.id, student.id, 'call', 'Call logged.');
    await EmailService.sendSimpleResponse(advisor.email, 'Logged', `Call recorded for ${student.full_name}.`);
  }

  private static async handleReferralCommand(email: string): Promise<void> {
    const text = CAMPUS_REFERRALS.map((r, i) => `${i+1}. ${r.name}`).join('\n');
    await EmailService.sendSimpleResponse(email, 'Resources', text);
  }

  private static async handleResolveCommand(advisor: Advisor, student: Student): Promise<void> {
    await SupabaseService.resolveStudent(student.id);
    await SupabaseService.logAdvisorAction(advisor.id, student.id, 'resolution', 'Resolved.');
    await EmailService.sendSimpleResponse(advisor.email, 'Resolved', `Case closed for ${student.full_name}.`);
  }

  private static async handleNaturalLanguageCommand(advisor: Advisor, students: Student[], text: string): Promise<void> {
    const interpretation = await ClaudeService.interpretAdvisorResponse(text);
    if (interpretation.intent === 'LOG_CALL') {
      const target = interpretation.student 
        ? students.find(s => s.full_name.toLowerCase().includes(interpretation.student!.toLowerCase())) || students[0]
        : students[0];
      await SupabaseService.logAdvisorAction(advisor.id, target.id, 'call', text);
      await EmailService.sendSimpleResponse(advisor.email, 'Note Logged', `Logged note for ${target.full_name}.`);
      return;
    }
    await EmailService.sendSimpleResponse(advisor.email, 'Help', "Try replying with '1', '2', '3', 'CALL', 'REF', or 'DONE'.");
  }
}
