import { useTranslation } from 'react-i18next';
import {
  HeartPulse, FileText, Video, MapPin, Pill,
} from 'lucide-react';

interface HealthHubProps {
  onNavigate: (screen: string) => void;
}

const MODULE_KEYS = [
  { key: 'vitek', icon: FileText, iconClass: 'hlth-module-card__icon--vitek' },
  { key: 'telemedicine', icon: Video, iconClass: 'hlth-module-card__icon--tele', hasBadge: true },
  { key: 'facilities', icon: MapPin, iconClass: 'hlth-module-card__icon--map', hasBadge: true },
  { key: 'medications', icon: Pill, iconClass: 'hlth-module-card__icon--meds', hasBadge: true },
];

/**
 * Health Hub — landing page for the Health module.
 * Shows 4 module cards with i18n translations.
 */
export function HealthHub({ onNavigate }: HealthHubProps) {
  const { t } = useTranslation('health');

  return (
    <div className="hlth-hub">
      <div className="hlth-hub__header">
        <div className="hlth-hub__icon">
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

          return (
            <div
              key={mod.key}
              className="hlth-module-card"
              onClick={() => onNavigate(mod.key)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onNavigate(mod.key); }}
              aria-label={title}
            >
              {badge && (
                <span className="hlth-module-card__badge hlth-module-card__badge--broken">
                  {badge}
                </span>
              )}
              <div className={`hlth-module-card__icon ${mod.iconClass}`}>
                <Icon />
              </div>
              <h2 className="hlth-module-card__title">{title}</h2>
              <p className="hlth-module-card__desc">{desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
