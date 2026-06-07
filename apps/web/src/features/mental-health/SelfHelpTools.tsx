import { useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { insertMoodEntry } from './mentalHealthApi';

interface Props { onBack: () => void; }

const MOODS = ['😢', '😟', '😐', '🙂', '😊', '😄', '🤩'];

// Self-help tool descriptors. These are content-library items that are not yet
// wired to interactive players; they are presented honestly as upcoming, never
// as functional drill-downs.
const TOOLS: { emoji: string; titleKey: string; descKey: string }[] = [
  { emoji: '🧘', titleKey: 'meditation', descKey: 'meditationDesc' },
  { emoji: '🌬️', titleKey: 'breathing', descKey: 'breathingDesc' },
  { emoji: '🖐️', titleKey: 'grounding', descKey: 'groundingDesc' },
  { emoji: '📝', titleKey: 'cbt', descKey: 'cbtDesc' },
  { emoji: '📓', titleKey: 'journaling', descKey: 'journalingDesc' },
  { emoji: '😴', titleKey: 'sleep', descKey: 'sleepDesc' },
  { emoji: '⏰', titleKey: 'worry', descKey: 'worryDesc' },
  { emoji: '😬', titleKey: 'socialAnxiety', descKey: 'socialAnxietyDesc' },
  { emoji: '😡', titleKey: 'anger', descKey: 'angerDesc' },
];

export function SelfHelpTools({ onBack }: Props) {
  const { t } = useTranslation('mental-health');
  const { user } = useAuth();
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const handleMood = async (index: number) => {
    setSelectedMood(index);
    if (!user?.id) {
      setSaveState('idle');
      toast.error(t('mood.loginRequired'));
      return;
    }
    setSaveState('saving');
    const { ok, error } = await insertMoodEntry({
      user_id: user.id,
      mood_score: index + 1, // 1..7 to satisfy CHECK constraint
      mood_emoji: MOODS[index]!,
    });
    if (ok) {
      setSaveState('saved');
      toast.success(t('mood.saved'));
    } else {
      setSaveState('error');
      toast.error(error ?? t('mood.saveError'));
    }
  };

  return (
    <div>
      <button className="mh-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('tools')}</h1>

      {/* Daily mood */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.5rem' }}>{t('mood.prompt')}</h2>
        <div className="mh-mood-grid" role="radiogroup" aria-label={t('mood.groupLabel')}>
          {MOODS.map((m, i) => {
            const selected = selectedMood === i;
            const label = t(`mood.labels.${i + 1}`);
            return (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={label}
                title={label}
                className={`mh-mood-btn ${selected ? 'selected' : ''}`}
                onClick={() => void handleMood(i)}
              >
                <span aria-hidden="true">{m}</span>
              </button>
            );
          })}
        </div>
        <div role="status" aria-live="polite" style={{ fontSize: '0.8rem', minHeight: '1.2rem', color: saveState === 'error' ? '#991b1b' : '#6b7280', display: 'flex', gap: '0.4rem', alignItems: 'center', justifyContent: 'center' }}>
          {saveState === 'saving' && (<><Loader2 size={13} className="motion-safe:animate-spin" aria-hidden="true" /> {t('mood.saving')}</>)}
          {saveState === 'saved' && <span>{t('mood.saved')}</span>}
          {saveState === 'error' && <span>{t('mood.saveError')}</span>}
        </div>
      </div>

      <div className="mh-grid">
        {TOOLS.map((tool) => (
          <div
            key={tool.titleKey}
            className="mh-card mh-card-static"
            role="group"
            aria-label={t(`selfHelp.${tool.titleKey}`)}
          >
            <div className="mh-card-banner" style={{ background: 'var(--mh-gradient)' }} aria-hidden="true">{tool.emoji}</div>
            <div className="mh-card-body">
              <div className="mh-card-title">{t(`selfHelp.${tool.titleKey}`)}</div>
              <div className="mh-card-desc">{t(`selfHelp.${tool.descKey}`)}</div>
              <span className="mh-badge mh-badge-amber" aria-disabled="true">{t('library.comingSoon')}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
