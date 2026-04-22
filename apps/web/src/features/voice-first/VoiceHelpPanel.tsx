/**
 * VoiceHelpPanel — Shows available voice commands for current page
 *
 * Triggered by "Yordam" command or help button
 * Grouped by category with descriptions
 */
import { X, Navigation, FileText, FormInput, Settings, Search, Bot } from 'lucide-react';
import type { VoiceCommand, VoiceCommandCategory } from '@imkon/voice-first';
import './voice-first.css';

interface VoiceHelpPanelProps {
  commands: Record<VoiceCommandCategory, VoiceCommand[]>;
  onClose: () => void;
}

const CATEGORY_META: Record<VoiceCommandCategory, { label: string; icon: typeof Navigation }> = {
  navigation: { label: 'Navigatsiya', icon: Navigation },
  content: { label: "Kontent o'qish", icon: FileText },
  forms: { label: 'Formalar', icon: FormInput },
  system: { label: 'Tizim', icon: Settings },
  search: { label: 'Qidirish', icon: Search },
  ai: { label: 'AI yordamchi', icon: Bot },
};

export function VoiceHelpPanel({ commands, onClose }: VoiceHelpPanelProps) {
  // Filter empty categories
  const categories = (Object.entries(commands) as Array<[VoiceCommandCategory, VoiceCommand[]]>)
    .filter(([, cmds]) => cmds.length > 0);

  return (
    <div
      className="vf-help-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Ovoz buyruqlari ro'yxati"
    >
      <div className="vf-help-panel">
        {/* Header */}
        <div className="vf-help-panel__header">
          <div>
            <h2 className="vf-help-panel__title">🎤 Ovoz buyruqlari</h2>
            <p className="vf-help-panel__subtitle">
              Bu sahifada ishlaydigan buyruqlar
            </p>
          </div>
          <button
            onClick={onClose}
            className="vf-help-panel__close"
            aria-label="Yopish"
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
                  <span>{meta.label}</span>
                </div>
                <div className="vf-help-panel__commands">
                  {cmds.map((cmd) => (
                    <div key={cmd.id} className="vf-help-panel__command">
                      <span className="vf-help-panel__emoji">{cmd.emoji}</span>
                      <div>
                        <div className="vf-help-panel__pattern">
                          &quot;{cmd.patterns[0]}&quot;
                        </div>
                        <div className="vf-help-panel__desc">
                          {cmd.description}
                        </div>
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
              <span>Har doim ishlaydi</span>
            </div>
            <div className="vf-help-panel__commands">
              {[
                { emoji: '❓', pattern: 'Yordam', desc: 'Bu panelni ochish' },
                { emoji: '📍', pattern: 'Qayerdaman?', desc: 'Joriy sahifani aytish' },
                { emoji: '⬅️', pattern: 'Orqaga', desc: 'Orqaga qaytish' },
                { emoji: '🏠', pattern: 'Bosh sahifa', desc: 'Bosh sahifaga' },
                { emoji: '🔇', pattern: "Ovoz rejimini o'chir", desc: 'Ovoz rejimini yopish' },
                { emoji: '⌨️', pattern: 'Alt+V', desc: 'Klaviatura orqali yoqish/o\'chirish' },
              ].map((item) => (
                <div key={item.pattern} className="vf-help-panel__command">
                  <span className="vf-help-panel__emoji">{item.emoji}</span>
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
