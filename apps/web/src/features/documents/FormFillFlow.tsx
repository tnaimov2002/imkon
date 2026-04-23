import { useState } from 'react';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
interface Props { onBack: () => void; templateId: string | null; }

const STEPS = ['Shablon', 'AI to\'ldirish', 'Tekshirish', 'Hujjatlar', 'Imzo', 'Yuborish'];

const AI_FIELDS = [
  { label: "To'liq ism", value: 'Toshmatov Anvar Karimovich', confidence: 98, source: 'Profil' },
  { label: 'Tug\'ilgan sana', value: '15.03.1985', confidence: 95, source: 'Profil' },
  { label: 'Passport raqami', value: 'AB 1234567', confidence: 92, source: 'Profil' },
  { label: 'Yashash manzili', value: "Toshkent sh., Yunusobod t., Bog'ishamol ko'ch., 42-uy, 15-xonadon", confidence: 88, source: 'Profil' },
  { label: 'Telefon', value: '+998 90 123 45 67', confidence: 99, source: 'Profil' },
  { label: 'VITEK raqami', value: '12/2023-456', confidence: 90, source: "Sog'liq moduli" },
  { label: 'Nogironlik guruhi', value: 'II guruh', confidence: 95, source: "Sog'liq moduli" },
  { label: 'Tashxis', value: 'Eshitish buzilishi (ikki tomonlama sensorineural)', confidence: 85, source: 'Tibbiy tarix' },
  { label: 'Oilaviy holat', value: 'Uylanmagan', confidence: 80, source: 'Profil' },
  { label: 'Ish joyi', value: "IMKON platformasi, dasturchi", confidence: 75, source: 'Ish moduli' },
];

