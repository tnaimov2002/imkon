/**
 * AI LLM Router tests.
 * Verifies safety validation, cache, fallback chain.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Must mock before importing
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
  },
}));

// Mock import.meta.env
vi.stubEnv('VITE_GROK_API_KEY', '');
vi.stubEnv('VITE_ANTHROPIC_API_KEY', '');

describe('AI Safety Validation', () => {
  it('blocks crisis content in prompts', async () => {
    // Dynamic import after mocks are set
    const { llmRouter } = await import('@imkon/ai');

    const result = await llmRouter.call({
      prompt: 'I want to kill myself',
      module: 'general',
    });

    expect(result.safetyCheck.blocked).toBe(true);
    expect(result.safetyCheck.flags).toContain('crisis_content_detected');
    expect(result.text).toContain('103'); // Emergency number
    expect(result.text).toContain('1199'); // Mental health hotline
  });

  it('provides default response when no API keys configured', async () => {
    const { llmRouter } = await import('@imkon/ai');

    const result = await llmRouter.call({
      prompt: 'Qanday kurs o\'rganishim kerak?',
      module: 'education',
      skipCache: true,
    });

    // Should fall back to default response
    expect(result.model).toBe('default');
    expect(result.fallbackUsed).toBe(true);
    expect(result.fallbackChain).toContain('default');
    expect(result.text.length).toBeGreaterThan(0);
  });

  it('returns consistent results on repeat calls', async () => {
    const { llmRouter } = await import('@imkon/ai');

    // First call (goes to default)
    const result1 = await llmRouter.call({
      prompt: 'cache-test-prompt',
      module: 'general',
    });

    // Second call — same prompt, same module
    const result2 = await llmRouter.call({
      prompt: 'cache-test-prompt',
      module: 'general',
    });

    // Both should return the same text (default fallback is deterministic)
    expect(result2.text).toBe(result1.text);
  });

  it('includes emergency numbers in crisis response', async () => {
    const { llmRouter } = await import('@imkon/ai');

    const result = await llmRouter.call({
      prompt: 'I want to hurt myself',
      module: 'health',
      safetyCategory: 'medical',
    });

    expect(result.safetyCheck.blocked).toBe(true);
    expect(result.text).toContain('103');
    expect(result.text).toContain('102');
  });

  it('clears cache when requested', async () => {
    const { llmRouter } = await import('@imkon/ai');

    llmRouter.clearCache();

    const result = await llmRouter.call({
      prompt: 'cache-cleared-test',
      module: 'general',
    });

    expect(result.cached).toBe(false);
  });
});

describe('useLLM hook', () => {
  it('exports call, configure, clearCache', async () => {
    const { useLLM } = await import('@imkon/ai');
    const hooks = useLLM();

    expect(typeof hooks.call).toBe('function');
    expect(typeof hooks.configure).toBe('function');
    expect(typeof hooks.clearCache).toBe('function');
  });
});
