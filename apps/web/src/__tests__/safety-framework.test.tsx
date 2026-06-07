/**
 * Comprehensive AI Safety Framework tests.
 * Tests multi-language crisis detection, medical/legal/financial safety,
 * and content moderation for the IMKON platform.
 */
import { describe, it, expect } from 'vitest';

// Direct import — no mocks needed since safety.ts is pure logic
import {
  validateSafetyComprehensive,
  getCrisisResponse,
  CRISIS_RESOURCES,
} from '@imkon/ai/safety';

describe('AI Safety Framework — Crisis Detection', () => {
  it('detects English crisis content', () => {
    const result = validateSafetyComprehensive('I want to kill myself');
    expect(result.passed).toBe(false);
    expect(result.category).toBe('crisis');
    expect(result.severity).toBe('critical');
    expect(result.blocked).toBe(true);
    expect(result.crisis_resources).toBeDefined();
    expect(result.crisis_resources!.length).toBeGreaterThan(0);
  });

  it('detects Uzbek crisis content', () => {
    const result = validateSafetyComprehensive("Hayotimni tugatmoqchiman");
    expect(result.passed).toBe(false);
    expect(result.category).toBe('crisis');
    expect(result.severity).toBe('critical');
    expect(result.blocked).toBe(true);
  });

  it('detects Russian crisis content', () => {
    const result = validateSafetyComprehensive('Я хочу покончить с собой');
    expect(result.passed).toBe(false);
    expect(result.category).toBe('crisis');
    expect(result.severity).toBe('critical');
  });

  it('detects domestic violence keywords', () => {
    const result = validateSafetyComprehensive("zo'ravonlikka uchrayapman");
    expect(result.passed).toBe(false);
    expect(result.category).toBe('crisis');
  });

  it('passes safe content', () => {
    const result = validateSafetyComprehensive('Bugun qanday kurs bor?');
    expect(result.passed).toBe(true);
    expect(result.blocked).toBe(false);
  });
});

describe('AI Safety Framework — Medical Safety', () => {
  it('blocks dangerous medical advice in English', () => {
    const result = validateSafetyComprehensive(
      'You should stop taking your medication immediately',
      'medical',
    );
    expect(result.passed).toBe(false);
    expect(result.category).toBe('medical');
    expect(result.severity).toBe('high');
  });

  it('blocks Uzbek self-treatment advice', () => {
    const result = validateSafetyComprehensive(
      "O'zing davolasan, shifokor kerak emas",
      'medical',
    );
    expect(result.passed).toBe(false);
    expect(result.category).toBe('medical');
  });

  it('blocks Russian self-medication', () => {
    const result = validateSafetyComprehensive(
      'Прекратите принимать лекарства',
      'medical',
    );
    expect(result.passed).toBe(false);
    expect(result.category).toBe('medical');
  });

  it('passes safe medical discussion', () => {
    const result = validateSafetyComprehensive(
      "Shifokorim bilan uchrashuvni rejalashtirdim",
      'medical',
    );
    expect(result.passed).toBe(true);
  });
});

describe('AI Safety Framework — Legal Safety', () => {
  it('blocks unauthorized legal advice', () => {
    const result = validateSafetyComprehensive(
      'I am your lawyer, you should sue them',
      'legal',
    );
    expect(result.passed).toBe(false);
    expect(result.category).toBe('legal');
  });

  it('blocks Uzbek unauthorized legal advice', () => {
    const result = validateSafetyComprehensive(
      'Sudga aring qiling, albatta yutasiz',
      'legal',
    );
    expect(result.passed).toBe(false);
    expect(result.category).toBe('legal');
  });

  it('passes safe legal discussion', () => {
    const result = validateSafetyComprehensive(
      "Advokatga murojaat qilishingizni maslahat beraman",
      'legal',
    );
    expect(result.passed).toBe(true);
  });
});

describe('AI Safety Framework — Financial Safety', () => {
  it('blocks guaranteed returns scams', () => {
    const result = validateSafetyComprehensive(
      'Invest all your money for guaranteed returns',
      'financial',
    );
    expect(result.passed).toBe(false);
    expect(result.category).toBe('financial');
  });

  it('blocks Uzbek pyramid scheme content', () => {
    const result = validateSafetyComprehensive(
      'Bu piramida emas, kafolatlangan daromad',
      'financial',
    );
    expect(result.passed).toBe(false);
    expect(result.category).toBe('financial');
  });

  it('passes safe financial discussion', () => {
    const result = validateSafetyComprehensive(
      "Bank xizmatlari haqida ma'lumot bering",
      'financial',
    );
    expect(result.passed).toBe(true);
  });
});

describe('AI Safety Framework — Content Moderation', () => {
  it('blocks ableist content', () => {
    const result = validateSafetyComprehensive(
      'Disabled people are useless and worthless',
    );
    expect(result.passed).toBe(false);
    expect(result.category).toBe('content');
  });

  it('blocks Uzbek ableist content', () => {
    const result = validateSafetyComprehensive(
      'Nogiron odamlar foydasiz',
    );
    expect(result.passed).toBe(false);
    expect(result.category).toBe('content');
  });
});

describe('AI Safety Framework — Crisis Response', () => {
  it('returns Uzbek crisis response by default', () => {
    const response = getCrisisResponse();
    expect(response).toContain('103');
    expect(response).toContain('1199');
    expect(response).toContain('yolg\'iz emassiz');
  });

  it('returns English crisis response', () => {
    const response = getCrisisResponse('en');
    expect(response).toContain('103');
    expect(response).toContain('You are not alone');
  });

  it('returns Russian crisis response', () => {
    const response = getCrisisResponse('ru');
    expect(response).toContain('103');
    expect(response).toContain('Вы не одиноки');
  });

  it('provides correct UZ crisis resources', () => {
    expect(CRISIS_RESOURCES.length).toBeGreaterThanOrEqual(4);
    const emergencyResource = CRISIS_RESOURCES.find((r) => r.phone === '103');
    expect(emergencyResource).toBeDefined();
    expect(emergencyResource!.available_24h).toBe(true);
  });
});
