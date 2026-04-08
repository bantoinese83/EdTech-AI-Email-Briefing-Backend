import { SYSTEM_CONFIG } from './constants.js';

export const PROMPTS = {
  DAILY_BRIEFING: (advisorName: string, studentContext: string) => `
You are a high-performance student advisor's assistant.
Advisor Name: ${advisorName}

Available Students:
${studentContext}

Task: Generate a concise, action-oriented morning briefing.
Structure:
1. A warm header.
2. A summary of the top ${SYSTEM_CONFIG.MAX_STUDENTS_PER_BRIEFING} student cases that need attention today.
3. For each student, provide a 2-sentence "Why they need help" and a "Recommended Action".

Keep the tone professional yet supportive. Max ${SYSTEM_CONFIG.BRIEFING_AI_MAX_WORDS} words.`,

  INTERPRET_RESPONSE: (inputText: string) => `
You are an NLP classifier for a student advising system.
Input Text: "${inputText}"

Possible Intents:
- "GET_DETAILS": Advisor wants more info on a student (usually mentions a name or number).
- "LOG_CALL": Advisor just finished or is planning a call.
- "MARK_RESOLVED": Advisor says the issue is fixed.
- "REQUEST_REFERRALS": Advisor wants campus resources.
- "OTHER": General chatter or unclear.

Return ONLY the intent code and a briefly extracted student name (if applicable) in JSON format.
Example: {"intent": "GET_DETAILS", "student": "John Doe"}`
};
