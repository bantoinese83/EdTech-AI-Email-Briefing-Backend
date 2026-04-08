/**
 * Centralized application constants to eliminate magic numbers.
 */

export const SYSTEM_CONFIG = {
  // Scheduling
  BRIEFING_CRON_SCHEDULE: '45 7 * * *',
  TIMEZONE: 'America/Chicago',

  // Limits
  MAX_STUDENTS_PER_BRIEFING: 3,
  BRIEFING_AI_MAX_WORDS: 300,
  
  // AI Model Config
  CLAUDE_MODEL: 'claude-3-sonnet-20240229',
  CLAUDE_MAX_TOKENS_BRIEFING: 1000,
  CLAUDE_MAX_TOKENS_INTERPRET: 200,

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: 100,

  // Interaction Types
  INTERACTION_TYPES: {
    DETAIL_VIEW: 'detail_view',
    CALL_LOG: 'call',
    RESOLUTION: 'resolution'
  }
} as const;
