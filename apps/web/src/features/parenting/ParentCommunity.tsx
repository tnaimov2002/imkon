import { ArrowLeft, Users, MessageCircle, Calendar, Globe } from 'lucide-react';

interface Props { onBack: () => void; }

const COMMUNITIES = [
  { emoji: '👨‍🦽', name: "Nogironligi bor ota-onalar", members: 340, posts: 1200, desc: "Barcha nogironlik turlari bo'yicha ota-onalar jamoasi", active: true },
  { emoji: '👶', name: "Autizm ota-onalari", members: 180, posts: 850, desc: "Autizmli bolalar ota-onalari uchun maxsus guruh", active: true },
  { emoji: '👩‍🦯', name: "Ko'r ota-onalar guruhi", members: 65, posts: 220, desc: "Ko'rish qobiliyati cheklangan ota-onalar tajribasi", active: true },
  { emoji: '♿', name: "Aravachadagi ota-onalar", members: 95, posts: 380, desc: "Harakatlanish cheklangan ota-onalar jamoasi", active: true },
  { emoji: '👩‍👧', name: "Yolg'iz ota-onalar", members: 120, posts: 530, desc: "Nogironligi bor yolg'iz ota-onalar uchun", active: true },
  { emoji: '👴', name: "Buvi-bobolar guruhi", members: 45, posts: 150, desc: "Nogironligi bor nevaralar buvi-bobilari uchun", active: true },
  { emoji: '🏳️‍🌈', name: "LGBTQ+ ota-onalar", members: 30, posts: 90, desc: "LGBTQ+ nogironligi bor ota-onalar uchun xavfsiz joy", active: true },
  { emoji: '🤱', name: "Homiladorlik va tug'ruq", members: 55, posts: 210, desc: "Nogironligi bor homilador va yangi onalar", active: true },
];

const MEETUPS = [
  { emoji: '💻', title: "Oylik virtual uchrashuv", date: "Har oyning 1-shanbasida", time: "20:00", type: "Zoom", participants: 30 },
  { emoji: '☕', title: "Toshkent ota-onalar kafelari", date: "Har 2 haftada", time: "10:00", type: "Yuzma-yuz", participants: 15 },
  { emoji: '🎯', title: "Mavzuli vebinar", date: "Har oyda 2 marta", time: "19:00", type: "Online", participants: 50 },
];

export function ParentCommunity({ onBack }: Props) {
  return (
    <div>
      <button className="pr-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="pr-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.25rem' }}>👥 Ota-onalar hamjamiyati</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Bir-birini tushunadigan, qo'llab-quvvatlaydigan ota-onalar guruhlari</p>

      <div className="pr-section">
        <h2 className="pr-section-title">🏘️ Guruhlar</h2>
        <div className="pr-grid">
          {COMMUNITIES.map(c => (
            <div key={c.name} className="pr-community-card" tabIndex={0} role="article" aria-label={c.name}>
              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--pr-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>{c.emoji}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{c.name}</div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{c.desc}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.75rem' }}>
                <span><Users size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {c.members} a'zo</span>
                <span><MessageCircle size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {c.posts} xabar</span>
              </div>
              <button className="pr-btn pr-btn-primary" style={{ width: '100%', fontSize: '0.8rem' }}>Qo'shilish</button>
            </div>
          ))}
        </div>
      </div>

      <div className="pr-section">
        <h2 className="pr-section-title">📅 Uchrashuvlar</h2>
        {MEETUPS.map(m => (
          <div key={m.title} className="pr-topic-row" tabIndex={0}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, #fecdd3, #ede9fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>{m.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{m.title}</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}><Calendar size={11} style={{ display: 'inline', verticalAlign: '-2px' }} /> {m.date} · {m.time} · {m.type} · {m.participants} ishtirokchi</div>
            </div>
            <button className="pr-btn pr-btn-outline" style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}>Ro'yxatdan o'tish</button>
          </div>
        ))}
      </div>

      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.5rem' }}>🔒 Hamjamiyat qoidalari</h3>
        <ul style={{ fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.8, margin: 0, paddingLeft: '1.2rem' }}>
          <li>Hurmat va empatiya — har doim</li>
          <li>Maxfiylik — boshqa a'zolar haqida tashqarida gapirmaslik</li>
          <li>Anonim yozish mumkin</li>
          <li>Tibbiy maslahat berish taqiqlangan — faqat tajriba ulashish</li>
          <li>Moderatorlar xavfsizlikni ta'minlaydi</li>
        </ul>
      </div>
    </div>
  );
}
