import { useTranslation } from 'react-i18next';
import type { TemplateField } from './documentsApi';

interface Props {
  field: TemplateField;
  value: string;
  error: string | null;
  prefilled: boolean;
  onChange: (value: string) => void;
}

/**
 * Renders a single template field as a labelled, keyboard-operable, ARIA-correct
 * input driven by the template's form_structure (text/textarea/select/number/date).
 */
export function FormField({ field, value, error, prefilled, onChange }: Props) {
  const { t } = useTranslation('documents');
  const inputId = `doc-field-${field.id}`;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const label = t(`fields.${field.id}`, { defaultValue: field.id });
  const invalid = Boolean(error);
  const describedBy = [error ? errorId : null, prefilled ? hintId : null].filter(Boolean).join(' ') || undefined;

  const common = {
    id: inputId,
    value,
    'aria-invalid': invalid,
    'aria-describedby': describedBy,
    'aria-required': field.required ?? false,
  } as const;

  return (
    <div className="doc-field-group">
      <label htmlFor={inputId}>
        {label}
        {field.required && <span className="doc-req" aria-hidden="true">*</span>}
      </label>

      {field.type === 'textarea' ? (
        <textarea
          {...common}
          className="doc-textarea"
          onChange={(e) => onChange(e.target.value)}
        />
      ) : field.type === 'select' ? (
        <select
          {...common}
          className="doc-select"
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">{t('common.selectPlaceholder')}</option>
          {(field.options ?? []).map((opt) => (
            <option key={opt} value={opt}>
              {t(`options.${field.id}.${opt}`, { defaultValue: opt })}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...common}
          className="doc-input"
          type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
          inputMode={field.type === 'number' ? 'numeric' : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {error && (
        <p id={errorId} className="doc-field-error" role="alert">
          {t(`errors.${error}`, { defaultValue: t('errors.invalid') })}
        </p>
      )}
      {prefilled && !error && (
        <p id={hintId} className="doc-field-hint">
          <span className="doc-prefill-tag">{t('fill.prefilled')}</span>
        </p>
      )}
    </div>
  );
}
