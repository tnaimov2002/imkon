/**
 * Presentation helpers for Speakers Bureau enum-ish values.
 * These map DB values → i18n keys; the components resolve them with t().
 */
import type { TFunction } from 'i18next';

export function feePolicyLabel(t: TFunction, policy: string): string {
  switch (policy) {
    case 'free':
      return t('fee.free');
    case 'honorarium':
      return t('fee.honorarium');
    case 'paid':
      return t('fee.paid');
    default:
      return policy;
  }
}

export function formatLabel(t: TFunction, format: string): string {
  switch (format) {
    case 'online':
      return t('format.online');
    case 'in_person':
      return t('format.in_person');
    case 'hybrid':
      return t('format.hybrid');
    default:
      return format;
  }
}

export function bookingStatusLabel(t: TFunction, status: string): string {
  switch (status) {
    case 'pending':
      return t('bookingStatus.pending');
    case 'accepted':
      return t('bookingStatus.accepted');
    case 'declined':
      return t('bookingStatus.declined');
    case 'completed':
      return t('bookingStatus.completed');
    case 'cancelled':
      return t('bookingStatus.cancelled');
    default:
      return status;
  }
}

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

/** A small colour token per booking status for honest visual cues. */
export function bookingStatusColor(status: string): string {
  switch (status) {
    case 'accepted':
    case 'completed':
      return '#15803d';
    case 'declined':
    case 'cancelled':
      return '#b91c1c';
    default:
      return '#b45309'; // pending
  }
}
