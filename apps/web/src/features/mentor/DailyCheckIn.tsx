/**
 * DailyCheckIn — Daily mood + wellness check-in.
 *
 * Persists to mh_mood_entries (scoped to auth.uid()) via useCheckIns; the success
 * screen only renders after a confirmed DB write. Wellness ratings use proper
 * radiogroup semantics, step/state changes are announced with aria-live, and the
 * 7-day chart shows the user's real history with loading/empty/error states.
 */
import { useState, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft, Check, Loader2, Zap, Moon, Heart, Activity, Coffee,
} from 'lucide-react';
import { useCheckIns } from './useMentorData';
import { WELLNESS_AREA_KEYS, wellnessFromRow, dayKey, type WellnessArea } from './mentorApi';

interface DailyCheckInProps {
  onBack: () => void;
}

type MoodLevel = 1 | 2 | 3 | 4 | 5;
type Step = 'mood' | 'wellness' | 'note' | 'done';

const MOOD_EMOJI: Record<MoodLevel, string> = { 1: '😢', 2: '😕', 3: '😐', 4: '😊', 5: '🤩' };
const MOOD_COLOR: Record<MoodLevel, string> = {
  1: '#ef4444', 2: '#f97316', 3: '#eab308', 4: '#22c55e', 5: '#8b5cf6',
};
const WELLNESS_ICON: Record<WellnessArea, typeof Heart> = {
  energy: Zap, sleep: Moon, social: Heart, pain: Activity, nutrition: Coffee,
};
const RATING_VALUES = [1, 2, 3, 4, 5] as const;
const MS_PER_DAY = 86_400_000;
const MOOD_TRANSITION_MS = 300;

