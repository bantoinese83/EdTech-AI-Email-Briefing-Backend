import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    // Set dummy env vars for tests to prevent Zod validation from crashing the process
    env: {
      NODE_ENV: 'test',
      PORT: '3000',
      SUPABASE_URL: 'https://test.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'test-key',
      ANTHROPIC_API_KEY: 'test-anthropic-key',
      RESEND_API_KEY: 're_test_key',
      RESEND_FROM_EMAIL: 'test@example.com'
    }
  }
});
