import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; onApply: () => void; }
export function CertificationPrograms({ onBack, onApply }: Props) {
  const programs = [
    { cat: '♿ PWD shaxslar uchun', items: [
      { title: "Self-Advocacy Certified", desc: "Huquqlar va himoya bo'yicha ta'lim tugallangan", reqs: 'Academy kurs + imtihon', fee: 'Bepul' },
      { title: "Digital Skills Certified", desc: "Raqamli kompetensiya tasdiqlangan", reqs: 'Academy kurs + portfolio', fee: 'Bepul' },
      { title: "Entrepreneurship Certified", desc: "Biznes ko'nikmalari tasdiqlangan", reqs: 'Academy kurs + biznes reja', fee: '50,000 UZS' },
      { title: "Mental Resilience Certified", desc: "Ruhiy chidamlilik ko'nikmalari", reqs: 'Academy kurs + amaliyot', fee: 'Bepul' },
      { title: "Community Ambassador", desc: "IMKON hamjamiyat yetakchisi", reqs: '6 oy faollik + tavsiyalar', fee: 'Bepul' },
    ]},
    { cat: '👨‍⚕️ Mutaxassislar uchun', items: [
      { title: "Disability Rights Specialist", desc: "Huquqshunos — nogironlik huquqi mutaxassisi", reqs: 'Litsenziya + kurs + 100 soat + imtihon', fee: '500,000 UZS' },
      { title: "Disability-Competent Physician", desc: "Shifokor — PWD kompetensiya", reqs: 'Tibbiy litsenziya + kurs + imtihon', fee: '500,000 UZS' },
      { title: "Inclusive Educator", desc: "O'qituvchi — inklyuziv ta'lim", reqs: 'Pedagogik diplom + kurs + portfolio', fee: '300,000 UZS' },
      { title: "Sign Language Interpreter", desc: "Imo-ishora tili tarjimoni", reqs: 'Kurs + amaliy imtihon + 200 soat', fee: '400,000 UZS' },
      { title: "PWD Career Counselor", desc: "Karyera maslahatchi — PWD yo'nalishi", reqs: 'Kurs + 50 konsultatsiya + imtihon', fee: '300,000 UZS' },
      { title: "Accessible Tour Guide", desc: "Accessible sayohat gidi", reqs: 'Kurs + amaliy + imtihon', fee: '200,000 UZS' },
    ]},
    { cat: '🏢 Tashkilotlar uchun', items: [
      { title: "Inclusive Employer", desc: "Inklyuziv ish beruvchi (Bronza→Oltin→Platina)", reqs: 'Audit + trening + kvota + intervyu', fee: '2,000,000 UZS' },
      { title: "Accessible Venue", desc: "Accessible joy (Asosiy→Namunali)", reqs: 'Fizik audit + raqamli audit', fee: '1,500,000 UZS' },
      { title: "Accessible Healthcare", desc: "Accessible tibbiy muassasa", reqs: 'Xodimlar trengi + audit + intervyu', fee: '2,000,000 UZS' },
      { title: "Inclusive Educational Institution", desc: "Inklyuziv ta'lim muassasasi", reqs: 'IEP tizimi + xodimlar + audit', fee: '1,500,000 UZS' },
      { title: "Disability-Friendly Business", desc: "Restoran/mehmonxona/do'kon", reqs: 'Fizik + xizmat + raqamli audit', fee: '1,000,000 UZS' },
    ]}
  ];
  return (<div><button className="cert-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="cert-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📋 Sertifikatsiya dasturlari</h1>
    {programs.map(p => (<div key={p.cat} className="cert-section">
      <h2 className="cert-section-title">{p.cat}</h2>
      {p.items.map(i => (
        <div key={i.title} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{i.title}</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.15rem' }}>{i.desc}</div>
            <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>📋 {i.reqs}</div></div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}><div style={{ fontSize: '0.72rem', fontWeight: 700, color: i.fee === 'Bepul' ? '#059669' : '#7e22ce' }}>{i.fee}</div>
            <button onClick={onApply} className="cert-btn cert-btn-primary" style={{ fontSize: '0.68rem', padding: '0.2rem 0.5rem', marginTop: '0.2rem' }}>Ariza</button></div>
        </div>))}
    </div>))}
  </div>);
}
