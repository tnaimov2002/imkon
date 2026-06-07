/**
 * WidgetLivePreview — renders a REAL in-page preview of a widget using live
 * public data (vacancies/events/courses/campaigns) fetched via embedWidgetsApi.
 * The accessibility-checker has no list data, so it shows a static, honest
 * representation of the interactive tool. Skeleton / error / empty states are
 * all explicit; nothing is fabricated.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, AlertCircle, Accessibility } from 'lucide-react';
import {
  fetchPreviewItems, type WidgetType, type WidgetConfig, type PreviewItem,
} from './embedWidgetsApi';

interface WidgetLivePreviewProps {
  widgetType: WidgetType;
  config: WidgetConfig;
}

export function WidgetLivePreview({ widgetType, config }: WidgetLivePreviewProps) {
  const { t } = useTranslation('embed-widgets');
  const [items, setItems] = useState<PreviewItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDark = config.theme === 'dark';

  useEffect(() => {
    if (widgetType === 'accessibility-checker') {
      setItems([]);
      setError(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchPreviewItems(widgetType, config)
      .then((rows) => {
        if (cancelled) return;
        setItems(rows);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : t('preview.error'));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [widgetType, config, t]);

  const surfaceStyle: CSSProperties = {
    background: isDark ? '#1f2937' : '#ffffff',
    color: isDark ? '#f9fafb' : '#111827',
    border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
  };
  const mutedColor = isDark ? '#9ca3af' : '#6b7280';

  const title = config.title?.trim() || t(`types.${widgetType}.name`);

  if (widgetType === 'accessibility-checker') {
    return (
      <div className="ew-preview-frame" style={surfaceStyle}>
        <div className="ew-preview-header" style={{ borderColor: isDark ? '#374151' : '#f3f4f6' }}>
          <Accessibility className="h-4 w-4" aria-hidden="true" style={{ color: 'var(--theme-primary, #0050b3)' }} />
          <span className="ew-preview-title">{title}</span>
        </div>
        <div className="ew-preview-body">
          <p style={{ color: mutedColor, fontSize: 13, margin: '0 0 12px' }}>
            {t('preview.accessibilityChecker')}
          </p>
          <button type="button" className="ew-preview-cta" disabled aria-disabled="true">
            {t('preview.accessibilityCta')}
          </button>
          <p style={{ color: mutedColor, fontSize: 11, marginTop: 8 }}>
            {t('preview.interactiveNote')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="ew-preview-frame" style={surfaceStyle}>
      <div className="ew-preview-header" style={{ borderColor: isDark ? '#374151' : '#f3f4f6' }}>
        <span className="ew-preview-title">{title}</span>
      </div>
      <div className="ew-preview-body" aria-live="polite">
        {loading ? (
          <div className="ew-preview-state" role="status">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span style={{ color: mutedColor, fontSize: 13 }}>{t('preview.loading')}</span>
          </div>
        ) : error ? (
          <div className="ew-preview-state" role="alert">
            <AlertCircle className="h-5 w-5 text-red-500" aria-hidden="true" />
            <span style={{ color: mutedColor, fontSize: 13 }}>{t('preview.error')}</span>
          </div>
        ) : items.length === 0 ? (
          <div className="ew-preview-state">
            <span style={{ color: mutedColor, fontSize: 13 }}>{t('preview.empty')}</span>
          </div>
        ) : (
          <ul className="ew-preview-list">
            {items.map((item) => (
              <li key={item.id} className="ew-preview-item" style={{ borderColor: isDark ? '#374151' : '#f3f4f6' }}>
                <div className="ew-preview-item-primary">{item.primary}</div>
                {item.secondary && (
                  <div className="ew-preview-item-secondary" style={{ color: mutedColor }}>
                    {item.secondary}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="ew-preview-footer" style={{ color: mutedColor }}>
        {t('preview.poweredBy')}
      </div>
    </div>
  );
}
