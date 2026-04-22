import { ArrowLeft, Star, ShieldCheck, BadgeCheck, MapPin, Clock, Users } from 'lucide-react';
import type { Volunteer } from '../socialApi';
import '../social.css';

interface VolunteerWithScore extends Volunteer {
  match_score: number;
  match_reasoning: string;
}

interface Props {
  volunteers: VolunteerWithScore[];
  onSelect: (v: VolunteerWithScore) => void;
  onBack: () => void;
  loading: boolean;
}

function Initials({ name }: { name: string }) {
  const parts = name.split(' ');
  return <>{parts.map((p) => p[0]).join('').slice(0, 2).toUpperCase()}</>;
}

function Stars({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const arr = [];
  for (let i = 0; i < 5; i++) {
    arr.push(
      <Star
        key={i}
        style={{ width: 14, height: 14 }}
        className={i < full ? 'soc-star' : 'soc-star--empty'}
        fill={i < full ? 'currentColor' : 'none'}
      />
    );
  }
  return <span className="soc-stars">{arr}</span>;
}

const SKILL_LABELS: Record<string, string> = {
  transport: '🚗 Transport',
  shopping: '🛒 Xarid',
  sign_language: '🤟 Imo-ishora',
  reading_help: "📖 O'qish",
  tech_support: '💻 Texnik',
  companionship: '👥 Hamrohlik',
  home_repair: '🏠 Uy ishlari',
  translation: '🌐 Tarjima',
  government_office: '📋 Davlat',
  emergency: '⚡ Shoshilinch',
  teaching: "🎓 O'qitish",
  language_practice: '🗣️ Til mashqi',
  document_help: '✍️ Hujjat',
  listening: '👂 Quloq solish',
  medical_escort: '🏥 Tibbiy',
  other: '🔧 Boshqa',
};

export function VolunteerMatchResults({ volunteers, onSelect, onBack, loading }: Props) {
  if (loading) {
    return (
      <div className="soc-matching">
        <div className="soc-matching__anim">
          <Users />
        </div>
        <h2 className="soc-matching__title">Mos ko'ngillilarni topmoqdamiz...</h2>
        <p className="soc-matching__desc">
          Sizning ehtiyojlaringizga mos keluvchi, tekshiruvdan o'tgan ko'ngillilarni tanlamoqdamiz
        </p>
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem' }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 10, height: 10, borderRadius: '50%',
                background: '#f59e0b',
                animation: `soc-pulse 1.5s ${i * 0.3}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="soc-vol-cards">
      <div className="soc-types__header" style={{ marginBottom: '1rem' }}>
        <button className="soc-types__back" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft style={{ width: 18, height: 18 }} />
        </button>
        <div>
          <h2 className="soc-types__title">Mos ko'ngillilar</h2>
          <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginTop: '0.125rem' }}>
            {volunteers.length} ta mos ko'ngilli topildi — birini tanlang
          </p>
        </div>
      </div>

      {volunteers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#6b7280' }}>
          <Users style={{ width: 48, height: 48, margin: '0 auto 1rem', color: '#d1d5db' }} />
          <p style={{ fontWeight: 600, color: '#111827' }}>Hozircha mos ko'ngilli topilmadi</p>
          <p style={{ fontSize: '0.875rem', marginTop: '0.375rem' }}>
            Boshqa turdagi yordamni sinab ko'ring yoki keyinroq qayta urinib ko'ring
          </p>
        </div>
      ) : (
        volunteers.map((v) => (
          <div key={v.id} className="soc-vol-card">
            <div className="soc-vol-card__top">
              <div className="soc-vol-card__avatar">
                <Initials name={v.full_name} />
              </div>
              <div className="soc-vol-card__info">
                <div className="soc-vol-card__name">{v.full_name}</div>
                <div className="soc-vol-card__occupation">{v.occupation ?? 'Ko\'ngilli'}</div>
                <div className="soc-vol-card__badges">
                  {v.id_verified && (
                    <span className="soc-badge soc-badge--verified">
                      <BadgeCheck /> Tasdiqlangan
                    </span>
                  )}
                  {v.background_check_status === 'cleared' && (
                    <span className="soc-badge soc-badge--bg-check">
                      <ShieldCheck /> Tekshirilgan
                    </span>
                  )}
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f59e0b' }}>
                  {v.match_score}%
                </div>
                <div style={{ fontSize: '0.6875rem', color: '#9ca3af' }}>moslik</div>
              </div>
            </div>

            {/* Stats */}
            <div className="soc-vol-card__stats">
              <span className="soc-vol-card__stat">
                <Stars rating={v.rating} /> <strong>{v.rating}</strong> ({v.review_count} baho)
              </span>
              <span className="soc-vol-card__stat">
                <strong>{v.requests_completed}</strong> bajarilgan
              </span>
              <span className="soc-vol-card__stat">
                <Clock style={{ width: 12, height: 12, display: 'inline' }} /> ~{v.response_time_avg_minutes} min
              </span>
              {v.region && (
                <span className="soc-vol-card__stat">
                  <MapPin style={{ width: 12, height: 12, display: 'inline' }} /> {v.district}, {v.region}
                </span>
              )}
            </div>

            {/* Skills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginBottom: '0.75rem' }}>
              {v.skills.slice(0, 5).map((skill) => (
                <span key={skill} className="soc-badge soc-badge--skill">
                  {SKILL_LABELS[skill] ?? skill}
                </span>
              ))}
            </div>

            {/* Match reasoning */}
            <div className="soc-vol-card__match">
              <strong>Mos kelish sababi:</strong> {v.match_reasoning}
            </div>

            <div className="soc-vol-card__actions">
              <button
                className="soc-btn soc-btn--primary soc-btn--sm"
                onClick={() => onSelect(v)}
                style={{ flex: 1 }}
              >
                ✓ Tanlash
              </button>
              <button className="soc-btn soc-btn--secondary soc-btn--sm">
                Batafsil ko'rish
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
