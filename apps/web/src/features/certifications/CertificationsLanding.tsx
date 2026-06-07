/**
 * CertificationsLanding — overview of the IMKON certification scheme.
 *
 * Fixes the "tasdiqlaing" typo (now via i18n). Removes fabricated headline
 * metrics (the old "500+ certificates", "15+ programs", "100% compliant" tiles
 * were invented). The only count shown now is the REAL number of programs in the
 * catalogue (single source of truth) and the real number of categories — no
 * fake issuance totals. All copy is i18n (four locales) and uses theme tokens.
 */
import { useTranslation } from 'react-i18next';
import { ScanLine } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CATEGORIES, PROGRAMS, categoryCount } from './programCatalog';

interface Props {
  onGoPrograms: () => void;
  onGoRegistry: () => void;
  onGoVerify: () => void;
}

export function CertificationsLanding({ onGoPrograms, onGoRegistry, onGoVerify }: Props) {
  const { t } = useTranslation('certifications');

  // Real, catalogue-derived facts — not fabricated issuance metrics.
  const facts = [
    { num: String(PROGRAMS.length), label: t('landing.facts.programs') },
    { num: String(CATEGORIES.length), label: t('landing.facts.categories') },
  ];

  const process = t('landing.process.steps', { returnObjects: true });
  const steps = Array.isArray(process) ? (process as string[]) : [];

  const standards = t('landing.standards.items', { returnObjects: true });
  const standardItems = Array.isArray(standards) ? (standards as string[]) : [];

  return (
    <div>
      <header className="cert-hero">
        <div className="cert-hero-badge">{t('landing.heroBadge')}</div>
        <h1 className="cert-hero-title">{t('landing.heroTitle')}</h1>
        <p className="cert-hero-sub">{t('landing.heroSubtitle')}</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="cert-btn" onClick={onGoPrograms} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.35)' }}>
            {t('landing.ctaPrograms')}
          </button>
          <button className="cert-btn" onClick={onGoRegistry} style={{ background: 'rgba(255,255,255,0.12)', color: 'white', border: '1.5px solid rgba(255,255,255,0.25)' }}>
            {t('landing.ctaRegistry')}
          </button>
        </div>
      </header>

      {/* Real facts only */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
        {facts.map((f) => (
          <div key={f.label} style={{ background: 'var(--theme-surface)', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid var(--theme-border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--cert-700)' }}>{f.num}</div>
            <div style={{ fontSize: '0.68rem', color: 'var(--theme-text-muted)' }}>{f.label}</div>
          </div>
        ))}
      </div>

      {/* Certification categories (real catalogue) */}
      <section className="cert-section" aria-labelledby="cert-types-heading">
        <h2 id="cert-types-heading" className="cert-section-title">{t('landing.types.title')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
          {CATEGORIES.map((c) => (
            <button key={c.id} className="cert-card" onClick={onGoPrograms} style={{ textAlign: 'left' }}>
              <div style={{ height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cert-gradient)', fontSize: '1.8rem' }} aria-hidden="true">{c.emoji}</div>
              <div style={{ padding: '0.85rem' }}>
                <div style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: '0.2rem', color: 'var(--theme-text)' }}>{t(`categories.${c.labelKey}.label`)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-secondary)', lineHeight: 1.4, marginBottom: '0.4rem' }}>{t(`categories.${c.labelKey}.desc`)}</div>
                <span className="cert-badge cert-badge-purple">{t('landing.types.count', { count: categoryCount(c.id) })}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Process */}
      {steps.length > 0 && (
        <section className="cert-section" aria-labelledby="cert-process-heading">
          <h2 id="cert-process-heading" className="cert-section-title">{t('landing.process.title')}</h2>
          <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {steps.map((s, i) => (
              <li key={s} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', background: 'var(--theme-surface)', borderRadius: '12px', padding: '0.65rem', border: '1.5px solid var(--theme-border)', marginBottom: '0.3rem' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--cert-gradient)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, flexShrink: 0 }} aria-hidden="true">{i + 1}</div>
                <span style={{ fontSize: '0.82rem', color: 'var(--theme-text)' }}>{s}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* International alignment */}
      {standardItems.length > 0 && (
        <section className="cert-section" aria-labelledby="cert-standards-heading">
          <h2 id="cert-standards-heading" className="cert-section-title">{t('landing.standards.title')}</h2>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {standardItems.map((s) => (
              <span key={s} className="cert-badge cert-badge-gold">{s}</span>
            ))}
          </div>
        </section>
      )}

      <Button variant="outline" className="w-full" onClick={onGoVerify}>
        <ScanLine size={16} aria-hidden="true" /> {t('landing.verifyCta')}
      </Button>
    </div>
  );
}
