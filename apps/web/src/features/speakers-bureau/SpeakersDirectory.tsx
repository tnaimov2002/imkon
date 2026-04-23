import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; onOpenSpeaker: () => void; }

export function SpeakersDirectory({ onBack, onOpenSpeaker }: Props) {
  return (<div><button className="spk-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="spk-section-title" style={{ fontSize: '1.3rem' }}>🔍 Ma'ruzachilar katalogi</h1>
    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
      <input placeholder="Ma'ruzachi qidirish..." style={{ flex: 1, minWidth: 200, padding: '0.5rem 0.75rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }} />
      <select style={{ padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }}>
        <option>Barcha kategoriyalar</option><option>Motivatsion</option><option>Accessibility</option><option>Biznes</option><option>Texnologiya</option>
      </select>
    </div>
    {[{ name: 'Aziz Raximov', title: 'Motivatsion spiker, hayot murabbiy', tier: 'Renowned', fee: '10-50M UZS', rating: 4.9, reviews: 28, topics: ['Hayot qiyinchiliklarini yengish', "O'z imkoniyatini kashf etish", 'PWD huquqlari'], emoji: '🎯' },
      { name: 'Nodira Usmonova', title: 'Accessibility konsultant', tier: 'Established', fee: '5-15M UZS', rating: 4.8, reviews: 15, topics: ['WCAG standartlari', 'Inklyuziv dizayn', "Ko'rish buzilishi texnologiyalari", 'Universal dizayn', 'Raqamli accessibility'], emoji: '♿' },
      { name: 'Botir Kamolov', title: 'IT tadbirkor, CTO', tier: 'Renowned', fee: '15-50M UZS', rating: 5.0, reviews: 22, topics: ['Assistiv texnologiyalar', 'Startup yaratish', 'AI va nogironlik', 'Karyera o\'sishi'], emoji: '💻' },
      { name: 'Shaxlo Nazarova', title: 'Paraolimpiya chempioni', tier: 'Established', fee: '5-20M UZS', rating: 4.9, reviews: 18, topics: ['Sport va nogironlik', 'Motivatsiya'], emoji: '🏅' },
      { name: 'Ravshan Toshmatov', title: 'Huquqshunos, PWD huquqlari', tier: 'Established', fee: '3-10M UZS', rating: 4.7, reviews: 12, topics: ['PWD huquqlari', 'Qonunchilik', 'Advocacy'], emoji: '⚖️' },
      { name: 'Malika Xolmatova', title: 'Psixolog, muallif', tier: 'Emerging', fee: '1-5M UZS', rating: 4.8, reviews: 8, topics: ['Ruhiy salomatlik', "O'z-o'ziga ishonch", 'Stressni boshqarish'], emoji: '🧠' },
    ].map(s => (
      <div key={s.name} className="spk-speaker-card" onClick={onOpenSpeaker} style={{ marginBottom: '0.75rem', display: 'flex', gap: '0.75rem' }}>
        <div className="spk-avatar">{s.emoji}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{s.name}</div>
            <span className="spk-tag">{s.tier}</span></div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.15rem' }}>{s.title}</div>
          <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
            {s.topics.map(t => <span key={t} className="spk-tag" style={{ fontSize: '0.6rem' }}>{t}</span>)}</div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>⭐ {s.rating} ({s.reviews} sharh) · 💰 {s.fee}</div>
        </div>
      </div>))}
  </div>);
}
