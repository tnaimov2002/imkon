import { useState, useEffect } from 'react';
import { Users, HandHeart, Heart, Scale, MessageSquare } from 'lucide-react';
import { fetchVolunteerStats } from './socialApi';
import './social.css';

interface Props {
  onNavigate: (module: string) => void;
}

const MODULES = [
  {
    id: 'volunteer',
    title: "Ko'ngilli yordam",
    desc: "Ko'ngillilardan transport, xarid, hamrohlik va texnik yordam so'rang",
    icon: HandHeart,
    iconClass: 'soc-module-card__icon--volunteer',
    stat: null as string | null,
  },
  {
    id: 'campaigns',
    title: 'Xayriya kampaniyalar',
    desc: "Tibbiy, ta'lim va reabilitatsiya kampaniyalarini ko'ring va qo'llab-quvvatlang",
    icon: Heart,
    iconClass: 'soc-module-card__icon--campaigns',
    stat: null,
  },
  {
    id: 'legal',
    title: 'Huquqiy maslahat',
    desc: "Bepul huquqiy konsultatsiya. Mehnat, nafaqalar, diskriminatsiya masalalari",
    icon: Scale,
    iconClass: 'soc-module-card__icon--legal',
    stat: null,
  },
  {
    id: 'forum',
    title: 'Jamiyat forumi',
    desc: "Tajriba ulashing, savol bering, jamiyat bilan bog'laning",
    icon: MessageSquare,
    iconClass: 'soc-module-card__icon--forum',
    stat: null,
  },
];

export function SocialHub({ onNavigate }: Props) {
  const [stats, setStats] = useState({ activeVolunteers: 0, completedRequests: 0, avgRating: 0 });

  useEffect(() => {
    fetchVolunteerStats().then(setStats).catch(console.error);
  }, []);

  return (
    <div className="soc-hub">
      <div className="soc-hub__header">
        <div className="soc-hub__icon">
          <Users />
        </div>
        <h1 className="soc-hub__title">Ijtimoiy yordam</h1>
        <p className="soc-hub__subtitle">
          Ko'ngillilar, xayriya kampaniyalar, huquqiy maslahat va jamiyat forumi
        </p>
      </div>

      <div className="soc-hub__grid">
        {MODULES.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.id}
              className="soc-module-card"
              role="button"
              tabIndex={0}
              onClick={() => onNavigate(m.id)}
              onKeyDown={(e) => e.key === 'Enter' && onNavigate(m.id)}
            >
              <div className={`soc-module-card__icon ${m.iconClass}`}>
                <Icon />
              </div>
              <div className="soc-module-card__title">{m.title}</div>
              <div className="soc-module-card__desc">{m.desc}</div>
              {m.id === 'volunteer' && stats.activeVolunteers > 0 && (
                <div className="soc-module-card__stats">
                  {stats.activeVolunteers} faol ko'ngilli
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Stats bar */}
      <div className="soc-stats" style={{ marginTop: '2rem' }}>
        <div className="soc-stat">
          <div className="soc-stat__value">{stats.activeVolunteers}</div>
          <div className="soc-stat__label">Faol ko'ngillilar</div>
        </div>
        <div className="soc-stat">
          <div className="soc-stat__value">{stats.completedRequests.toLocaleString()}</div>
          <div className="soc-stat__label">Bajarilgan so'rovlar</div>
        </div>
        <div className="soc-stat">
          <div className="soc-stat__value">{stats.avgRating || '—'}</div>
          <div className="soc-stat__label">O'rtacha baho</div>
        </div>
      </div>
    </div>
  );
}
