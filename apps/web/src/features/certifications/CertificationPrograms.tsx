/**
 * CertificationPrograms — the published certification catalogue.
 *
 * Reads from the single source of truth (programCatalog.ts) instead of the
 * previously-duplicated inline list. Titles, descriptions, requirements and
 * category labels come from the `certifications` i18n namespace (all four
 * locales). Fees are honest: a program with feeUzs=0 renders a localized "Free"
 * label; positive fees render the real published amount. Selecting "Apply"
 * carries the program id into the application wizard.
 */
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { CATEGORIES, programsByCategory, formatFee } from './programCatalog';

interface Props {
  onBack: () => void;
  onApply: (programId: string) => void;
}

export function CertificationPrograms({ onBack, onApply }: Props) {
  const { t } = useTranslation('certifications');

  return (
    <div>
      <button className="cert-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="cert-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
        {t('programs.title')}
      </h1>

      {CATEGORIES.map((cat) => {
        const programs = programsByCategory(cat.id);
        return (
          <section key={cat.id} className="cert-section" aria-labelledby={`cert-cat-${cat.id}`}>
            <h2 id={`cert-cat-${cat.id}`} className="cert-section-title">
              <span aria-hidden="true">{cat.emoji}</span> {t(`categories.${cat.labelKey}.label`)}
            </h2>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {programs.map((p) => {
                const fee = formatFee(p.feeUzs);
                return (
                  <li
                    key={p.id}
                    style={{ background: 'var(--theme-surface)', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid var(--theme-border)', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}
                  >
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--theme-text)' }}>
                        {t(`programs.items.${p.titleKey}.title`)}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--theme-text-secondary)', marginBottom: '0.15rem' }}>
                        {t(`programs.items.${p.descKey}.desc`)}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--theme-text-muted)' }}>
                        📋 {t(`programs.items.${p.reqsKey}.reqs`)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: fee ? 'var(--cert-700)' : '#059669', marginBottom: '0.3rem' }}>
                        {fee ?? t('programs.free')}
                      </div>
                      <Button size="sm" onClick={() => onApply(p.id)}>
                        {t('programs.apply')}
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
