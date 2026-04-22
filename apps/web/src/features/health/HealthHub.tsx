import {
  HeartPulse, FileText, Video, MapPin, Pill,
} from 'lucide-react';

interface HealthHubProps {
  onNavigate: (screen: string) => void;
}

const MODULES = [
  {
    key: 'vitek',
    title: 'VTEK tahlili',
    desc: 'AI yordamida VTEK hujjatlaringizni tahlil qiling va davolanish rejasini oling',
    icon: FileText,
    iconClass: 'hlth-module-card__icon--vitek',
  },
  {
    key: 'telemedicine',
    title: 'Telemeditsina',
    desc: "Shifokor bilan onlayn uchrashuvni rejalashtiring",
    icon: Video,
    iconClass: 'hlth-module-card__icon--tele',
    badge: 'Tez kunda',
  },
  {
    key: 'facilities',
    title: 'Tibbiy muassasalar',
    desc: "Sizga eng yaqin va qulay shifoxonalar xaritasi",
    icon: MapPin,
    iconClass: 'hlth-module-card__icon--map',
    badge: 'Tez kunda',
  },
  {
    key: 'medications',
    title: 'Dori-darmonlar',
    desc: "Davlat subsidiyasidagi dorilar ro'yxati va dorixonalar",
    icon: Pill,
    iconClass: 'hlth-module-card__icon--meds',
    badge: 'Tez kunda',
  },
];

/**
 * Health Hub — landing page for the Health module.
 * Shows 4 module cards and recent activity.
 */
export function HealthHub({ onNavigate }: HealthHubProps) {
  return (
    <div className="hlth-hub">
      <div className="hlth-hub__header">
        <div className="hlth-hub__icon">
          <HeartPulse />
        </div>
        <h1 className="hlth-hub__title">Sog'liq moduli</h1>
        <p className="hlth-hub__subtitle">
          Tibbiy hujjatlar tahlili, telemeditsina, shifoxonalar xaritasi va dori-darmonlar
        </p>
      </div>

      <div className="hlth-hub__grid">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <div
              key={mod.key}
              className="hlth-module-card"
              onClick={() => onNavigate(mod.key)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onNavigate(mod.key); }}
              aria-label={mod.title}
            >
              {mod.badge && (
                <span className="hlth-module-card__badge hlth-module-card__badge--broken">
                  {mod.badge}
                </span>
              )}
              <div className={`hlth-module-card__icon ${mod.iconClass}`}>
                <Icon />
              </div>
              <h2 className="hlth-module-card__title">{mod.title}</h2>
              <p className="hlth-module-card__desc">{mod.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
