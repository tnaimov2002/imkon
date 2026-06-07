/**
 * VoiceHelpPanel — Shows available voice commands for current page
 *
 * Triggered by "Yordam" command or help button. Grouped by category with
 * descriptions. The "always available" list mirrors the global commands that
 * are genuinely registered in VoiceFirstProvider, so the catalog is honest —
 * every advertised command has a real handler.
 *
 * a11y: focus is trapped inside the panel, Escape closes it, the close button
 * receives initial focus, and focus is restored on close.
 */
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Navigation, FileText, FormInput, Settings, Search, Bot } from 'lucide-react';
import type { VoiceCommand, VoiceCommandCategory } from '@imkon/voice-first';
import { useFocusTrap } from './useFocusTrap';
import './voice-first.css';

interface VoiceHelpPanelProps {
  commands: Record<VoiceCommandCategory, VoiceCommand[]>;
  onClose: () => void;
}

const CATEGORY_META: Record<VoiceCommandCategory, { labelKey: string; icon: typeof Navigation }> = {
  navigation: { labelKey: 'help.category_navigation', icon: Navigation },
  content: { labelKey: 'help.category_content', icon: FileText },
  forms: { labelKey: 'help.category_forms', icon: FormInput },
  system: { labelKey: 'help.category_system', icon: Settings },
  search: { labelKey: 'help.category_search', icon: Search },
  ai: { labelKey: 'help.category_ai', icon: Bot },
};

export function VoiceHelpPanel({ commands, onClose }: VoiceHelpPanelProps) {
  const { t } = useTranslation('voice');
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, true, onClose);

  // Filter empty categories
  const categories = (Object.entries(commands) as Array<[VoiceCommandCategory, VoiceCommand[]]>)
    .filter(([, cmds]) => cmds.length > 0);

  /* Always-available commands — these map 1:1 to real global handlers. */
  const alwaysAvailable = [
    { emoji: '❓', pattern: t('commands.help'), desc: t('help.always_help') },
    { emoji: '📍', pattern: t('commands.where_am_i'), desc: t('help.always_where') },
    { emoji: '⬅️', pattern: t('commands.navigate_back'), desc: t('help.always_back') },
    { emoji: '🏠', pattern: t('commands.navigate_home'), desc: t('help.always_home') },
    { emoji: '🔇', pattern: t('commands.stop_voice'), desc: t('help.always_stop') },
    { emoji: '⌨️', pattern: 'Alt+V', desc: t('help.always_shortcut') },
  ];

  return (
    <div
      className="vf-help-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="presentation"
    >
      <div
        ref={panelRef}
        className="vf-help-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vf-help-title"
        tabIndex={-1}
      >
        {/* Header */}
        <div className="vf-help-panel__header">
          <div>
            <h2 className="vf-help-panel__title" id="vf-help-title">🎤 {t('help.title')}</h2>
            <p className="vf-help-panel__subtitle">{t('help.subtitle')}</p>
          </div>
          <button
            onClick={onClose}
            className="vf-help-panel__close"
            aria-label={t('overlay.help')}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Command groups */}
        <div className="vf-help-panel__body">
          {categories.map(([category, cmds]) => {
            const meta = CATEGORY_META[category];
            const Icon = meta.icon;

            return (
              <div key={category} className="vf-help-panel__group">
                <div className="vf-help-panel__group-header">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{t(meta.labelKey)}</span>
                </div>
                <div className="vf-help-panel__commands">
                  {cmds.map((cmd) => (
                    <div key={cmd.id} className="vf-help-panel__command">
                      <span className="vf-help-panel__emoji" aria-hidden="true">{cmd.emoji}</span>
                      <div>
                        <div className="vf-help-panel__pattern">
                          &quot;{cmd.patterns[0]}&quot;
                        </div>
                        <div className="vf-help-panel__desc">{cmd.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Always-available section */}
          <div className="vf-help-panel__group">
            <div className="vf-help-panel__group-header">
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span>{t('help.always_available')}</span>
            </div>
            <div className="vf-help-panel__commands">
              {alwaysAvailable.map((item) => (
                <div key={item.pattern} className="vf-help-panel__command">
                  <span className="vf-help-panel__emoji" aria-hidden="true">{item.emoji}</span>
                  <div>
                    <div className="vf-help-panel__pattern">&quot;{item.pattern}&quot;</div>
                    <div className="vf-help-panel__desc">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
