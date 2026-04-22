import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
interface Props { onBack: () => void; }

const BODY_PARTS = ['Bosh', 'Ko\'z', 'Quloq', 'Tomoq', 'Ko\'krak', 'Qorin', 'Bel', 'Oyoq', 'Qo\'l', 'Teri', 'Umumiy'];
const SYMPTOM_DB: Record<string, string[]> = {
  'Bosh': ['Bosh og\'rig\'i', 'Bosh aylanishi', 'Esdan chiqish', 'Konsentratsiya qiyinligi'],
  'Ko\'z': ['Ko\'rish buzilishi', 'Ko\'z og\'rig\'i', 'Ko\'z qizarishi', 'Qo\'sh ko\'rish'],
  'Quloq': ['Eshitish pasayishi', 'Quloq og\'rig\'i', 'Tinnitus', 'Muvozanat buzilishi'],
  'Tomoq': ['Tomoq og\'rig\'i', 'Yutish qiyinligi', 'Ovoz o\'zgarishi', 'Yo\'tal'],
  'Qorin': ['Qorin og\'rig\'i', 'Ko\'ngil aynishi', 'Ich ketishi', 'Qalich', 'Ich qotishi'],
  'Umumiy': ['Charchoq', 'Isitma', 'Terlash', 'Vazn o\'zgarishi', 'Ishtaha yo\'qolishi'],
};

export function SymptomChecker({ onBack }: Props) {
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);

  const toggleSymptom = (s: string) => setSelectedSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  return (
    <div>
      <button className="ph-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="ph-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🩺 AI Simptom tekshiruvi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>Belgilaringizni tanlang — AI ehtimoliy sabablarni aniqlasin</p>

      <div style={{ background: '#fff7ed', borderRadius: '10px', padding: '0.5rem 0.75rem', fontSize: '0.72rem', color: '#9a3412', marginBottom: '1rem' }}>⚕️ Bu vosita shifokor maslahatini almashtirmaydi</div>

      {!showResult ? (
        <>
          <div className="ph-section">
            <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>1️⃣ Tana qismini tanlang</h3>
            <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
              {BODY_PARTS.map(p => (
                <button key={p} onClick={() => setSelectedPart(p)} style={{ background: selectedPart === p ? 'var(--ph-gradient)' : '#f8fafc', color: selectedPart === p ? 'white' : '#374151', border: selectedPart === p ? 'none' : '1px solid #e5e7eb', borderRadius: '10px', padding: '0.4rem 0.75rem', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>{p}</button>
              ))}
            </div>
          </div>

          {selectedPart && SYMPTOM_DB[selectedPart] && (
            <div className="ph-section">
              <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>2️⃣ Belgilarni tanlang</h3>
              <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                {SYMPTOM_DB[selectedPart].map(s => (
                  <button key={s} onClick={() => toggleSymptom(s)} style={{ background: selectedSymptoms.includes(s) ? '#ffe4e6' : '#f8fafc', color: selectedSymptoms.includes(s) ? '#be123c' : '#374151', border: `1.5px solid ${selectedSymptoms.includes(s) ? '#fda4af' : '#e5e7eb'}`, borderRadius: '10px', padding: '0.4rem 0.75rem', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>{selectedSymptoms.includes(s) ? '✓ ' : ''}{s}</button>
                ))}
              </div>
            </div>
          )}

          {selectedSymptoms.length > 0 && (
            <button className="ph-btn ph-btn-primary" onClick={() => setShowResult(true)} style={{ width: '100%' }}>🧠 AI tahlilni boshlash ({selectedSymptoms.length} belgi tanlandi)</button>
          )}
        </>
      ) : (
        <div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>🧠 AI tahlil natijasi</h3>
            {[
              { prob: 45, name: 'Stress bosh og\'rig\'i', severity: 'Past', action: 'Dam olish, suv ichish' },
              { prob: 30, name: 'Migren', severity: "O'rta", action: 'Shifokorga murojaat' },
              { prob: 15, name: 'Sinusit', severity: "O'rta", action: 'LOR shifokoriga borish' },
              { prob: 10, name: 'Boshqa sabablar', severity: 'Noaniq', action: 'To\'liq tekshirish' },
            ].map(r => (
              <div key={r.name} style={{ marginBottom: '0.6rem', background: '#f8fafc', borderRadius: '10px', padding: '0.6rem 0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{r.name}</span>
                  <span className="ph-badge ph-badge-rose">{r.prob}%</span>
                </div>
                <div style={{ height: 4, background: '#e5e7eb', borderRadius: 2, overflow: 'hidden', marginBottom: '0.2rem' }}><div style={{ height: '100%', width: `${r.prob}%`, background: 'var(--ph-gradient)', borderRadius: 2 }} /></div>
                <div style={{ fontSize: '0.7rem', color: '#6b7280' }}>Og'irlik: {r.severity} · {r.action}</div>
              </div>
            ))}
          </div>
          <button className="ph-btn ph-btn-outline" onClick={() => { setShowResult(false); setSelectedSymptoms([]); setSelectedPart(null); }} style={{ width: '100%' }}>🔄 Qaytadan tekshirish</button>
        </div>
      )}
    </div>
  );
}