export function FormFillFlow({ onBack, templateId }: Props) {
  const [step, setStep] = useState(0);
  const [editingField, setEditingField] = useState<number | null>(null);

  return (
    <div>
      <button className="doc-back" onClick={onBack}><ArrowLeft size={16} /> Ariza shablonlariga</button>
      <h1 className="doc-section-title" style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>📝 Arizani to'ldirish</h1>
      <p style={{ color: '#6b7280', fontSize: '0.78rem', marginBottom: '1rem' }}>AI yordamida avtomatik to'ldirish — {templateId || 'Tanlangan shablon'}</p>

      {/* Steps */}
      <div className="doc-stepper">
        {STEPS.map((s, i) => (
          <div key={s} className={`doc-step ${i < step ? 'done' : i === step ? 'active' : ''}`} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem', fontSize: '0.65rem', color: '#9ca3af' }}>
        {STEPS.map((s, i) => <span key={s} style={{ fontWeight: i === step ? 700 : 400, color: i === step ? '#4338ca' : '#9ca3af' }}>{s}</span>)}
      </div>

      {step === 0 && (
        <div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>📄 Tanlangan ariza</h3>
            <div style={{ fontSize: '0.85rem', color: '#111827', fontWeight: 600 }}>Nogironlik guruhini tasdiqlash arizasi</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.15rem' }}>VITEK · Rasmiy hujjat · ~30 kun</div>
          </div>
          <div style={{ background: '#eef2ff', borderRadius: '12px', padding: '0.75rem 1rem', fontSize: '0.78rem', color: '#4338ca', marginBottom: '1rem' }}>
            <Sparkles size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: '0.3rem' }} />
            AI profilingizdan 80%+ maydonlarni avtomatik to'ldiradi
          </div>
          <h3 style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.5rem' }}>📎 Kerakli hujjatlar</h3>
          {['Passport nusxasi', 'VITEK xulosasi', '3x4 rasm (2 dona)', 'Tibbiy karta ko\'chirma', 'Ish joyi ma\'lumotnomasi'].map(d => (
            <div key={d} style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.82rem', color: '#374151', marginBottom: '0.3rem' }}>
              <div style={{ width: 16, height: 16, borderRadius: 4, border: '1.5px solid #d1d5db' }} /> {d}
            </div>
          ))}
          <button className="doc-btn doc-btn-primary" onClick={() => setStep(1)} style={{ width: '100%', marginTop: '1rem' }}>🧠 AI to'ldirishni boshlash</button>
        </div>
      )}

      {step === 1 && (
        <div>
          <div style={{ background: '#eef2ff', borderRadius: '14px', padding: '1rem', marginBottom: '1rem', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🧠</div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#4338ca' }}>AI profilingizni tahlil qilmoqda...</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>Profil, tibbiy tarix va ish ma'lumotlaridan foydalanilmoqda</div>
          </div>
          <button className="doc-btn doc-btn-primary" onClick={() => setStep(2)} style={{ width: '100%' }}>✅ To'ldirish tayyor — tekshirish</button>
        </div>
      )}

      {step === 2 && (
        <div>
          <div style={{ background: '#d1fae5', borderRadius: '10px', padding: '0.5rem 0.75rem', fontSize: '0.75rem', color: '#065f46', marginBottom: '1rem', display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
            <Check size={14} /> AI {AI_FIELDS.length} ta maydonni to'ldirdi. Iltimos tekshiring va zarur o'zgarishlarni kiriting.
          </div>
          {AI_FIELDS.map((f, i) => (
            <div key={f.label} className="doc-field" onClick={() => setEditingField(i)} style={{ borderColor: f.confidence < 85 ? '#fde68a' : '#f3f4f6' }}>
              <div className="doc-field-label">{f.label}</div>
              <div className="doc-field-value">{f.value}</div>
              <div className="doc-field-ai">
                <Sparkles size={10} /> AI: {f.confidence}% ishonch · {f.source}
                {f.confidence < 85 && <span style={{ color: '#f59e0b', marginLeft: '0.3rem' }}>⚠️ Tekshiring</span>}
              </div>
            </div>
          ))}
          <button className="doc-btn doc-btn-primary" onClick={() => setStep(3)} style={{ width: '100%', marginTop: '0.5rem' }}>📎 Hujjatlar biriktirish</button>
        </div>
      )}

      {step === 3 && (
        <div>
          <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>📎 Hujjatlar biriktirish</h3>
          {[
            { name: 'Passport nusxasi', status: 'found', aiNote: 'Profildan topildi' },
            { name: 'VITEK xulosasi', status: 'found', aiNote: "Sog'liq modulidan" },
            { name: '3x4 rasm', status: 'missing', aiNote: 'Yuklanmagan' },
            { name: 'Tibbiy karta', status: 'found', aiNote: 'Tibbiy tarixdan' },
          ].map(d => (
            <div key={d.name} style={{ background: d.status === 'found' ? '#f0fdf4' : '#fff7ed', borderRadius: '12px', padding: '0.75rem 1rem', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span>{d.status === 'found' ? '✅' : '📤'}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{d.name}</div>
                <div style={{ fontSize: '0.7rem', color: '#6b7280' }}>{d.aiNote}</div>
              </div>
              {d.status === 'missing' && <button className="doc-btn doc-btn-outline" style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }}>Yuklash</button>}
            </div>
          ))}
          <button className="doc-btn doc-btn-primary" onClick={() => setStep(4)} style={{ width: '100%', marginTop: '0.75rem' }}>✍️ Imzo bosqichi</button>
        </div>
      )}

      {step === 4 && (
        <div>
          <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>✍️ Imzo</h3>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {[
              { emoji: '🖊️', name: 'Raqamli imzo (ekranda)', desc: 'Barmoq yoki sichqoncha bilan' },
              { emoji: '🔐', name: 'E-imzo (davlat)', desc: "O'zbekiston E-imzo tizimi" },
              { emoji: '🖨️', name: "Chop etib imzolash", desc: 'PDF chop etish va qo\'lda imzolash' },
            ].map(s => (
              <div key={s.name} className="doc-template">
                <span style={{ fontSize: '1.3rem' }}>{s.emoji}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{s.name}</div>
                  <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <button className="doc-btn doc-btn-primary" onClick={() => setStep(5)} style={{ width: '100%', marginTop: '0.75rem' }}>📤 Yuborish bosqichi</button>
        </div>
      )}

      {step === 5 && (
        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🎉</div>
          <h3 style={{ fontWeight: 800, fontSize: '1.1rem', color: '#111827', marginBottom: '0.25rem' }}>Ariza tayyor!</h3>
          <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Arizangizni quyidagi usullardan birida yuboring</p>
          <div style={{ display: 'grid', gap: '0.5rem', maxWidth: 400, margin: '0 auto' }}>
            <button className="doc-btn doc-btn-primary" style={{ width: '100%' }}>📤 Onlayn yuborish</button>
            <button className="doc-btn doc-btn-outline" style={{ width: '100%' }}>🖨️ PDF chop etish</button>
            <button className="doc-btn doc-btn-outline" style={{ width: '100%' }}>📧 Email orqali yuborish</button>
          </div>
        </div>
      )}
    </div>
  );
}
