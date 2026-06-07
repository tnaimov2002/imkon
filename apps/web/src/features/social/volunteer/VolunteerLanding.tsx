import { HandHeart, Heart, ArrowLeft } from 'lucide-react';
import '../social.css';

interface Props {
  onRequestHelp: () => void;
  onVolunteer: () => void;
  onBack: () => void;
}

export function VolunteerLanding({ onRequestHelp, onVolunteer, onBack }: Props) {
  return (
    <div className="soc-landing">
      <div style={{ marginBottom: '1rem' }}>
        <button className="soc-types__back" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft style={{ width: 18, height: 18 }} />
        </button>
      </div>

      <h1 className="soc-landing__title">Ko'ngilli yordam</h1>
      <p className="soc-landing__subtitle">
        Yordam so'rang yoki ko'ngilli sifatida boshqalarga yordam bering
      </p>

      <div className="soc-landing__split">
        {/* Request help */}
        <div
          className="soc-path-card soc-path-card--request"
          role="button"
          tabIndex={0}
          onClick={onRequestHelp}
          onKeyDown={(e) => e.key === 'Enter' && onRequestHelp()}
        >
          <div className="soc-path-card__icon">
            <HandHeart />
          </div>
          <div className="soc-path-card__title">Yordam so'rayman</div>
          <div className="soc-path-card__desc">
            Transport, xarid, hamrohlik yoki boshqa turdagi yordam uchun so'rov yuboring
          </div>
        </div>

        {/* Become volunteer */}
        <div
          className="soc-path-card soc-path-card--volunteer"
          role="button"
          tabIndex={0}
          onClick={onVolunteer}
          onKeyDown={(e) => e.key === 'Enter' && onVolunteer()}
        >
          <div className="soc-path-card__icon">
            <Heart />
          </div>
          <div className="soc-path-card__title">Ko'ngilli bo'laman</div>
          <div className="soc-path-card__desc">
            O'z vaqtingiz va ko'nikmalaringiz bilan boshqalarga yordam bering
          </div>
        </div>
      </div>

      {/* Information block */}
      <div style={{
        background: '#fffbeb', border: '1px solid #fef3c7',
        borderRadius: '12px', padding: '1rem 1.25rem',
        fontSize: '0.8125rem', color: '#92400e', lineHeight: 1.6,
      }}>
        <strong>🛡️ Xavfsizlik:</strong> Barcha ko'ngillilar tekshiruvdan o'tkaziladi.
        Shaxsiy ma'lumotlaringiz ko'ngilli tomonidan faqat siz tasdiqlangandan keyin ko'rinadi.
        Uchrashuv paytida "Ishonchli shaxs" funksiyasi orqali yaqinlaringizga joylashuvingizni yuborishingiz mumkin.
      </div>
    </div>
  );
}
