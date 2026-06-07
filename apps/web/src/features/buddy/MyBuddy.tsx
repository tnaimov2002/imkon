import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Video, MessageCircle, Search, AlertCircle } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { BuddyChat } from './BuddyChat';
import {
  selectActiveMatch,
  selectPendingRequest,
  partnerIdOf,
  getOrCreateBuddyConversation,
  getErrorMessage,
  type BuddyMatchRow,
} from './lib/buddyApi';
import { useMyMatches, usePublicProfiles } from './lib/useBuddyData';
import { matchStatusKey } from './lib/labels';

interface Props {
  onBack: () => void;
  onGoFind: () => void;
}

export function MyBuddy({ onBack, onGoFind }: Props) {
  const { t } = useTranslation('buddy');
  const { user } = useAuth();
  const { data: matches, loading, error, refetch } = useMyMatches();

  const active: BuddyMatchRow | null = selectActiveMatch(matches);
  const pending = selectPendingRequest(matches);
  const partnerId = active && user?.id ? partnerIdOf(active, user.id) : null;
  const { profiles } = usePublicProfiles(partnerId ? [partnerId] : []);
  const partner = partnerId ? profiles[partnerId] : undefined;
  const partnerName = partner?.full_name?.trim() || t('myBuddy.partnerFallback');

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [openingChat, setOpeningChat] = useState(false);

  const openChat = async () => {
    if (!user?.id || !partnerId) return;
    setOpeningChat(true);
    const res = await getOrCreateBuddyConversation(user.id, partnerId);
    setOpeningChat(false);
    if (res.error || !res.data) {
      toast.error(res.backendMissing ? t('common.backendMissing') : getErrorMessage(res.error));
      return;
    }
    setConversationId(res.data);
  };

  const back = (
    <button className="bud-back" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
    </button>
  );

  if (loading) {
    return (
      <div>
        {back}
        <div className="bud-skel" style={{ height: 220, marginBottom: '1rem' }} aria-hidden="true" />
        <span className="bud-sr-only" role="status">{t('common.loading')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {back}
        <div className="bud-banner bud-banner-error" role="alert" style={{ marginTop: '1rem' }}>
          <AlertCircle size={18} aria-hidden="true" />
          <div>
            <div style={{ fontWeight: 700 }}>{t('common.errorTitle')}</div>
            <div style={{ fontSize: '0.8rem' }}>{getErrorMessage(error)}</div>
            <button className="bud-btn bud-btn-outline" style={{ marginTop: '0.5rem', fontSize: '0.8rem' }} onClick={() => void refetch()}>
              {t('common.retry')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // No active partnership yet.
  if (!active || !partnerId) {
    return (
      <div>
        {back}
        <h1 className="bud-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>👤 {t('myBuddy.title')}</h1>
        <div className="bud-empty">
          <div className="bud-empty-emoji" aria-hidden="true">{pending ? '⏳' : '🤝'}</div>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            {pending ? t('myBuddy.pendingTitle') : t('myBuddy.emptyTitle')}
          </h2>
          <p style={{ fontSize: '0.88rem', maxWidth: 420, margin: '0 auto 1.25rem' }}>
            {pending ? t('myBuddy.pendingBody') : t('myBuddy.emptyBody')}
          </p>
          {!pending && (
            <button className="bud-btn bud-btn-primary" onClick={onGoFind}>
              <Search size={16} aria-hidden="true" /> {t('myBuddy.findCta')}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      {back}
      <h1 className="bud-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>👤 {t('myBuddy.title')}</h1>

      <div style={{ background: 'white', borderRadius: '18px', padding: '1.25rem', border: '2px solid #ccfbf1', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
          <div className="bud-avatar" style={{ width: 70, height: 70, fontSize: '1.8rem', overflow: 'hidden' }}>
            {partner?.avatar_url ? (
              <img src={partner.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              partnerName.charAt(0)
            )}
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{partnerName}</div>
            <div style={{ fontSize: '0.78rem', color: '#4b5563' }}>
              {t(matchStatusKey(active.status ?? 'active'))}
              {active.matched_at && ` · ${t('myBuddy.since', { date: new Date(active.matched_at).toLocaleDateString() })}`}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            className="bud-btn bud-btn-primary"
            style={{ flex: 1, fontSize: '0.85rem' }}
            onClick={openChat}
            disabled={openingChat || conversationId !== null}
            aria-busy={openingChat}
          >
            <MessageCircle size={16} aria-hidden="true" /> {conversationId ? t('myBuddy.chatOpen') : t('myBuddy.message')}
          </button>
          <button
            className="bud-btn bud-btn-outline"
            style={{ flex: 1, fontSize: '0.85rem' }}
            onClick={() => toast.info(t('myBuddy.videoPending'))}
            title={t('myBuddy.videoPending')}
          >
            <Video size={16} aria-hidden="true" /> {t('myBuddy.video')}
          </button>
        </div>
      </div>

      {/* Honest disclosure: video calling is not yet integrated */}
      <div className="bud-banner bud-banner-warn" role="note" style={{ marginBottom: '1rem' }}>
        <Video size={18} aria-hidden="true" />
        <span>{t('myBuddy.videoBanner')}</span>
      </div>

      {/* Real chat — only mounted after a real conversation exists */}
      {conversationId && (
        <div style={{ marginBottom: '1rem' }}>
          <BuddyChat conversationId={conversationId} partnerName={partnerName} />
        </div>
      )}
    </div>
  );
}
