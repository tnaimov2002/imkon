import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Users, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  joinChapter,
  fetchMyMembership,
  getChaptersErrorMessage,
  type Chapter,
} from './chaptersApi';

interface Props {
  chapter: Chapter;
  onBack: () => void;
}

type Phase = 'checking' | 'ready' | 'already' | 'joined' | 'error';

export function ChapterJoin({ chapter, onBack }: Props) {
  const { t } = useTranslation('chapters');
  const { session } = useAuth();
  const [phase, setPhase] = useState<Phase>('checking');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Check existing membership so we never show a false "join" affordance.
  const check = useCallback(() => {
    if (!session?.user?.id) {
      setPhase('ready');
      return;
    }
    setPhase('checking');
    fetchMyMembership(chapter.id)
      .then((m) => setPhase(m ? 'already' : 'ready'))
      .catch((err) => {
        console.error('fetchMyMembership failed:', getChaptersErrorMessage(err));
        // Don't block the user — let them attempt; the insert is the source of truth.
        setPhase('ready');
      });
  }, [chapter.id, session?.user?.id]);

  useEffect(() => {
    check();
  }, [check]);

  const requestJoin = useCallback(() => {
    if (!session?.user?.id) {
      toast.error(t('join.sign_in_required'));
      return;
    }
    setConfirmOpen(true);
  }, [session?.user?.id, t]);

  const confirmJoin = useCallback(async () => {
    setSubmitting(true);
    try {
      await joinChapter(chapter.id);
      toast.success(t('join.success_toast'));
      setConfirmOpen(false);
      setPhase('joined');
    } catch (err) {
      const msg = getChaptersErrorMessage(err);
      console.error('joinChapter failed:', msg);
      // Unique-violation → already a member; treat honestly.
      if (msg.toLowerCase().includes('duplicate') || msg.includes('23505')) {
        setConfirmOpen(false);
        setPhase('already');
        toast.message(t('join.already_member'));
      } else if (msg === 'not_authenticated') {
        toast.error(t('join.sign_in_required'));
      } else {
        toast.error(t('join.error'));
      }
    } finally {
      setSubmitting(false);
    }
  }, [chapter.id, t]);

  return (
    <div>
      <button type="button" className="chp-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>

      <h1 className="chp-page-title">🤝 {t('join.title')}</h1>

      <div aria-live="polite">
        {phase === 'checking' ? (
          <div className="chp-state" role="status">
            <Loader2 className="chp-state__spinner" size={28} aria-hidden="true" />
            <p className="chp-state__text">{t('join.checking')}</p>
          </div>
        ) : phase === 'joined' ? (
          <div className="chp-join-result">
            <CheckCircle2 size={48} className="chp-join-result__icon chp-join-result__icon--ok" aria-hidden="true" />
            <h2 className="chp-join-result__title">{t('join.success_title')}</h2>
            <p className="chp-join-result__text">{t('join.success_text', { name: chapter.name })}</p>
            <button type="button" className="chp-btn chp-btn-outline" onClick={onBack}>{t('common.back')}</button>
          </div>
        ) : phase === 'already' ? (
          <div className="chp-join-result">
            <CheckCircle2 size={48} className="chp-join-result__icon chp-join-result__icon--ok" aria-hidden="true" />
            <h2 className="chp-join-result__title">{t('join.already_title')}</h2>
            <p className="chp-join-result__text">{t('join.already_text', { name: chapter.name })}</p>
            <button type="button" className="chp-btn chp-btn-outline" onClick={onBack}>{t('common.back')}</button>
          </div>
        ) : phase === 'error' ? (
          <div className="chp-state">
            <AlertCircle className="chp-state__icon chp-state__icon--error" size={40} aria-hidden="true" />
            <p className="chp-state__text">{t('join.error')}</p>
            <button type="button" className="chp-btn chp-btn-outline" onClick={check}>{t('common.retry')}</button>
          </div>
        ) : (
          <div className="chp-join-card">
            <div className="chp-join-card__chapter">
              <Users size={20} aria-hidden="true" />
              <div>
                <div className="chp-join-card__name">{chapter.name}</div>
                {chapter.region && <div className="chp-join-card__region">{chapter.region}</div>}
              </div>
            </div>
            <p className="chp-join-card__desc">{t('join.intro', { name: chapter.name })}</p>
            <ul className="chp-join-card__benefits">
              <li>{t('join.benefit_events')}</li>
              <li>{t('join.benefit_community')}</li>
              <li>{t('join.benefit_resources')}</li>
            </ul>
            {!session?.user?.id && (
              <div className="chp-notice">
                <AlertCircle size={18} aria-hidden="true" />
                <p>{t('join.sign_in_required')}</p>
              </div>
            )}
            <button
              type="button"
              className="chp-btn chp-btn-primary chp-btn--wide"
              onClick={requestJoin}
              disabled={!session?.user?.id}
            >
              <Users size={16} aria-hidden="true" /> {t('join.join_button')}
            </button>
          </div>
        )}
      </div>

      {/* Confirm dialog before the real membership insert */}
      <Dialog
        isOpen={confirmOpen}
        onClose={() => (submitting ? undefined : setConfirmOpen(false))}
        title={t('join.confirm_title')}
        description={t('join.confirm_text', { name: chapter.name })}
        size="sm"
      >
        <div className="chp-dialog-actions">
          <button type="button" className="chp-btn chp-btn-outline" onClick={() => setConfirmOpen(false)} disabled={submitting}>
            {t('join.cancel')}
          </button>
          <button type="button" className="chp-btn chp-btn-primary" style={{ flex: 1 }} onClick={confirmJoin} disabled={submitting}>
            {submitting ? (
              <><Loader2 size={16} aria-hidden="true" className="chp-spin" />{t('join.joining')}</>
            ) : (
              <><Users size={16} aria-hidden="true" />{t('join.confirm_button')}</>
            )}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
