/**
 * EmbedSnippetPanel — shows the REAL embed snippet (iframe + script) containing
 * the config's real public_key. Because the public serving endpoint is not yet
 * deployed, the panel is HONESTLY labelled preview-only.
 *
 * Clipboard copy has explicit error handling and an aria-live status region.
 */
import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Copy, Check, AlertTriangle, Info } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { buildSnippets } from './embedWidgetsApi';

interface EmbedSnippetPanelProps {
  publicKey: string;
}

type CopyState = 'idle' | 'copied' | 'error';

export function EmbedSnippetPanel({ publicKey }: EmbedSnippetPanelProps) {
  const { t } = useTranslation('embed-widgets');
  const [tab, setTab] = useState<'iframe' | 'script'>('iframe');
  const [copyState, setCopyState] = useState<CopyState>('idle');

  const { iframe, script } = buildSnippets(publicKey);
  const snippet = tab === 'iframe' ? iframe : script;

  const handleCopy = useCallback(async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('clipboard unavailable');
      }
      await navigator.clipboard.writeText(snippet);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      setCopyState('error');
      window.setTimeout(() => setCopyState('idle'), 4000);
    }
  }, [snippet]);

  return (
    <div className="ew-snippet">
      {/* Honest preview-only notice */}
      <div className="ew-notice" role="note">
        <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
        <p>{t('snippet.previewOnly')}</p>
      </div>

      <div className="ew-snippet-tabs" role="tablist" aria-label={t('snippet.formatLabel')}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'iframe'}
          className={`ew-snippet-tab ${tab === 'iframe' ? 'ew-snippet-tab--active' : ''}`}
          onClick={() => setTab('iframe')}
        >
          {t('snippet.iframe')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'script'}
          className={`ew-snippet-tab ${tab === 'script' ? 'ew-snippet-tab--active' : ''}`}
          onClick={() => setTab('script')}
        >
          {t('snippet.script')}
        </button>
      </div>

      <div className="ew-snippet-codewrap">
        <label htmlFor="ew-snippet-code" className="sr-only">
          {t('snippet.codeLabel')}
        </label>
        <textarea
          id="ew-snippet-code"
          className="ew-snippet-code"
          value={snippet}
          readOnly
          rows={tab === 'iframe' ? 7 : 5}
          spellCheck={false}
          onFocus={(e) => e.currentTarget.select()}
        />
      </div>

      <div className="ew-snippet-actions">
        <Button variant="outline" size="sm" onClick={handleCopy}>
          {copyState === 'copied' ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : copyState === 'error' ? (
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          {copyState === 'copied'
            ? t('snippet.copied')
            : copyState === 'error'
              ? t('snippet.copyError')
              : t('snippet.copy')}
        </Button>
        <span className="ew-snippet-key" title={t('snippet.keyLabel')}>
          {t('snippet.keyLabel')}: <code>{publicKey}</code>
        </span>
      </div>

      {/* aria-live status for copy result */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {copyState === 'copied'
          ? t('snippet.copiedAnnounce')
          : copyState === 'error'
            ? t('snippet.copyErrorAnnounce')
            : ''}
      </div>
    </div>
  );
}
