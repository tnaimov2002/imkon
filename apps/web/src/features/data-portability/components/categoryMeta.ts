/**
 * Shared category metadata for the data-portability surface. Icons are decorative
 * (rendered aria-hidden); the accessible meaning always comes from the i18n label.
 */
import type { LucideIcon } from 'lucide-react';
import {
  User, FileText, Award, Smile, ClipboardCheck, Activity,
  LifeBuoy, Bell, Archive,
} from 'lucide-react';
import type { DataCategoryKey } from '../lib/dataPortabilityApi';

export const CATEGORY_ICONS: Record<DataCategoryKey, LucideIcon> = {
  identity: User,
  forms: FileText,
  certificates: Award,
  mood: Smile,
  assessments: ClipboardCheck,
  vitals: Activity,
  emergency: LifeBuoy,
  notifications: Bell,
  exports: Archive,
};
