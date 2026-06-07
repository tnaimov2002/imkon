/**
 * Presentation helpers for Oral History enum-ish values.
 * Maps DB values → i18n keys; components resolve them with t().
 */
import type { TFunction } from 'i18next';

export function languageLabel(t: TFunction, lang: string): string {
  switch (lang) {
    case 'uz':
      return t('lang.uz');
    case 'ru':
      return t('lang.ru');
    case 'en':
      return t('lang.en');
    case 'kaa':
      return t('lang.kaa');
    default:
      return lang;
  }
}

export function statusLabel(t: TFunction, status: string): string {
  switch (status) {
    case 'draft':
      return t('status.draft');
    case 'submitted':
      return t('status.submitted');
    case 'published':
      return t('status.published');
    case 'archived':
      return t('status.archived');
    default:
      return status;
  }
}

export function statusColor(status: string): string {
  switch (status) {
    case 'published':
      return '#15803d';
    case 'archived':
      return '#6b7280';
    case 'submitted':
      return '#b45309';
    default:
      return '#4b5563'; // draft
  }
}

/** Volunteer role keys offered at signup (map to skills[] stored in the row). */
export const VOLUNTEER_ROLE_KEYS = ['interviewer', 'tech', 'translator', 'transcriber'] as const;

export function volunteerRoleLabel(t: TFunction, key: string): string {
  return t(`volunteer.role.${key}`, { defaultValue: key });
}
