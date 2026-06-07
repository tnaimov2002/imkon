import { Link } from 'react-router-dom';
import { MessageCircle, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function ContactCTA() {
  const { t } = useTranslation('pages');

  return (
    <section className="page-contact-cta" aria-labelledby="contact-cta-heading">
      <div className="page-container">
        <MessageCircle size={32} aria-hidden="true" style={{ margin: '0 auto 16px', display: 'block', opacity: 0.8 }} />
        <h2 id="contact-cta-heading" className="page-contact-cta__heading">
          {t('contact_cta.heading', { defaultValue: "Savollaringiz bormi?" })}
        </h2>
        <p className="page-contact-cta__sub">
          {t('contact_cta.sub', { defaultValue: "Biz bilan bog'laning — javob berish uchun doimo tayyormiz" })}
        </p>
        <Link
          to="/contact"
          className="landing-btn landing-btn--primary landing-btn--lg"
          style={{ background: '#ffffff', color: '#1e40af' }}
        >
          {t('contact_cta.button', { defaultValue: "Bog'lanish" })}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
