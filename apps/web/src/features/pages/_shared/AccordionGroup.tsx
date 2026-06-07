import { useState, useId } from 'react';
import { ChevronDown } from 'lucide-react';

export interface AccordionItem {
  question: string;
  answer: string | React.ReactNode;
}

interface AccordionGroupProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
}

export function AccordionGroup({ items, allowMultiple = false }: AccordionGroupProps) {
  const [openIndexes, setOpenIndexes] = useState<Set<number>>(new Set());
  const baseId = useId();

  function toggle(idx: number) {
    setOpenIndexes((prev) => {
      const next = new Set(allowMultiple ? prev : []);
      if (prev.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  }

  return (
    <div className="page-accordion" role="list">
      {items.map((item, idx) => {
        const isOpen = openIndexes.has(idx);
        const triggerId = `${baseId}-trigger-${idx}`;
        const contentId = `${baseId}-content-${idx}`;

        return (
          <div
            key={idx}
            className={`page-accordion__item ${isOpen ? 'page-accordion__item--open' : ''}`}
            role="listitem"
          >
            <button
              id={triggerId}
              className="page-accordion__trigger"
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              aria-controls={contentId}
            >
              <span>{item.question}</span>
              <ChevronDown size={20} className="page-accordion__chevron" aria-hidden="true" />
            </button>
            {isOpen && (
              <div
                id={contentId}
                className="page-accordion__content"
                role="region"
                aria-labelledby={triggerId}
              >
                {typeof item.answer === 'string' ? (
                  <p>{item.answer}</p>
                ) : (
                  item.answer
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
