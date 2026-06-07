/**
 * MentorJournal — Personal reflection journal.
 *
 * Entries persist to mh_journal_entries (RLS-scoped) via useJournal. There is no
 * fabricated "Mentor AI advice" — for coaching the user opens the real Mentor AI
 * chat. The expand control is a real button with aria-expanded, the preview only
 * appends an ellipsis when truncation actually happens, and all copy is i18n.
 */
import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Plus, BookOpen, Calendar, Loader2 } from 'lucide-react';
import { Dialog, useDialog } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { useJournal } from './useMentorData';
import { journalTitle, type JournalEntryRow } from './mentorApi';

interface MentorJournalProps {
  onBack: () => void;
}

const PREVIEW_LEN = 140;

function preview(content: string): string {
  const trimmed = content.trim();
  return trimmed.length > PREVIEW_LEN ? `${trimmed.slice(0, PREVIEW_LEN)}…` : trimmed;
}

export function MentorJournal({ onBack }: MentorJournalProps) {
  const { t, i18n } = useTranslation('mentor');
  const { user } = useAuth();
  const { entries, loading, error, add, adding } = useJournal();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const addDialog = useDialog();
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const openAdd = useCallback(() => {
    if (!user?.id) {
      toast.error(t('journal.loginRequired'));
      return;
    }
    setNewTitle('');
    setNewContent('');
    addDialog.open();
  }, [user?.id, t, addDialog]);

  const submit = useCallback(async () => {
    const title = newTitle.trim();
    const content = newContent.trim();
    if (!title || !content) return;
    const ok = await add({ title, content });
    if (ok) {
      toast.success(t('journal.saveSuccess'));
      addDialog.close();
    } else {
      toast.error(t('journal.saveError'));
    }
  }, [newTitle, newContent, add, t, addDialog]);

  const formatDate = useCallback(
    (iso: string) =>
      new Date(iso).toLocaleDateString(i18n.language, { year: 'numeric', month: 'short', day: 'numeric' }),
    [i18n.language],
  );

  const subtitle =
    entries.length === 0 ? t('journal.subtitleEmpty') : t('journal.subtitle', { count: entries.length });

  const renderEntry = (entry: JournalEntryRow) => {
    const isExpanded = expandedId === entry.id;
    const title = journalTitle(entry);
    const content = (entry.content ?? '').trim();
    const tags = entry.thought_record?.tags ?? [];
    const panelId = `journal-panel-${entry.id}`;
    return (
      <div
        key={entry.id}
        className={`mentor-journal-entry ${isExpanded ? 'mentor-journal-entry--expanded' : ''}`}
      >
        <div className="mentor-journal-entry__dot" aria-hidden="true" />
        <div className="mentor-journal-entry__card">
          <button
            type="button"
            className="mentor-journal-entry__header"
            aria-expanded={isExpanded}
            aria-controls={panelId}
            onClick={() => setExpandedId(isExpanded ? null : entry.id)}
          >
            {entry.mood_at_time != null && (
              <span className="mentor-journal-entry__mood" aria-hidden="true">
                {['😢', '😕', '😐', '😊', '🤩'][Math.min(4, Math.max(0, entry.mood_at_time - 1))]}
              </span>
            )}
            <span className="mentor-journal-entry__title">{title}</span>
            <span className="mentor-journal-entry__date">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" /> {formatDate(entry.created_at)}
            </span>
          </button>
          <div id={panelId} className="mentor-journal-entry__body">
            <p className="mentor-journal-entry__preview">
              {isExpanded ? content : preview(content)}
            </p>
            {tags.length > 0 && (
              <div className="mentor-journal-entry__tags">
                {tags.map((tag) => (
                  <span key={tag} className="mentor-journal-tag">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="mentor-journal">
      <div className="mentor-section-header">
        <button className="mentor-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="mentor-section-header__text">
          <h1 className="mentor-section-title">{t('journal.title')}</h1>
          <p className="mentor-section-subtitle">{subtitle}</p>
        </div>
        <button className="mentor-btn mentor-btn--primary" onClick={openAdd}>
          <Plus className="h-4 w-4" aria-hidden="true" /> {t('journal.add')}
        </button>
      </div>

      {loading ? (
        <div className="mentor-journal__timeline" aria-hidden="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="mentor-journal-entry">
              <div className="mentor-journal-entry__dot" />
              <div className="mentor-journal-entry__card mentor-skeleton-card" />
            </div>
          ))}
        </div>
      ) : error ? (
        <p className="mentor-state mentor-state--error" role="alert">{t('journal.error')}</p>
      ) : entries.length === 0 ? (
        <p className="mentor-state mentor-state--empty">{t('journal.empty')}</p>
      ) : (
        <div className="mentor-journal__timeline">{entries.map(renderEntry)}</div>
      )}

      {/* Add Entry Modal */}
      <Dialog isOpen={addDialog.isOpen} onClose={addDialog.close} title={t('journal.modalTitle')} size="md">
        <div className="mentor-form">
          <div className="mentor-form-group">
            <label htmlFor="journal-title">{t('journal.fieldTitle')}</label>
            <input
              id="journal-title"
              type="text"
              className="mentor-input"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={t('journal.fieldTitlePlaceholder')}
            />
          </div>
          <div className="mentor-form-group">
            <label htmlFor="journal-content">{t('journal.fieldContent')}</label>
            <textarea
              id="journal-content"
              className="mentor-textarea"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder={t('journal.fieldContentPlaceholder')}
              rows={6}
            />
          </div>
          <div className="mentor-form-actions">
            <button className="mentor-btn mentor-btn--outline" onClick={addDialog.close}>{t('common.cancel')}</button>
            <button
              className="mentor-btn mentor-btn--primary"
              onClick={submit}
              disabled={!newTitle.trim() || !newContent.trim() || adding}
            >
              {adding ? <Loader2 className="h-4 w-4 mentor-spin" aria-hidden="true" /> : <BookOpen className="h-4 w-4" aria-hidden="true" />}
              {t('journal.saveConfirm')}
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
