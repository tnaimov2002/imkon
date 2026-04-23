interface Props { onGoCalendar: () => void; onGoCreate: () => void; onGoMyEvents: () => void; onOpenEvent: () => void; }

export function EventsLanding({ onGoCalendar, onGoCreate, onGoMyEvents, onOpenEvent }: Props) {
  return (<div>
    <div className="evt-hero" role="banner">
      <div className="evt-hero-badge">📅 IMKON Tadbirlar</div>
      <h1 className="evt-hero-title">Jamoaga qo'shiling! 🎪</h1>
      <p className="evt-hero-sub">Virtual va shaxsan tadbirlar — summit, vebinar, master-klass, networking. Har hafta yangi tadbirlar.</p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
        <button className="evt-btn" onClick={onGoCalendar} style={{ background: 'white', color: '#c2410c' }}>📅 Kalendar</button>
        <button className="evt-btn" onClick={onGoCreate} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>✨ Tadbir yaratish</button>
      </div>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[{ num: '50+', label: 'Yillik tadbirlar' },{ num: '5K+', label: 'Ishtirokchilar' },{ num: '15', label: 'Viloyatlar' },{ num: '4.8', label: "O'rt. baho" }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ea580c' }}>{s.num}</div>
          <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>

    {/* Annual Summit highlight */}
    <div style={{ background: 'linear-gradient(135deg, #92400e, #b45309, #d97706)', borderRadius: '16px', padding: '1.25rem', color: 'white', marginBottom: '1.5rem', cursor: 'pointer' }} onClick={onOpenEvent}>
      <div style={{ fontSize: '0.72rem', fontWeight: 600, opacity: 0.8, marginBottom: '0.2rem' }}>🏆 YILLIK KATTA TADBIR</div>
      <div style={{ fontWeight: 800, fontSize: '1.15rem', marginBottom: '0.15rem' }}>IMKON Summit 2026</div>
      <div style={{ fontSize: '0.82rem', opacity: 0.9 }}>📅 2026-yil 15-17 oktyabr · 📍 Toshkent, O'zbekiston Milliy Kutubxonasi</div>
      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
        {['3 kunlik', 'Gibrid', "20+ spikerlar", "500+ ishtirokchi", "5 til"].map(t => (
          <span key={t} style={{ background: 'rgba(255,255,255,0.15)', padding: '0.15rem 0.4rem', borderRadius: '6px', fontSize: '0.65rem' }}>{t}</span>))}
      </div>
    </div>

    <div className="evt-section"><h2 className="evt-section-title">🔥 Yaqinlashayotgan tadbirlar</h2>
      {[{ title: 'Haftalik jamoaviy uchrashuv', date: '2026-04-25 19:00', format: 'virtual', free: true, attendees: 45, emoji: '💬' },
        { title: 'IT sohasida PWD karyerasi — vebinar', date: '2026-04-28 15:00', format: 'virtual', free: true, attendees: 120, emoji: '💻' },
        { title: 'Toshkent: Accessibility audit trening', date: '2026-05-03 10:00', format: 'person', free: false, attendees: 30, emoji: '♿' },
        { title: 'Assistiv texnologiya ko\'rgazmasi', date: '2026-05-10 09:00', format: 'hybrid', free: true, attendees: 200, emoji: '🔬' },
        { title: 'Paraolimpiyachlar bilan sport master-klass', date: '2026-05-15 14:00', format: 'person', free: true, attendees: 50, emoji: '🏅' },
        { title: 'PWD huquqlari: xalqaro seminar', date: '2026-05-20 11:00', format: 'hybrid', free: false, attendees: 80, emoji: '⚖️' },
      ].map(e => (
        <div key={e.title} className="evt-card" onClick={onOpenEvent} style={{ padding: '0.85rem', marginBottom: '0.5rem', display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--evt-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>{e.emoji}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{e.title}</div>
            <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>📅 {e.date} · 👥 {e.attendees} ishtirokchi</div>
            <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.15rem' }}>
              <span className={`evt-tag ${e.format === 'virtual' ? 'evt-tag-virtual' : e.format === 'person' ? 'evt-tag-person' : 'evt-tag-hybrid'}`}>{e.format === 'virtual' ? '💻 Virtual' : e.format === 'person' ? '📍 Shaxsan' : '🔄 Gibrid'}</span>
              {e.free && <span className="evt-tag evt-tag-free">🆓 Bepul</span>}
            </div></div>
        </div>))}
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.5rem' }}>
      <button onClick={onGoCalendar} className="evt-btn evt-btn-outline" style={{ fontSize: '0.78rem' }}>📅 To'liq kalendar</button>
      <button onClick={onGoMyEvents} className="evt-btn evt-btn-outline" style={{ fontSize: '0.78rem' }}>🎫 Mening tadbirlarim</button>
      <button onClick={onGoCreate} className="evt-btn evt-btn-outline" style={{ fontSize: '0.78rem' }}>✨ Tadbir yaratish</button>
    </div>
  </div>);
}
