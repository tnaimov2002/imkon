import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, Phone, Mail } from 'lucide-react';

// TODO: Migrate external photo URL to Supabase Storage
// Current: https://i.ibb.co/mrBk8SGv/06-01.jpg (external, may break)
// Target: Supabase Storage public bucket "team/tolqinjon-naimov.jpg"
const PHOTO_URL = 'https://i.ibb.co/mrBk8SGv/06-01.jpg';
const DEV_NAME = "To'lqinjon Naimov";
const DEV_PHONE = '+998 90 412 50 00';
const DEV_PHONE_TEL = '+998904125000';
const DEV_EMAIL = 'tnaimov2002@gmail.com';
const DEV_TELEGRAM = '@Tolqinjon_naimov';
const DEV_TELEGRAM_URL = 'https://t.me/Tolqinjon_naimov';

interface DeveloperContactCardProps {
  variant: 'full' | 'compact';
}

export function DeveloperContactCard({ variant }: DeveloperContactCardProps) {
  const { t } = useTranslation('landing');
  const [imgError, setImgError] = useState(false);

  const photoAlt = t('developer_contact.photo_alt');

  const AvatarFallback = ({ size }: { size: number }) => (
    <div
      style={{
        width: size, height: size,
        borderRadius: variant === 'compact' ? '50%' : '16px',
        background: 'linear-gradient(135deg, #0050b3, #003d80)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#fff', fontSize: size * 0.35, fontWeight: 700,
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      TN
    </div>
  );

  const Photo = ({ size }: { size: number }) =>
    imgError ? (
      <AvatarFallback size={size} />
    ) : (
      <img
        src={PHOTO_URL}
        alt={photoAlt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        style={{
          width: size, height: size, objectFit: 'cover',
          borderRadius: variant === 'compact' ? '50%' : '16px',
          flexShrink: 0,
        }}
      />
    );

  /* ── COMPACT variant (footer) ── */
  if (variant === 'compact') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Photo size={64} />
          <div>
            <p style={{ fontWeight: 600, fontSize: '0.9375rem', margin: 0, color: 'rgba(255,255,255,.95)' }}>
              {DEV_NAME}
            </p>
            <p style={{ fontSize: '0.75rem', margin: '2px 0 0', color: 'rgba(255,255,255,.6)' }}>
              {t('developer_contact.role')}
            </p>
          </div>
        </div>
        <a
          href={DEV_TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('developer_contact.telegram_aria_label')}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: '#0088cc', color: '#fff', padding: '8px 16px',
            borderRadius: '8px', fontSize: '0.8125rem', fontWeight: 600,
            textDecoration: 'none', transition: 'opacity 0.2s',
            minHeight: '44px',
          }}
        >
          <Send size={14} aria-hidden="true" />
          {t('developer_contact.telegram_button')}
          <span className="sr-only"> (yangi oynada ochiladi)</span>
        </a>
        <div style={{ display: 'flex', gap: '16px' }}>
          <a
            href={`tel:${DEV_PHONE_TEL}`}
            aria-label={t('developer_contact.phone_aria_label')}
            style={{ color: 'rgba(255,255,255,.7)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', textDecoration: 'none', minHeight: '44px' }}
          >
            <Phone size={14} aria-hidden="true" />
            {DEV_PHONE}
          </a>
          <a
            href={`mailto:${DEV_EMAIL}`}
            aria-label={t('developer_contact.email_aria_label')}
            style={{ color: 'rgba(255,255,255,.7)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', textDecoration: 'none', minHeight: '44px' }}
          >
            <Mail size={14} aria-hidden="true" />
            Email
          </a>
        </div>
      </div>
    );
  }

  /* ── FULL variant (/contact page) ── */
  return (
    <section aria-labelledby="developer-heading" style={{ padding: '0' }}>
      <div style={{
        background: '#fff', border: '1px solid #e5e7eb', borderRadius: '16px',
        padding: '32px', boxShadow: '0 1px 3px rgba(0,0,0,.06)',
      }}>
        <h2
          id="developer-heading"
          style={{
            fontFamily: 'var(--page-font-heading, inherit)', fontWeight: 700,
            fontSize: '1.375rem', margin: '0 0 4px', color: '#111827',
          }}
        >
          {t('developer_contact.heading')}
        </h2>
        <p style={{ color: '#6b7280', fontSize: '0.9375rem', margin: '0 0 24px' }}>
          {t('developer_contact.subtitle')}
        </p>

        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
          {/* Photo */}
          <Photo size={200} />

          {/* Info */}
          <div style={{ flex: 1, minWidth: '240px' }}>
            <h3 style={{ fontWeight: 700, fontSize: '1.25rem', margin: '0 0 4px', color: '#111827' }}>
              {DEV_NAME}
            </h3>
            <p style={{ color: '#0050b3', fontWeight: 500, fontSize: '0.9375rem', margin: '0 0 16px' }}>
              {t('developer_contact.role')}
            </p>
            <p style={{ color: '#4b5563', fontSize: '0.9375rem', lineHeight: 1.7, margin: '0 0 24px' }}>
              {t('developer_contact.bio')}
            </p>

            {/* Primary CTA */}
            <a
              href={DEV_TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('developer_contact.telegram_aria_label')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                background: '#0088cc', color: '#fff', padding: '12px 24px',
                borderRadius: '10px', fontSize: '0.9375rem', fontWeight: 600,
                textDecoration: 'none', transition: 'opacity 0.2s',
                minHeight: '48px',
              }}
            >
              <Send size={16} aria-hidden="true" />
              {t('developer_contact.telegram_button')}
              <span className="sr-only"> (yangi oynada ochiladi)</span>
            </a>

            {/* Secondary contacts */}
            <div style={{ display: 'flex', gap: '24px', marginTop: '16px', flexWrap: 'wrap' }}>
              <a
                href={`tel:${DEV_PHONE_TEL}`}
                aria-label={t('developer_contact.phone_aria_label')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  color: '#4b5563', fontSize: '0.9375rem', textDecoration: 'none',
                  minHeight: '44px',
                }}
              >
                <Phone size={16} style={{ color: '#0050b3' }} aria-hidden="true" />
                {DEV_PHONE}
              </a>
              <a
                href={`mailto:${DEV_EMAIL}`}
                aria-label={t('developer_contact.email_aria_label')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  color: '#4b5563', fontSize: '0.9375rem', textDecoration: 'none',
                  minHeight: '44px',
                }}
              >
                <Mail size={16} style={{ color: '#0050b3' }} aria-hidden="true" />
                {DEV_EMAIL}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
