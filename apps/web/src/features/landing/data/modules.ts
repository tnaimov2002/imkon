import {
  GraduationCap,
  Building2,
  HeartPulse,
  Users,
  Accessibility,
  type LucideIcon,
} from 'lucide-react';

export interface ModuleConfig {
  id: string;
  number: string;
  icon: LucideIcon;
  i18nKey: string;
  slug: string;
  accentColor: string;
  accentBg: string;
  accentBgSubtle: string;
}

export const MODULES: ModuleConfig[] = [
  {
    id: 'education',
    number: '01',
    icon: GraduationCap,
    i18nKey: 'module_education',
    slug: 'education',
    accentColor: '#1e40af',
    accentBg: '#4f46e5',
    accentBgSubtle: '#eef2ff',
  },
  {
    id: 'employment',
    number: '02',
    icon: Building2,
    i18nKey: 'module_employment',
    slug: 'employment',
    accentColor: '#047857',
    accentBg: '#059669',
    accentBgSubtle: '#ecfdf5',
  },
  {
    id: 'health',
    number: '03',
    icon: HeartPulse,
    i18nKey: 'module_health',
    slug: 'health',
    accentColor: '#be123c',
    accentBg: '#e11d48',
    accentBgSubtle: '#fff1f2',
  },
  {
    id: 'social',
    number: '04',
    icon: Users,
    i18nKey: 'module_social',
    slug: 'social',
    accentColor: '#b45309',
    accentBg: '#d97706',
    accentBgSubtle: '#fffbeb',
  },
  {
    id: 'accessibility',
    number: '05',
    icon: Accessibility,
    i18nKey: 'module_accessibility',
    slug: 'accessibility',
    accentColor: '#6d28d9',
    accentBg: '#7c3aed',
    accentBgSubtle: '#f5f3ff',
  },
];
