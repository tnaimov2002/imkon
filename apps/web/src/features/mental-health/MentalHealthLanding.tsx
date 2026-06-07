import { Phone, AlertTriangle } from 'lucide-react';

interface Props {
  onGoAssess: () => void; onGoLearn: () => void; onGoTools: () => void;
  onGoTherapy: () => void; onGoGroups: () => void; onGoCrisis: () => void;
  onGoFamily: () => void; onGoJourney: () => void;
}

export function MentalHealthLanding({ onGoAssess, onGoLearn, onGoTools, onGoTherapy, onGoGroups, onGoCrisis, onGoFamily, onGoJourney }: Props) {
  return (
    <div>
      {/* Crisis bar — ALWAYS visible */}
      <div className="mh-crisis-bar" role="alert">
        <span>🆘 Shoshilinch yordam kerakmi?</span>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <a href="tel:1187" className="mh-crisis-btn"><Phone size={14} /> 1187 Ruhiy yordam</a>
          <a href="tel:103" className="mh-crisis-btn"><Phone size={14} /> 103 Tez yordam</a>
          <button className="mh-crisis-btn" onClick={onGoCrisis}>Batafsil →</button>
        </div>
      </div>

      <div className="mh-hero" role="banner">
        <div className="mh-hero-badge">🧠 IMKON Ruhiy Salomatlik</div>
        <h1 className="mh-hero-title">Bu yerda siz yolg'iz emassiz 💜</h1>
        <p className="mh-hero-sub">Ruhiy salomatlik — jismoniy salomatlik kabi muhim. Bu yerda siz yordam, qo'llab-quvvatlash va vositalar topasiz. Har bir qadam muhim.</p>
      </div>

      {/* Quick feelings */}
      <div className="mh-section">
        <h2 className="mh-section-title">Hozir o'zingizni qanday his qilyapsiz?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
          {[
            { key: 'bad', emoji: '😔', label: "Yomon his qilyapman", desc: "Hozir yengillashtirish vositalari", handler: onGoTools, color: '#fef3c7' },
            { key: 'help', emoji: '🤝', label: "Yordamga muhtojman", desc: "Resurslar va yo'naltirish", handler: onGoTherapy, color: '#dbeafe' },
            { key: 'learn', emoji: '📖', label: "O'rganmoqchiman", desc: "Ruhiy salomatlik haqida", handler: onGoLearn, color: '#d1fae5' },
            { key: 'pro', emoji: '👩‍⚕️', label: "Mutaxassis kerak", desc: "Psixolog/psixiatr topish", handler: onGoTherapy, color: '#ede9fe' },
          ].map(f => (
            <button key={f.key} className="mh-card" onClick={f.handler} style={{ padding: '1.25rem', textAlign: 'center', background: f.color }} aria-label={f.label}>
              <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>{f.emoji}</div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.15rem' }}>{f.label}</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{f.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Main sections */}
      <div className="mh-section">
        <h2 className="mh-section-title">📚 Bo'limlar</h2>
        <div className="mh-grid">
          {[
            { emoji: '📋', title: "O'z-o'zini baholash", desc: "PHQ-9, GAD-7 va boshqa skrining testlari", handler: onGoAssess, badge: '6 ta test' },
            { emoji: '🧠', title: "Psixo-ta'lim", desc: "Depressiya, anxiyete, travma va boshqa mavzular", handler: onGoLearn, badge: '15+ mavzu' },
            { emoji: '🧘', title: "O'z-o'ziga yordam", desc: "Meditatsiya, nafas, CBT vositalari, kundalik", handler: onGoTools, badge: '10+ vosita' },
            { emoji: '👩‍⚕️', title: "Terapevt topish", desc: "Psixologlar va psixiatrlar katalogi", handler: onGoTherapy, badge: '20+ mutaxassis' },
            { emoji: '👥', title: "Qo'llab-quvvatlash guruhlari", desc: "Tengdoshlar bilan birga yordam", handler: onGoGroups, badge: '10+ guruh' },
            { emoji: '👪', title: "Oila uchun", desc: "Oila a'zolari uchun alohida resurslar", handler: onGoFamily, badge: 'Maxsus bo\'lim' },
            { emoji: '📊', title: "Shaxsiy safar", desc: "Kayfiyat, terapiya, dori kuzatuvi", handler: onGoJourney, badge: 'Maxfiy' },
            { emoji: '🆘', title: "Inqiroz resurslari", desc: "24/7 yordam liniyalari va xavfsizlik rejasi", handler: onGoCrisis, badge: 'Har doim' },
          ].map(s => (
            <button key={s.title} className="mh-card" onClick={s.handler} tabIndex={0} aria-label={s.title}>
              <div className="mh-card-banner" style={{ background: 'var(--mh-gradient)', fontSize: '2.5rem' }}>{s.emoji}</div>
              <div className="mh-card-body">
                <div className="mh-card-title">{s.title}</div>
                <div className="mh-card-desc">{s.desc}</div>
                <span className="mh-badge mh-badge-violet">{s.badge}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div style={{ background: '#fef3c7', borderRadius: '14px', padding: '1rem', border: '1px solid #fde68a', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
        <AlertTriangle size={16} style={{ color: '#92400e', marginTop: '2px', flexShrink: 0 }} />
        <div style={{ fontSize: '0.75rem', color: '#92400e', lineHeight: 1.5 }}>
          <strong>Muhim eslatma:</strong> Bu modul terapiya yoki psixiatrik yordamning o'rnini bosmaydi. Bu o'z-o'ziga yordam resurslari va mutaxassislarga yo'naltirish xizmatidir. Har doim professional yordamga murojaat qiling.
        </div>
      </div>
    </div>
  );
}
