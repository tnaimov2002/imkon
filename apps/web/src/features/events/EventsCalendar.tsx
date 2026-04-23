import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; onOpenEvent: () => void; }

export function EventsCalendar({ onBack, onOpenEvent }: Props) {
  const months = [
    { month: 'Aprel 2026', events: [
      { day: 25, title: 'Haftalik uchrashuv', time: '19:00', format: 'virtual' },
      { day: 28, title: 'IT karyerasi vebinar', time: '15:00', format: 'virtual' },
    ]},
    { month: 'May 2026', events: [
      { day: 3, title: 'Accessibility audit trening', time: '10:00', format: 'person' },
      { day: 10, title: "Assistiv texnologiya ko'rgazmasi", time: '09:00', format: 'hybrid' },
      { day: 15, title: 'Sport master-klass', time: '14:00', format: 'person' },
      { day: 20, title: 'PWD huquqlari seminari', time: '11:00', format: 'hybrid' },
      { day: 22, title: 'Haftalik uchrashuv', time: '19:00', format: 'virtual' },
    ]},
    { month: 'Iyun 2026', events: [
      { day: 5, title: "San'at va nogironlik festivali", time: '10:00', format: 'person' },
      { day: 12, title: 'Startup pitch kun', time: '14:00', format: 'hybrid' },
      { day: 19, title: 'Ota-onalar uchun seminar', time: '16:00', format: 'virtual' },
      { day: 26, title: 'Yillik hisobot vebinari', time: '18:00', format: 'virtual' },
    ]},
  ];
  return (<div><button className="evt-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="evt-section-title" style={{ fontSize: '1.3rem' }}>📅 Tadbirlar kalendari</h1>
    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
      {['Barchasi', 'Virtual', 'Shaxsan', 'Gibrid'].map(f => (
        <button key={f} className="evt-btn evt-btn-outline" style={{ fontSize: '0.72rem', padding: '0.25rem 0.5rem' }}>{f}</button>))}
    </div>
    {months.map(m => (
      <div key={m.month} style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#9a3412', marginBottom: '0.5rem' }}>📆 {m.month}</h2>
        {m.events.map(e => (
          <div key={`${m.month}-${e.day}-${e.title}`} className="evt-card" onClick={onOpenEvent} style={{ padding: '0.65rem', marginBottom: '0.35rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, background: '#fff7ed', border: '1.5px solid #fed7aa', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#c2410c', lineHeight: 1 }}>{e.day}</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{e.title}</div>
              <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>⏰ {e.time}</div></div>
            <span className={`evt-tag ${e.format === 'virtual' ? 'evt-tag-virtual' : e.format === 'person' ? 'evt-tag-person' : 'evt-tag-hybrid'}`} style={{ fontSize: '0.6rem' }}>{e.format === 'virtual' ? '💻' : e.format === 'person' ? '📍' : '🔄'}</span>
          </div>))}
      </div>))}
  </div>);
}
