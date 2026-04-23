import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function BuddyCheckIns({ onBack }: Props) {
  return (<div><button className="bud-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="bud-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📊 Check-in tarixi</h1>
    {[{ week: 3, date: '2026-04-19', dur: '35 daqiqa', mood: { before: 3, after: 4 }, topics: ['Ish qidirish', "CV tayyorlash"], status: 'Bajarildi' },
      { week: 2, date: '2026-04-12', dur: '40 daqiqa', mood: { before: 2, after: 4 }, topics: ["IMKON xizmatlarini o'rganish", "Accessibility sozlamalari"], status: 'Bajarildi' },
      { week: 1, date: '2026-04-05', dur: '45 daqiqa', mood: { before: 2, after: 3 }, topics: ["Tanishuv", "O'zaro qiziqishlar"], status: 'Bajarildi' },
    ].map(c => (
      <div key={c.week} className="bud-checkin" style={{ padding: '1rem' }}>
        <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#065f46', fontSize: '0.9rem', flexShrink: 0 }}>{c.week}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Hafta {c.week}</div>
            <span style={{ fontSize: '0.68rem', color: '#065f46', background: '#d1fae5', padding: '0.1rem 0.35rem', borderRadius: '6px' }}>✓ {c.status}</span></div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.2rem' }}>📅 {c.date} · ⏱ {c.dur}</div>
          <div style={{ display: 'flex', gap: '0.3rem', marginBottom: '0.2rem' }}>
            {c.topics.map(t => <span key={t} className="bud-tag">{t}</span>)}</div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>
            Kayfiyat: {'😐😊😃😄😁'.charAt(c.mood.before)} → {'😐😊😃😄😁'.charAt(c.mood.after)} ({c.mood.before}→{c.mood.after}/5)</div>
        </div>
      </div>))}
    <div style={{ background: '#fef3c7', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #fde68a', marginTop: '0.5rem' }}>
      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#92400e', marginBottom: '0.15rem' }}>📅 Keyingi uchrashuv</div>
      <div style={{ fontSize: '0.78rem', color: '#92400e' }}>2026-04-26, 15:00 — Mavzu: Joriy qiyinchiliklar va ish qidirish</div>
    </div>
  </div>);
}
