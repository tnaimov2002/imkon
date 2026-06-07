import { useCallback, useRef, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldAlert, FileText, Bell, Shield } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { HelpBeacon } from './HelpBeacon';
import { EmergencyContactsList } from './EmergencyContactsList';
import { AlertsSection } from './AlertsSection';
import { EmergencyPlanSection } from './EmergencyPlanSection';
import { EmergencyKitSection } from './EmergencyKitSection';
import { SheltersSection } from './SheltersSection';
import { VolunteersSection } from './VolunteersSection';
import { useReducedMotion } from './useReducedMotion';
import { useEmergencyPlan } from './useEmergencyPlan';

export function CrisisResponsePage() {
  const { t } = useTranslation('crisis');
  const reducedMotion = useReducedMotion();

  // Shared plan controller drives BOTH the plan card and the kit card.
  const planController = useEmergencyPlan();

  const planRef = useRef<HTMLElement>(null);
  const alertsRef = useRef<HTMLElement>(null);

  // Hero CTAs: real in-page navigation with focus management for keyboard /
  // screen-reader users (scroll + move focus to the target section).
  const focusSection = useCallback(
    (target: RefObject<HTMLElement | null>) => {
      const el = target.current;
      if (!el) return;
      el.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
      el.focus({ preventScroll: true });
    },
    [reducedMotion],
  );

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero */}
      <div
        className="rounded-2xl overflow-hidden p-6 md:p-8"
        style={{ background: 'linear-gradient(135deg, #7f1d1d 0%, #991b1b 40%, #b00020 100%)' }}
      >
        <div className="flex items-center gap-2 mb-2">
          <ShieldAlert className="h-6 w-6 text-red-200" aria-hidden="true" />
          <Badge variant="error" size="sm" className="bg-red-400/20 text-red-100 border border-red-300/40">
            {t('hero.badge')}
          </Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{t('hero.title')}</h1>
        <p className="text-red-100 max-w-2xl text-sm">{t('hero.subtitle')}</p>
        <div className="flex flex-wrap gap-3 mt-4">
          <Button
            className="bg-white text-[#b00020] hover:bg-red-50"
            onClick={() => focusSection(planRef)}
          >
            <FileText className="h-5 w-5" aria-hidden="true" />
            {t('hero.myPlan')}
          </Button>
          <Button
            variant="outline"
            className="border-2 border-red-200/70 text-white hover:bg-white/10"
            onClick={() => focusSection(alertsRef)}
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {t('hero.alerts')}
          </Button>
        </div>
      </div>

      {/* Help Beacon — the primary life-saving control */}
      <HelpBeacon />

      {/* Emergency contacts (notified during a crisis) */}
      <EmergencyContactsList />

      {/* Active alerts */}
      <AlertsSection ref={alertsRef} />

      {/* Personal emergency plan */}
      <EmergencyPlanSection ref={planRef} controller={planController} />

      {/* Emergency kit */}
      <EmergencyKitSection controller={planController} />

      {/* Accessible shelters */}
      <SheltersSection />

      {/* Volunteers */}
      <VolunteersSection />

      {/* Note */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-red-500 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
                {t('note.title')}
              </p>
              <p>{t('note.body')}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
