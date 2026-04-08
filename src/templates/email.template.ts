import { Student } from '../types/index.js';

/**
 * Generates an Outlook-compatible HTML email for the advisor briefing.
 */
export function generateEmailHtml(advisorName: string, briefingContent: string, students: Student[]): string {
  const studentListHtml = students.map((s, i) => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #eeeeee;">
        <strong>#${i + 1} ${s.full_name}</strong><br/>
        <span style="font-size: 12px; color: #666666;">Priority: ${s.priority}</span>
      </td>
    </tr>
  `).join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Advisor Briefing</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333333; margin: 0; padding: 0;">
  <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #dddddd;">
    <h1 style="color: #2c3e50; font-size: 24px; border-bottom: 2px solid #3498db; padding-bottom: 10px;">
      Morning Briefing for ${advisorName}
    </h1>
    
    <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
      <p style="margin: 0; white-space: pre-wrap;">${briefingContent}</p>
    </div>

    <h2 style="font-size: 18px; color: #2c3e50;">Active Student Sync</h2>
    <table style="width: 100%; border-collapse: collapse;">
      ${studentListHtml}
    </table>

    <div style="margin-top: 30px; font-size: 13px; color: #7f8c8d; border-top: 1px solid #eeeeee; padding-top: 15px;">
      <strong>Quick Reply Options:</strong>
      <ul style="padding-left: 20px;">
        <li>Reply <strong>1</strong>, <strong>2</strong>, or <strong>3</strong> for full student details.</li>
        <li>Reply <strong>CALL</strong> to log a call attempt for student #1.</li>
        <li>Reply <strong>REF</strong> for campus referral resources.</li>
        <li>Reply <strong>DONE</strong> to mark student #1 as resolved.</li>
      </ul>
      <p><em>AI-powered Assistant System &copy; 2026</em></p>
    </div>
  </div>
</body>
</html>
  `;
}
