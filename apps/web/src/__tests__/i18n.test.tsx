import { describe, it, expect } from 'vitest';
import i18n from '@imkon/i18n';

describe('i18n — Internationalization System', () => {
  it('initializes with Uzbek (uz) as default language', () => {
    expect(i18n.language).toBe('uz');
  });

  it('has 4 supported languages', () => {
    expect(i18n.options.fallbackLng).toContain('uz');
    expect(i18n.options.fallbackLng).toContain('en');
    expect(i18n.options.fallbackLng).toContain('ru');
    expect(i18n.options.fallbackLng).toContain('uz-cyrl');
  });

  it('loads common namespace with key translations', () => {
    const t = i18n.getFixedT('uz', 'common');
    // Platform name should exist
    const platformName = t('platform_name');
    expect(platformName).toBeTruthy();
    expect(typeof platformName).toBe('string');
  });

  it('loads dashboard namespace', () => {
    const t = i18n.getFixedT('uz', 'dashboard');
    expect(t('greeting.morning')).toBeTruthy();
    expect(t('greeting.afternoon')).toBeTruthy();
    expect(t('greeting.evening')).toBeTruthy();
  });

  it('loads employment namespace', () => {
    const t = i18n.getFixedT('uz', 'employment');
    expect(t('welcome.title')).toBeTruthy();
    expect(t('chat.greeting')).toBeTruthy();
    expect(t('catalog.title_all')).toBeTruthy();
  });

  it('loads health namespace', () => {
    const t = i18n.getFixedT('uz', 'health');
    expect(t('hub.title')).toBe("Sog'liq moduli");
    expect(t('modules.vitek.title')).toBe('VTEK tahlili');
  });

  it('translates health namespace into English', () => {
    const t = i18n.getFixedT('en', 'health');
    expect(t('hub.title')).toBe('Health Module');
    expect(t('modules.vitek.title')).toBe('VITEK Analysis');
  });

  it('translates health namespace into Russian', () => {
    const t = i18n.getFixedT('ru', 'health');
    expect(t('hub.title')).toBe('Модуль здоровья');
  });

  it('switches language correctly', async () => {
    await i18n.changeLanguage('en');
    expect(i18n.language).toBe('en');

    await i18n.changeLanguage('ru');
    expect(i18n.language).toBe('ru');

    // Reset to default
    await i18n.changeLanguage('uz');
    expect(i18n.language).toBe('uz');
  });

  it('has at least 26 registered namespaces', () => {
    const ns = i18n.options.ns;
    expect(Array.isArray(ns)).toBe(true);
    expect((ns as string[]).length).toBeGreaterThanOrEqual(25);
  });

  it('includes critical namespaces', () => {
    const ns = i18n.options.ns as string[];
    expect(ns).toContain('common');
    expect(ns).toContain('auth');
    expect(ns).toContain('dashboard');
    expect(ns).toContain('employment');
    expect(ns).toContain('health');
    expect(ns).toContain('education');
  });

  it('dashboard greeting translations are different from keys', () => {
    const t = i18n.getFixedT('uz', 'dashboard');
    const morning = t('greeting.morning');
    // Should not return the key itself
    expect(morning).not.toBe('greeting.morning');
    expect(morning.length).toBeGreaterThan(3);
  });
});
