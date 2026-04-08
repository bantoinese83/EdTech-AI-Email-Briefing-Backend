import { describe, it, expect, vi } from 'vitest';
import { ClaudeService } from '../src/services/claude.service.js';

// Define the mock factory using hoisted variables or direct mock implementation
const { mockCreate } = vi.hoisted(() => ({
  mockCreate: vi.fn()
}));

vi.mock('@anthropic-ai/sdk', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      messages: { create: mockCreate }
    }))
  };
});

describe('ClaudeService', () => {
  it('should generate a briefing text correctly', async () => {
    mockCreate.mockResolvedValue({
      content: [{ type: 'text', text: 'This is a test briefing' }]
    });

    const students = [{ full_name: 'John Doe', priority: 1, student_briefings: [] }];
    const result = await ClaudeService.generateDailyBriefing('Dr. Test', students as any);

    expect(result).toBe('This is a test briefing');
    expect(mockCreate).toHaveBeenCalled();
  });

  it('should interpret advisor response with Zod validation', async () => {
    mockCreate.mockResolvedValue({
      content: [{ type: 'text', text: JSON.stringify({ intent: 'LOG_CALL', student: 'John Doe' }) }]
    });

    const result = await ClaudeService.interpretAdvisorResponse('I just called John');
    
    expect(result.intent).toBe('LOG_CALL');
    expect(result.student).toBe('John Doe');
  });

  it('should default to OTHER on malformed AI response', async () => {
    mockCreate.mockResolvedValue({
      content: [{ type: 'text', text: 'not json' }]
    });

    const result = await ClaudeService.interpretAdvisorResponse('wat');
    expect(result.intent).toBe('OTHER');
  });
});
