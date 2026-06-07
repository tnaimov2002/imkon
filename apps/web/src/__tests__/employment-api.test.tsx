import { describe, it, expect, vi } from 'vitest';

// Mock Supabase before importing the API
vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      ilike: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
      then: vi.fn(cb => cb({ data: [], error: null })),
    })),
    functions: {
      invoke: vi.fn().mockResolvedValue({ data: null, error: { message: 'Not deployed' } }),
    },
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
    },
  },
}));

describe('Employment API — Utility Functions', () => {
  it('formats salary range correctly', async () => {
    const { formatSalary } = await import('../features/employment/employmentApi');

    expect(formatSalary(5000000, 10000000)).toContain('5');
    expect(formatSalary(5000000, 10000000)).toContain('10');
    expect(formatSalary(null, null)).toBeTruthy(); // Should return "Kelishiladi" or similar
  });

  it('has work arrangement labels', async () => {
    const { WORK_LABELS } = await import('../features/employment/employmentApi');

    expect(WORK_LABELS).toBeDefined();
    expect(WORK_LABELS['remote']).toBeDefined();
    expect(WORK_LABELS['hybrid']).toBeDefined();
    expect(WORK_LABELS['onsite']).toBeDefined();
  });

  it('has employment type labels', async () => {
    const { EMPLOYMENT_TYPE_LABELS } = await import('../features/employment/employmentApi');

    expect(EMPLOYMENT_TYPE_LABELS).toBeDefined();
    expect(EMPLOYMENT_TYPE_LABELS['full_time']).toBeDefined();
    expect(EMPLOYMENT_TYPE_LABELS['part_time']).toBeDefined();
  });

  it('has disability type labels', async () => {
    const { DISABILITY_LABELS } = await import('../features/employment/employmentApi');

    expect(DISABILITY_LABELS).toBeDefined();
    expect(Object.keys(DISABILITY_LABELS).length).toBeGreaterThan(0);
  });

  it('callSkillsDiscoveryChat returns fallback when Edge Function is unavailable', async () => {
    const { callSkillsDiscoveryChat } = await import('../features/employment/employmentApi');

    const result = await callSkillsDiscoveryChat([
      { role: 'user', content: 'Dasturchi ishlayman' },
    ]);

    expect(result).toBeDefined();
    expect(result.content).toBeTruthy();
    expect(typeof result.content).toBe('string');
    expect(result.content.length).toBeGreaterThan(10);
  });

  it('discovery chat fallback progresses through questions', async () => {
    const { callSkillsDiscoveryChat } = await import('../features/employment/employmentApi');

    // First message
    const r1 = await callSkillsDiscoveryChat([
      { role: 'user', content: 'Web dasturchi' },
    ]);

    // Second message (longer history)
    const r2 = await callSkillsDiscoveryChat([
      { role: 'user', content: 'Web dasturchi' },
      { role: 'assistant', content: r1.content },
      { role: 'user', content: '3 yil tajriba' },
    ]);

    expect(r2.content).toBeTruthy();
    // Different question at different stages
    expect(r2.content).not.toBe(r1.content);
  });
});