export function DailyCheckIn({ onBack }: DailyCheckInProps) {
  const { t, i18n } = useTranslation('mentor');
  const { entries, loading, error, submit, submitting } = useCheckIns();

  const [step, setStep] = useState<Step>('mood');
  const [selectedMood, setSelectedMood] = useState<MoodLevel | null>(null);
  const [wellness, setWellness] = useState<Record<WellnessArea, number>>({
    energy: 3, sleep: 3, social: 3, pain: 3, nutrition: 3,
  });
  const [note, setNote] = useState('');

  const handleMoodSelect = useCallback((mood: MoodLevel) => {
    setSelectedMood(mood);
    setTimeout(() => setStep('wellness'), MOOD_TRANSITION_MS);
  }, []);

  const handleWellnessNext = useCallback(() => setStep('note'), []);

  const updateWellness = useCallback((area: WellnessArea, value: number) => {
    setWellness((prev) => ({ ...prev, [area]: value }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (selectedMood == null) return;
    const ok = await submit({
      moodScore: selectedMood,
      moodEmoji: MOOD_EMOJI[selectedMood],
      wellness,
      note,
    });
    if (ok) {
      setStep('done');
    } else {
      toast.error(t('checkin.saveError'));
    }
  }, [selectedMood, wellness, note, submit, t]);

  const areaLabel = useCallback(
    (area: WellnessArea) =>
      t(`checkin.area${area.charAt(0).toUpperCase()}${area.slice(1)}`),
    [t],
  );

  const stepLabel =
    step === 'done'
      ? t('checkin.doneTitle')
      : t('checkin.step', { current: step === 'mood' ? 1 : step === 'wellness' ? 2 : 3 });

  // Last 7 calendar days of real check-ins (most recent per day).
  const last7 = useMemo(() => {
    const cutoff = Date.now() - 7 * MS_PER_DAY;
    const byDay = new Map<string, (typeof entries)[number]>();
    for (const e of entries) {
      if (new Date(e.created_at).getTime() < cutoff) continue;
      const key = dayKey(e.created_at);
      const existing = byDay.get(key);
      if (!existing || new Date(e.created_at) > new Date(existing.created_at)) {
        byDay.set(key, e);
      }
    }
    return Array.from(byDay.values()).sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
  }, [entries]);

  const liveAnnounce =
    step === 'done'
      ? t('checkin.savedAnnounce')
      : step === 'mood'
        ? t('checkin.stepMood')
        : step === 'wellness'
          ? t('checkin.stepWellness')
          : t('checkin.stepNote');

  return (
    <div className="mentor-checkin">
      <div className="mentor-section-header">
        <button className="mentor-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div>
          <h1 className="mentor-section-title">{t('checkin.title')}</h1>
          <p className="mentor-section-subtitle">{stepLabel}</p>
        </div>
      </div>

      {/* Live region for step + completion announcements */}
      <p className="mentor-sr-only" aria-live="polite">{liveAnnounce}</p>

      {/* Step 1: Mood */}
      {step === 'mood' && (
        <div className="mentor-checkin__card">
          <h2 className="mentor-checkin__question">{t('checkin.moodQuestion')}</h2>
          <p className="mentor-checkin__hint">{t('checkin.moodHint')}</p>
          <div className="mentor-mood-selector" role="radiogroup" aria-label={t('checkin.moodQuestion')}>
            {([1, 2, 3, 4, 5] as MoodLevel[]).map((level) => {
              const isSelected = selectedMood === level;
              return (
                <button
                  key={level}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`mentor-mood-option ${isSelected ? 'mentor-mood-option--selected' : ''}`}
                  onClick={() => handleMoodSelect(level)}
                  style={isSelected ? { borderColor: MOOD_COLOR[level], backgroundColor: `${MOOD_COLOR[level]}10` } : {}}
                >
                  <span className="mentor-mood-option__emoji" aria-hidden="true">{MOOD_EMOJI[level]}</span>
                  <span className="mentor-mood-option__label">{t(`checkin.mood${level}`)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 2: Wellness */}
      {step === 'wellness' && (
        <div className="mentor-checkin__card">
          <h2 className="mentor-checkin__question">{t('checkin.wellnessQuestion')}</h2>
          <p className="mentor-checkin__hint">{t('checkin.wellnessHint')}</p>
          <div className="mentor-wellness-list">
            {WELLNESS_AREA_KEYS.map((key) => {
              const Icon = WELLNESS_ICON[key];
              const label = areaLabel(key);
              return (
                <div key={key} className="mentor-wellness-item">
                  <div className="mentor-wellness-item__label" id={`wellness-label-${key}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{label}</span>
                  </div>
                  <div
                    className="mentor-wellness-item__dots"
                    role="radiogroup"
                    aria-labelledby={`wellness-label-${key}`}
                  >
                    {RATING_VALUES.map((val) => {
                      const checked = val === wellness[key];
                      return (
                        <button
                          key={val}
                          type="button"
                          role="radio"
                          aria-checked={checked}
                          className={`mentor-wellness-dot ${val <= wellness[key] ? 'mentor-wellness-dot--active' : ''} ${checked ? 'mentor-wellness-dot--checked' : ''}`}
                          onClick={() => updateWellness(key, val)}
                          aria-label={t('checkin.wellnessValue', { value: val })}
                        />
                      );
                    })}
                  </div>
                  <span className="mentor-wellness-item__value" aria-hidden="true">{wellness[key]}/5</span>
                </div>
              );
            })}
          </div>
          <button className="mentor-btn mentor-btn--primary mentor-btn--full" onClick={handleWellnessNext}>
            {t('checkin.continue')}
          </button>
        </div>
      )}

      {/* Step 3: Note */}
      {step === 'note' && (
        <div className="mentor-checkin__card">
          <h2 className="mentor-checkin__question">{t('checkin.noteQuestion')}</h2>
          <p className="mentor-checkin__hint">{t('checkin.noteHint')}</p>
          <label className="mentor-sr-only" htmlFor="checkin-note">{t('checkin.noteQuestion')}</label>
          <textarea
            id="checkin-note"
            className="mentor-textarea"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('checkin.notePlaceholder')}
            rows={4}
          />
          <button
            className="mentor-btn mentor-btn--primary mentor-btn--full"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <><Loader2 className="h-4 w-4 mentor-spin" aria-hidden="true" /> {t('common.saving')}</>
            ) : (
              <><Check className="h-4 w-4" aria-hidden="true" /> {t('checkin.submit')}</>
            )}
          </button>
        </div>
      )}

      {/* Done — only shown after a confirmed write */}
      {step === 'done' && selectedMood && (
        <div className="mentor-checkin__card mentor-checkin__done">
          <div className="mentor-checkin__done-emoji" aria-hidden="true">{MOOD_EMOJI[selectedMood]}</div>
          <h2 className="mentor-checkin__done-title">{t('checkin.doneTitle')}</h2>
          <p className="mentor-checkin__done-text">{t('checkin.doneText')}</p>
          <button className="mentor-btn mentor-btn--outline" onClick={onBack}>
            {t('checkin.doneBack')}
          </button>
        </div>
      )}

      {/* Past 7 days mood chart — real history */}
      <div className="mentor-checkin__history">
        <h3 className="mentor-checkin__history-title">{t('checkin.historyTitle')}</h3>
        {loading ? (
          <div className="mentor-mood-chart mentor-mood-chart--skeleton" aria-hidden="true">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="mentor-mood-chart__item">
                <div className="mentor-mood-chart__bar mentor-skeleton-bar" style={{ height: `${30 + i * 8}%` }} />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="mentor-state mentor-state--error" role="alert">{t('checkin.historyError')}</p>
        ) : last7.length === 0 ? (
          <p className="mentor-state mentor-state--empty">{t('checkin.historyEmpty')}</p>
        ) : (
          <div className="mentor-mood-chart">
            {last7.map((entry) => {
              const mood = Math.min(5, Math.max(1, Math.round(entry.mood_score))) as MoodLevel;
              const dayName = new Date(entry.created_at).toLocaleDateString(i18n.language, { weekday: 'short' });
              const w = wellnessFromRow(entry);
              const wsum = WELLNESS_AREA_KEYS.reduce((s, k) => s + (w[k] || 0), 0);
              return (
                <div
                  key={entry.id}
                  className="mentor-mood-chart__item"
                  title={`${dayName}: ${t(`checkin.mood${mood}`)}${wsum > 0 ? '' : ''}`}
                >
                  <div
                    className="mentor-mood-chart__bar"
                    style={{ height: `${mood * 20}%`, backgroundColor: MOOD_COLOR[mood] }}
                  />
                  <span className="mentor-mood-chart__emoji" aria-hidden="true">{MOOD_EMOJI[mood]}</span>
                  <span className="mentor-mood-chart__day">{dayName}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
