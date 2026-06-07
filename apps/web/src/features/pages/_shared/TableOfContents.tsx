import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface TOCItem {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  contentSelector?: string;
}

export function TableOfContents({ contentSelector = '.page-legal-content' }: TableOfContentsProps) {
  const { t } = useTranslation('pages');
  const [items, setItems] = useState<TOCItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    const content = document.querySelector(contentSelector);
    if (!content) return;

    const headings = content.querySelectorAll('h2[id], h3[id]');
    const tocItems: TOCItem[] = Array.from(headings).map((h) => ({
      id: h.id,
      text: h.textContent ?? '',
      level: parseInt(h.tagName.charAt(1), 10),
    }));
    setItems(tocItems);
  }, [contentSelector]);

  useEffect(() => {
    if (items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries.find((e) => e.isIntersecting);
        if (visibleEntry) {
          setActiveId(visibleEntry.target.id);
        }
      },
      { rootMargin: '-100px 0px -60% 0px', threshold: 0 }
    );

    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav className="page-toc" aria-label={t('toc.label', { defaultValue: "Mundarija" })}>
      <p className="page-toc__title">{t('toc.title', { defaultValue: "Mundarija" })}</p>
      <ul className="page-toc__list" role="list">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={`page-toc__link ${activeId === item.id ? 'page-toc__link--active' : ''}`}
              style={{ paddingLeft: item.level === 3 ? '32px' : '16px' }}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
