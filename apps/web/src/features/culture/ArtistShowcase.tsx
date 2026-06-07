/**
 * ArtistShowcase — PWD artist profiles
 */
import { ArrowLeft, Award, Star, ExternalLink } from 'lucide-react';

interface Props { onBack: () => void; }

const ARTISTS = [
  {
    name: "Nilufar Karimova", initials: "NK", form: "Rassomlik",
    disability: "Serebral falaj", bio: "Og'iz bilan rasm chizuvchi rassom. 50+ ko'rgazma qatnashchisi. Xalqaro mukofot sohibi.",
    works: 42, awards: 5, exhibitions: 12,
  },
  {
    name: "Sardor Aliyev", initials: "SA", form: "Haykaltaroshlik",
    disability: "Qo'l amputatsiyasi", bio: "Bir qo'l bilan loydan noyob haykaltaroshlik asarlari yaratadi. UNESCO tan olgan.",
    works: 28, awards: 3, exhibitions: 8,
  },
  {
    name: "Dilnoza Rashidova", initials: "DR", form: "Fotografiya",
    disability: "Ko'rish zaif", bio: "Xira ko'radigan fotograf. Nur va ranglarning nozik o'yinini his qilish orqali suratga oladi.",
    works: 120, awards: 7, exhibitions: 15,
  },
  {
    name: "Gulbahor Xolmatova", initials: "GX", form: "Kashtachilik",
    disability: "Oyoq falaji", bio: "An'anaviy o'zbek kashtachiligini zamonaviy san'at bilan uyg'unlashtiradi.",
    works: 65, awards: 4, exhibitions: 10,
  },
  {
    name: "Aziz Nurmatov", initials: "AN", form: "Digital Art",
    disability: "Orqa miya jarohati", bio: "Maxsus dastur yordamida og'iz bilan raqamli san'at asarlari yaratadi. NFT hamjamiyat asoschisi.",
    works: 200, awards: 2, exhibitions: 5,
  },
  {
    name: "Malika Saidova", initials: "MS", form: "Teatr san'ati",
    disability: "Eshitish zaif", bio: "Kar rejissyor va aktrisa. 'Jimjitlik Teatri' loyihasi asoschisi.",
    works: 15, awards: 6, exhibitions: 20,
  },
  {
    name: "Rustam Abdullayev", initials: "RA", form: "Musiqa asboblari",
    disability: "Qo'l harakati cheklangan", bio: "Yog'ochdan noyob musiqa asboblari yasaydi. Maxsus moslashtirilgan asboblar ixtirochisi.",
    works: 30, awards: 3, exhibitions: 7,
  },
  {
    name: "Shaxlo Umarova", initials: "SU", form: "Foto-jurnalistika",
    disability: "Aravachada harakatlanuvchi", bio: "Moslashtirilgan kamera jihozlari bilan tabiat va inson mavzuidagi foto-reportajlar.",
    works: 500, awards: 8, exhibitions: 18,
  },
];

export function ArtistShowcase({ onBack }: Props) {
  return (
    <div>
      <button className="cu-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <h1 className="cu-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🎨 IMKON rassomlar jamoasi
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        O'zbekistonlik nogiron ijodkorlarning ilhomlantiruvchi hikoyalari
      </p>

      <div className="cu-grid">
        {ARTISTS.map(a => (
          <div key={a.name} className="cu-artist-card" tabIndex={0} role="article" aria-label={a.name}>
            <div className="cu-artist-avatar">{a.initials}</div>
            <div className="cu-artist-name">{a.name}</div>
            <div className="cu-artist-form">{a.form}</div>
            <span className="cu-badge cu-badge-fuchsia" style={{ margin: '0 auto 0.5rem' }}>{a.disability}</span>
            <p style={{ fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.4, marginBottom: '0.75rem', textAlign: 'left' }}>{a.bio}</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', paddingTop: '0.5rem', borderTop: '1px solid #f3f4f6' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, color: '#111827' }}>{a.works}</div>
                <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>Asar</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, color: '#f59e0b' }}>{a.awards}</div>
                <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>Mukofot</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, color: '#4f46e5' }}>{a.exhibitions}</div>
                <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>Ko'rgazma</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
