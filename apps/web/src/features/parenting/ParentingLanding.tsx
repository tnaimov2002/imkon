import { Heart, Users, MessageCircle, Scale, Baby, Bot, ChevronRight, Shield, BookOpen } from 'lucide-react';

interface Props {
  onGoDisabledParents: () => void; onGoParentsOfPWD: () => void;
  onGoCoach: () => void; onGoCommunity: () => void;
  onGoRights: () => void; onGoPreparing: () => void;
}

export function ParentingLanding({ onGoDisabledParents, onGoParentsOfPWD, onGoCoach, onGoCommunity, onGoRights, onGoPreparing }: Props) {
  return (
    <div>
      <div className="pr-hero" role="banner">
        <div className="pr-hero-badge"><Heart size={14} /> IMKON Ota-Onalik</div>
        <h1 className="pr-hero-title">Har bir ota-ona uchun qo'llab-quvvatlash 💕</h1>
        <p className="pr-hero-sub">Nogironligi bor ota-onalar va nogironligi bor bolalar ota-onalari uchun keng qamrovli yordam, resurslar va hamjamiyat.</p>
        <div className="pr-hero-stats">
          <div className="pr-hero-stat"><Users size={16} /> <div><strong>2 000+</strong> oila</div></div>
          <div className="pr-hero-stat"><BookOpen size={16} /> <div><strong>100+</strong> maqola</div></div>
          <div className="pr-hero-stat"><Shield size={16} /> <div><strong>24/7</strong> yordam</div></div>
        </div>
      </div>

      {/* Audience Selector */}
      <div className="pr-section">
        <h2 className="pr-section-title" style={{ marginBottom: '1rem' }}>🎯 Kimga yordamimiz kerak?</h2>
        <div className="pr-grid-2">
          <button className="pr-audience-card" onClick={onGoDisabledParents} aria-label="Nogironligi bo'lgan ota-onalar">
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>👨‍🦽</div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#111827', marginBottom: '0.35rem' }}>Men nogironligi bo'lgan ota-onaman</div>
            <p style={{ fontSize: '0.85rem', color: '#6b7280', lineHeight: 1.5 }}>Farzandni tarbiyalash usullari, moslashtirilgan jihozlar, huquqlar va hamjamiyat</p>
            <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              <span className="pr-badge pr-badge-rose">♿ Moslashtirilgan</span>
              <span className="pr-badge pr-badge-amber">📖 50+ maqola</span>
            </div>
          </button>
          <button className="pr-audience-card" onClick={onGoParentsOfPWD} aria-label="Nogironligi bor bolalar ota-onalari">
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>👶</div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#111827', marginBottom: '0.35rem' }}>Mening bolam nogironligi bor</div>
            <p style={{ fontSize: '0.85rem', color: '#6b7280', lineHeight: 1.5 }}>Rivojlanish, huquqlar, uzoq muddatli rejalashtirish, aka-uka/opalarga yordam</p>
            <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              <span className="pr-badge pr-badge-blue">💙 Qo'llab-quvvatlash</span>
              <span className="pr-badge pr-badge-amber">📖 50+ maqola</span>
            </div>
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="pr-section">
        <h2 className="pr-section-title" style={{ marginBottom: '1rem' }}>⚡ Tezkor havolalar</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.75rem' }}>
          {[
            { key: 'coach', emoji: '🤖', label: 'AI Maslahatchi', handler: onGoCoach, desc: 'Shaxsiy maslahatlar' },
            { key: 'community', emoji: '👥', label: 'Hamjamiyat', handler: onGoCommunity, desc: 'Boshqa ota-onalar' },
            { key: 'rights', emoji: '⚖️', label: 'Huquqlar', handler: onGoRights, desc: 'Qonuniy huquqlar' },
            { key: 'preparing', emoji: '🌱', label: 'Tayyorgarlik', handler: onGoPreparing, desc: 'Ota-onalikka tayyorlanish' },
          ].map(a => (
            <button key={a.key} className="pr-card" onClick={a.handler} style={{ padding: '1.25rem', textAlign: 'center' }} aria-label={a.label}>
              <div style={{ fontSize: '1.8rem', marginBottom: '0.4rem' }}>{a.emoji}</div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827', marginBottom: '0.15rem' }}>{a.label}</div>
              <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{a.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Inspirational message */}
      <div style={{ background: 'linear-gradient(135deg, #fff1f2, #ffe4e6)', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #fecdd3', textAlign: 'center' }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>💪❤️</div>
        <p style={{ fontWeight: 700, fontSize: '1rem', color: '#9f1239', marginBottom: '0.3rem' }}>Siz yolg'iz emassiz</p>
        <p style={{ fontSize: '0.85rem', color: '#be123c', lineHeight: 1.5 }}>Minglab ota-onalar shu yo'ldan o'tgan. Ularning tajribasi, bilimi va qo'llab-quvvatlashi sizga yordam beradi.</p>
      </div>
    </div>
  );
}
