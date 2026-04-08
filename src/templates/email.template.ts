import { Student } from '../types/index.js';

/**
 * Generates a premium, responsive HTML email for the daily advisor briefing.
 * 
 * DESIGN SPEC:
 * - Fluid layout for mobile responsiveness
 * - Priority-based color coding (Red for 5+, Orange for 3-4, Blue for 1-2)
 * - Clear numeric indexing for easy 'Reply 1' commands
 */
export function generateBriefingHtml(advisorName: string, students: Student[]): string {
  const studentRows = students.map((ss, idx) => {
    const priorityColor = ss.priority >= 5 ? '#ef4444' : ss.priority >= 3 ? '#f59e0b' : '#3b82f6';
    const number = idx + 1;
    
    return `
      <div style="margin-bottom: 24px; padding: 16px; border-left: 4px solid ${priorityColor}; background-color: #f8fafc; border-radius: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <h3 style="margin: 0; font-size: 18px; color: #1e293b;">${number}. ${ss.full_name}</h3>
          <span style="background-color: ${priorityColor}; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: bold;">P${ss.priority}</span>
        </div>
        <p style="margin: 12px 0 0 0; font-size: 14px; line-height: 1.6; color: #475569;">
          ${ss.student_briefings?.[0]?.detailed_case_briefing || 'No immediate action notes available.'}
        </p>
        <div style="margin-top: 12px; font-size: 12px; color: #94a3b8;">
          Reply <strong>${number}</strong> for full case history or <strong>CALL</strong> to log attempt.
        </div>
      </div>
    `;
  }).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.5; color: #334155; margin: 0; padding: 0; background-color: #f1f5f9; }
        .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
        .header { background-color: #1e293b; color: white; padding: 32px 24px; text-align: left; }
        .content { padding: 24px; }
        .footer { background-color: #f8fafc; padding: 24px; border-top: 1px solid #e2e8f0; font-size: 13px; color: #64748b; }
        .command-tag { background: #e2e8f0; padding: 2px 6px; border-radius: 4px; font-family: monospace; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0; font-size: 24px;">Daily Briefing</h1>
          <p style="margin: 4px 0 0 0; opacity: 0.8;">Good morning, ${advisorName}</p>
        </div>
        
        <div class="content">
          <p style="margin-top: 0; margin-bottom: 24px; font-size: 16px; font-weight: 500;">
            You have <strong>${students.length} students</strong> requiring immediate attention today.
          </p>
          
          ${studentRows}
        </div>
        
        <div class="footer">
          <h4 style="margin: 0 0 12px 0; color: #1e293b;">Quick Reply Guide</h4>
          <ul style="margin: 0; padding: 0; list-style: none;">
            <li style="margin-bottom: 8px;"><strong>1, 2, 3</strong> - View full student case history</li>
            <li style="margin-bottom: 8px;"><strong>CALL</strong> - Log a call attempt for student #1</li>
            <li style="margin-bottom: 8px;"><strong>REF</strong> - Get student resource list</li>
            <li style="margin-bottom: 8px;"><strong>DONE</strong> - Close current student case</li>
          </ul>
          <p style="margin-top: 20px; font-style: italic;">Powered by Advising Assistant AI</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
