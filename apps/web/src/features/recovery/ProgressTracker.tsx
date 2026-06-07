/**
 * ProgressTracker — Weekly check-in and mood tracking
 *
 * Connected to Supabase RPCs: save_progress_entry, get_progress_entries.
 * Plan items are derived from the user's real analysis treatment_plan (passed
 * in via props); a localized generic set is used only when none are available.
 */
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  TrendingUp, ShieldAlert, Save, CalendarDays, ChevronLeft, Loader2,
} from 'lucide-react';
import * as api from './recoveryApi';
import type { ProgressEntry } from './recoveryApi';

const MOODS = [
  { score: 5, emoji: '😊', key: 'mood_great', color: '#059669' },
  { score: 4, emoji: '🙂', key: 'mood_good', color: '#2563eb' },
  { score: 3, emoji: '😐', key: 'mood_ok', color: '#d97706' },
  { score: 2, emoji: '😔', key: 'mood_bad', color: '#dc2626' },
  { score: 1, emoji: '😢', key: 'mood_terrible', color: '#7c3aed' },
];

interface ProgressTrackerProps {
  analysisId: string;
  /** Real plan-item labels from the analysis treatment_plan. */
  planItems?: string[];
  onBack: () => void;
}

export function ProgressTracker({ analysisId, planItems, onBack }: ProgressTrackerProps) {
  const { t } = useTranslation('recovery');
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showForm, setShowForm] = useState(true);

  // Real plan items from analysis, or a localized generic fallback.
  const resolvedPlanItems =
    planItems && planItems.length > 0
      ? planItems
      : [t('progress.generic_item_exercises'), t('progress.generic_item_medication'), t('progress.generic_item_appointments')];

  const loadEntries = async () => {
    setIsLoading(true);
    setLoadError(false);
    try {
      const data = await api.getProgressEntries(analysisId);
      setEntries(data);
      if (data.length > 0) setShowForm(false);
    } catch {
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadEntries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisId]);

  const toggleItem = (item: string) => {
    setCompletedItems((prev) => {
      const next = new Set(prev);
      if (next.has(item)) next.delete(item);
      else next.add(item);
      return next;
    });
  };

  const handleSave = async () => {
    if (selectedMood === null) {
      toast.error(t('progress.mood_required'));
      return;
    }
    setIsSaving(true);
    try {
      await api.saveProgressEntry(
        analysisId,
        selectedMood,
        Array.from(completedItems),
        notes.trim(),
      );
      const freshEntries = await api.getProgressEntries(analysisId);
      setEntries(freshEntries);
      setSelectedMood(null);
      setNotes('');
      setCompletedItems(new Set());
      setShowForm(false);
      toast.success(t('progress.saved'));
    } catch {
      toast.error(t('progress.save_error'));
    } finally {
      setIsSaving(false);
    }
  };

  const getMoodForScore = (score: number) => MOODS.find((m) => m.score === score);

  return (
    <div className="recovery-progress">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <button className="recovery-btn recovery-btn--ghost" onClick={onBack} style={{ padding: '8px 12px' }} aria-label={t('analysis_init.back')}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <h1 className="recovery-consent__heading" style={{ margin: 0 }}>{t('progress.heading')}</h1>
      </div>
      <p className="recovery-consent__sub">{t('progress.sub')}</p>

      {/* New entry form */}
      {showForm ? (
        <div className="recovery-progress__form">
          <h3 className="recovery-progress__form-title">
            <CalendarDays size={18} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
            {t('progress.weekly_checkin')}
          </h3>

          {/* Mood selector */}
          <div className="recovery-progress__mood-section">
            <span className="recovery-progress__label" id="mood-label">{t('progress.mood_label')}</span>
            <div className="recovery-progress__moods" role="radiogroup" aria-labelledby="mood-label">
              {MOODS.map((mood) => (
                <button
                  key={mood.score}
                  type="button"
                  role="radio"
                  aria-checked={selectedMood === mood.score}
                  className={`recovery-progress__mood-btn ${selectedMood === mood.score ? 'recovery-progress__mood-btn--active' : ''}`}
                  onClick={() => setSelectedMood(mood.score)}
                  aria-label={t(`progress.${mood.key}`)}
                  style={selectedMood === mood.score ? { borderColor: mood.color, background: `${mood.color}10` } : {}}
                >
                  <span className="recovery-progress__mood-emoji" aria-hidden="true">{mood.emoji}</span>
                  <span className="recovery-progress__mood-label">{t(`progress.${mood.key}`)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Plan items */}
          <div className="recovery-progress__plan-section">
            <span className="recovery-progress__label">{t('progress.completed_items')}</span>
            <div className="recovery-progress__plan-items">
              {resolvedPlanItems.map((item) => (
                <label key={item} className={`recovery-progress__plan-item ${completedItems.has(item) ? 'recovery-progress__plan-item--done' : ''}`}>
                  <input
                    type="checkbox"
                    checked={completedItems.has(item)}
                    onChange={() => toggleItem(item)}
                    className="sr-only"
                  />
                  <div className="recovery-progress__plan-check" aria-hidden="true">
                    {completedItems.has(item) && <span>✓</span>}
                  </div>
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="recovery-progress__notes-section">
            <label htmlFor="progress-notes" className="recovery-progress__label">{t('progress.notes')}</label>
            <textarea
              id="progress-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('progress.notes_placeholder')}
              className="recovery-progress__textarea"
              rows={3}
            />
          </div>

          {/* Save */}
          <button
            type="button"
            className="recovery-btn recovery-btn--primary"
            onClick={handleSave}
            disabled={selectedMood === null || isSaving}
            style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}
          >
            {isSaving ? (
              <>
                <span className="sr-only" role="status">{t('loading')}</span>
                <Loader2 size={16} className="recovery-processing__spin" aria-hidden="true" />
              </>
            ) : (
              <>
                <Save size={16} aria-hidden="true" />
                {t('progress.save_entry')}
              </>
            )}
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="recovery-btn recovery-btn--primary"
          onClick={() => setShowForm(true)}
          style={{ width: '100%', justifyContent: 'center', marginBottom: 24 }}
        >
          <CalendarDays size={16} aria-hidden="true" />
          {t('progress.weekly_checkin')}
        </button>
      )}

      {/* History */}
      <div className="recovery-progress__history">
        <h3 className="recovery-progress__history-title">
          <TrendingUp size={16} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
          {t('progress.history')}
        </h3>

        {isLoading ? (
          <p className="recovery-progress__no-entries" role="status">{t('loading')}</p>
        ) : loadError ? (
          <div className="recovery-progress__no-entries" role="alert">
            <p style={{ margin: '0 0 12px' }}>{t('progress.load_error')}</p>
            <button type="button" className="recovery-btn recovery-btn--secondary" onClick={() => void loadEntries()}>
              {t('results.retry')}
            </button>
          </div>
        ) : entries.length === 0 ? (
          <p className="recovery-progress__no-entries">{t('progress.no_entries')}</p>
        ) : (
          <div className="recovery-progress__timeline">
            {entries.map((entry) => {
              const mood = getMoodForScore(entry.mood_score);
              return (
                <div key={entry.id} className="recovery-progress__entry">
                  <div className="recovery-progress__entry-date">
                    {new Date(entry.recorded_at).toLocaleDateString()}
                  </div>
                  <div className="recovery-progress__entry-content">
                    <div className="recovery-progress__entry-mood">
                      <span aria-hidden="true">{mood?.emoji}</span>
                      <span style={{ color: mood?.color, fontWeight: 600, fontSize: '0.8125rem' }}>
                        {mood ? t(`progress.${mood.key}`) : ''}
                      </span>
                    </div>
                    {entry.plan_items_completed.length > 0 && (
                      <div className="recovery-progress__entry-items">
                        {entry.plan_items_completed.map((item, i) => (
                          <span key={i} className="recovery-progress__entry-item-badge">✓ {item}</span>
                        ))}
                      </div>
                    )}
                    {entry.notes && (
                      <p className="recovery-progress__entry-notes">{entry.notes}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Crisis banner */}
      <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')} style={{ marginTop: 24 }}>
        <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
        <span>{t('crisis_banner')}</span>
      </div>
    </div>
  );
}
