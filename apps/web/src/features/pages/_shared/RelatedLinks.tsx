import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface RelatedLinkItem {
  to: string;
  label: string;
}

interface RelatedLinksProps {
  links: RelatedLinkItem[];
}

export function RelatedLinks({ links }: RelatedLinksProps) {
  const { t } = useTranslation('pages');

  if (links.length === 0) return null;

  return (
    <section className="page-related" aria-labelledby="related-heading">
      <div className="page-container">
        <h2 id="related-heading" className="page-related__heading">
          {t('related.heading', { defaultValue: "Bog'liq sahifalar" })}
        </h2>
        <div className="page-related__grid">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="page-related__link">
              <ArrowRight size={16} aria-hidden="true" />
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
