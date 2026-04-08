import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WebhookService } from '../src/services/webhook.service.js';
import { SupabaseService } from '../src/services/supabase.service.js';
import { EmailService } from '../src/services/email.service.js';

// Mock Dependencies
vi.mock('../src/services/supabase.service.js');
vi.mock('../src/services/email.service.js');
vi.mock('../src/services/claude.service.js');
vi.mock('../src/config/logger.js');

describe('WebhookService', () => {
  const mockAdvisor = { id: 'adv-123', email: 'advisor@test.com', full_name: 'Test Advisor' };
  const mockStudents = [
    { id: 'std-1', full_name: 'Student One', priority: 3, status: 'active' },
    { id: 'std-2', full_name: 'Student Two', priority: 2, status: 'active' }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should route numeric command "1" to handleNumericCommand', async () => {
    vi.mocked(SupabaseService.getAdvisorByEmail).mockResolvedValue(mockAdvisor as any);
    vi.mocked(SupabaseService.getAdvisorBriefingData).mockResolvedValue(mockStudents as any);

    await WebhookService.handleInbound({
      from: 'advisor@test.com',
      to: 'assistant@test.com',
      subject: 'Re: Briefing',
      text: '1'
    });

    // Check if interaction was logged
    expect(SupabaseService.logAdvisorAction).toHaveBeenCalledWith(
      mockAdvisor.id,
      mockStudents[0].id,
      'detail_view',
      expect.stringContaining('Student One')
    );

    // Check if email was sent
    expect(EmailService.sendSimpleResponse).toHaveBeenCalledWith(
      mockAdvisor.email,
      expect.stringContaining('Student One'),
      expect.any(String)
    );
  });

  it('should handle "REF" command correctly', async () => {
    vi.mocked(SupabaseService.getAdvisorByEmail).mockResolvedValue(mockAdvisor as any);
    vi.mocked(SupabaseService.getAdvisorBriefingData).mockResolvedValue(mockStudents as any);

    await WebhookService.handleInbound({
      from: 'advisor@test.com',
      to: 'assistant@test.com',
      subject: 'Re: Briefing',
      text: 'REF'
    });

    expect(EmailService.sendSimpleResponse).toHaveBeenCalledWith(
      mockAdvisor.email,
      'Resources',
      expect.stringContaining('Student Health Center')
    );
  });

  it('should decline unauthorized emails', async () => {
    vi.mocked(SupabaseService.getAdvisorByEmail).mockResolvedValue(null);

    await WebhookService.handleInbound({
      from: 'hacker@test.com',
      to: 'assistant@test.com',
      subject: 'Hack',
      text: '1'
    });

    expect(SupabaseService.getAdvisorBriefingData).not.toHaveBeenCalled();
    expect(EmailService.sendSimpleResponse).not.toHaveBeenCalled();
  });
});
