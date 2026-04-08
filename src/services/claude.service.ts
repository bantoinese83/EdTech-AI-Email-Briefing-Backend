import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { config } from '../config/env.js';
import { Student, AIInterpretation } from '../types/index.js';
import logger from '../config/logger.js';
import { PROMPTS } from '../config/prompts.js';
import { SYSTEM_CONFIG } from '../config/constants.js';

const anthropic = new Anthropic({
  apiKey: config.anthropic.apiKey,
});

export class ClaudeService {
  static async generateDailyBriefing(advisorName: string, students: Student[]): Promise<string> {
    const studentContext = students.map((student, index) => 
      `Student #${index + 1}: ${student.full_name}\nPriority: ${student.priority}\nBackground: ${student.student_briefings?.[0]?.detailed_case_briefing || 'No details available.'}`
    ).join('\n\n');

    const prompt = PROMPTS.DAILY_BRIEFING(advisorName, studentContext);

    try {
      const response = await anthropic.messages.create({
        model: SYSTEM_CONFIG.CLAUDE_MODEL,
        max_tokens: SYSTEM_CONFIG.CLAUDE_MAX_TOKENS_BRIEFING,
        messages: [{ role: "user", content: prompt }],
      });

      const content = response.content[0];
      if (content.type === 'text') {
        return content.text;
      }
      return 'Briefing content unavailable.';
    } catch (error) {
      logger.error('Claude daily briefing generation failed', { error });
      throw error;
    }
  }

  static async interpretAdvisorResponse(text: string): Promise<AIInterpretation> {
    const prompt = PROMPTS.INTERPRET_RESPONSE(text);

    try {
      const response = await anthropic.messages.create({
        model: SYSTEM_CONFIG.CLAUDE_MODEL,
        max_tokens: SYSTEM_CONFIG.CLAUDE_MAX_TOKENS_INTERPRET,
        messages: [{ role: "user", content: prompt }],
      });

      const content = response.content[0];
      if (content.type === 'text') {
        const parsed = JSON.parse(content.text);
        
        const interpretationSchema = z.object({
          intent: z.enum(['GET_DETAILS', 'LOG_CALL', 'MARK_RESOLVED', 'REQUEST_REFERRALS', 'OTHER']),
          student: z.string().nullable().optional()
        });

        const result = interpretationSchema.parse(parsed);
        return {
          intent: result.intent,
          student: result.student ?? undefined
        };
      }
      throw new Error('Unexpected content type from Claude');
    } catch (error) {
      logger.error('Claude response interpretation failed', { text, error });
      return { intent: "OTHER" };
    }
  }
}
