import { Phone, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
  onGoAssess: () => void; onGoLearn: () => void; onGoTools: () => void;
  onGoTherapy: () => void; onGoGroups: () => void; onGoCrisis: () => void;
  onGoFamily: () => void; onGoJourney: () => void;
}

export function MentalHealthLanding({ onGoAssess, onGoLearn, onGoTools, onGoTherapy, onGoGroups, onGoCrisis, onGoFamily, onGoJourney }: Props) {
  const { t } = useTranslation('mental-health');

  const feelings = [
    { key: 'bad', emoji: '😔', label: 'Yomon his qilyapman', desc: 'Hozir yengillashtirish vositalari', handler: onGoTools, color: '#fef3c7' },
    { key: 'help', emoji: '🤝', label: 'Yordamga muhtojman', desc: "Resurslar va yo'naltirish", handler: onGoTherapy, color: '#dbeafe' },
    { key: 'learn', emoji: '📖', label: "O'rganmoqchiman", desc: 'Ruhiy salomatlik haqida', handler: onGoLearn, color: '#d1fae5' },
    { key: 'pro', emoji: '👩‍⚕️', label: 'Mutaxassis kerak', desc: 'Psixolog/psixiatr topish', handler: onGoTherapy, color: '#ede9fe' },
  ];

  const sections = [
    { emoji: '📋', title: t('assess'), desc: 'PHQ-9, GAD-7 va boshqa skrining testlari', handler: onGoAssess },
    { emoji: '🧠', title: t('learn'), desc: 'Depressiya, anxiyete, travma va boshqa mavzular', handler: onGoLearn },
    { emoji: '🧘', title: t('tools'), desc: 'Meditatsiya, nafas, CBT vositalari, kundalik', handler: onGoTools },
    { emoji: '👩‍⚕️', title: t('therapy'), desc: 'Psixologlar va psixiatrlar katalogi', handler: onGoTherapy },
    { emoji: '👥', title: t('groups'), desc: "Tengdoshlar bilan birga yordam", handler: onGoGroups },
    { emoji: '👪', title: t('family'), desc: "Oila a'zolari uchun alohida resurslar", handler: onGoFamily },
    { emoji: '📊', title: t('journey'), desc: 'Kayfiyat, terapiya, dori kuzatuvi', handler: onGoJourney },
    { emoji: '🆘', title: t('crisis'), desc: '24/7 yordam liniyalari va xavfsizlik rejasi', handler: onGoCrisis },
  ];

  return (
    <div>
      {/* Crisis bar — ALWAYS visible (persistent landmark, not a live region) */}
      <section className="mh-crisis-bar" aria-label={t('crisisBar.regionLabel')}>
        <span>{t('crisisBar.label')}</span>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <a href="tel:1187" className="mh-crisis-btn"><Phone size={14} aria-hidden="true" /> {t('crisisBar.line')}</a>
          <a href="tel:103" className="mh-crisis-btn"><Phone size={14} aria-hidden="true" /> {t('crisisBar.ambulance')}</a>
          <button className="mh-crisis-btn" onClick={onGoCrisis}>{t('crisisBar.more')}</button>
        </div>
      </section>

      <div className="mh-hero">
        <div className="mh-hero-badge">🧠 IMKON Ruhiy Salomatlik</div>
        <h1 className="mh-hero-title">Bu yerda siz yolg'iz emassiz 💜</h1>
        <p className="mh-hero-sub">Ruhiy salomatlik — jismoniy salomatlik kabi muhim. Bu yerda siz yordam, qo'llab-quvvatlash va vositalar topasiz. Har bir qadam muhim.</p>
      </div>

      {/* Quick feelings */}
      <div className="mh-section">
        <h2 className="mh-section-title">Hozir o'zingizni qanday his qilyapsiz?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
          {feelings.map((f) => (
            <button key={f.key} className="mh-card" onClick={f.handler} style={{ padding: '1.25rem', textAlign: 'center', background: f.color }} aria-label={f.label}>
              <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }} aria-hidden="true">{f.emoji}</div>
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
          {sections.map((s) => (
            <button key={s.title} className="mh-card" onClick={s.handler} aria-label={s.title}>
              <div className="mh-card-banner" style={{ background: 'var(--mh-gradient)', fontSize: '2.5rem' }} aria-hidden="true">{s.emoji}</div>
              <div className="mh-card-body">
                <div className="mh-card-title">{s.title}</div>
                <div className="mh-card-desc">{s.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div style={{ background: '#fef3c7', borderRadius: '14px', padding: '1rem', border: '1px solid #fde68a', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
        <AlertTriangle size={16} style={{ color: '#92400e', marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
        <div style={{ fontSize: '0.75rem', color: '#92400e', lineHeight: 1.5 }}>
          <strong>Muhim eslatma:</strong> Bu modul terapiya yoki psixiatrik yordamning o'rnini bosmaydi. Bu o'z-o'ziga yordam resurslari va mutaxassislarga yo'naltirish xizmatidir. Har doim professional yordamga murojaat qiling.
        </div>
      </div>
    </div>
  );
}
