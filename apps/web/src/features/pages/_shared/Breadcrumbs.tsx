import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  const { t } = useTranslation();

  return (
    <nav className="page-breadcrumbs" aria-label="Breadcrumb">
      <ol className="page-breadcrumbs__list">
        <li className="page-breadcrumbs__item">
          <Link to="/" className="page-breadcrumbs__link" aria-label={t('nav.home')}>
            <Home size={14} aria-hidden="true" />
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={idx} className="page-breadcrumbs__item">
              <ChevronRight size={12} className="page-breadcrumbs__separator" aria-hidden="true" />
              {isLast || !item.to ? (
                <span className="page-breadcrumbs__current" aria-current="page">
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="page-breadcrumbs__link">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
