import { useTranslation } from 'react-i18next';
import {
  HeartPulse, FileText, Video, MapPin, Pill,
} from 'lucide-react';

interface HealthHubProps {
  onNavigate: (screen: string) => void;
}

// Every card routes to a REAL screen:
//  - vitek/facilities/medications: live data flows
//  - telemedicine: a real screen with an honest "unavailable" state + a
//    feature-detected booking attempt (no dead placeholder).
const MODULE_KEYS = [
  { key: 'vitek', icon: FileText, iconClass: 'hlth-module-card__icon--vitek' },
  { key: 'telemedicine', icon: Video, iconClass: 'hlth-module-card__icon--tele', hasBadge: true },
  { key: 'facilities', icon: MapPin, iconClass: 'hlth-module-card__icon--map' },
  { key: 'medications', icon: Pill, iconClass: 'hlth-module-card__icon--meds' },
];

/**
 * Health Hub — landing page for the Health module.
 * Cards are real <button>s and fully localized.
 */
export function HealthHub({ onNavigate }: HealthHubProps) {
  const { t } = useTranslation('health');

  return (
    <div className="hlth-hub">
      <div className="hlth-hub__header">
        <div className="hlth-hub__icon" aria-hidden="true">
          <HeartPulse />
        </div>
        <h1 className="hlth-hub__title">{t('hub.title')}</h1>
        <p className="hlth-hub__subtitle">{t('hub.subtitle')}</p>
      </div>

      <div className="hlth-hub__grid">
        {MODULE_KEYS.map((mod) => {
          const Icon = mod.icon;
          const title = t(`modules.${mod.key}.title`);
          const desc = t(`modules.${mod.key}.desc`);
          const badge = mod.hasBadge ? t(`modules.${mod.key}.badge`) : null;
          // Compose the accessible name so the badge state is conveyed to AT.
          const accessibleName = badge ? `${title} — ${badge}` : title;

          return (
            <button
              key={mod.key}
              type="button"
              className="hlth-module-card"
              onClick={() => onNavigate(mod.key)}
              aria-label={accessibleName}
            >
              {badge && (
                <span className="hlth-module-card__badge hlth-module-card__badge--soon">
                  {badge}
                </span>
              )}
              <div className={`hlth-module-card__icon ${mod.iconClass}`} aria-hidden="true">
                <Icon />
              </div>
              <h2 className="hlth-module-card__title">{title}</h2>
              <p className="hlth-module-card__desc">{desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
