/**
 * FamilyMembers — manage family members backed by public.family_members
 * (RLS: user_id = auth.uid()).
 *
 * - Real read/insert/delete via oilaApi (no local mock state).
 * - Destructive remove goes through a confirmation dialog.
 * - Invite creates a REAL account_delegations row (relationship='family') in the
 *   honest `pending` state — no fabricated token or fake acceptance.
 * - Accessible dialogs (focus trap, Escape, aria-modal, focus restore).
 * - Fully internationalised via the `oila` namespace.
 */
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Plus,
  UserPlus,
  Check,
  Link2,
  Mail,
  Clock,
  Trash2,
  Users,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { OilaDialog } from './OilaDialog';
import { useFamilyMembers, useFamilyInvites } from './useOilaData';
import {
  addMember,
  removeMember,
  createInvite,
  revokeInvite,
  MEMBER_RELATIONSHIPS,
  DELEGATION_SCOPES,
  type FamilyMemberRow,
  type DelegationScope,
} from './oilaApi';

interface FamilyMembersProps {
  onBack: () => void;
}

export function FamilyMembers({ onBack }: FamilyMembersProps) {
  const { t } = useTranslation('oila');
  const { user } = useAuth();
  const { data: members, loading, error, refetch } = useFamilyMembers();
  const { data: invites, refetch: refetchInvites } = useFamilyInvites();

  const [showAddForm, setShowAddForm] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [pendingRemove, setPendingRemove] = useState<FamilyMemberRow | null>(null);
  const [saving, setSaving] = useState(false);

  // Add-member form
  const [newName, setNewName] = useState('');
  const [newRelationship, setNewRelationship] = useState<string>('member');
  const [newPhone, setNewPhone] = useState('');

  // Invite form
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteScope, setInviteScope] = useState<DelegationScope>('documents');
  const [inviteMessage, setInviteMessage] = useState('');

  const resetAddForm = useCallback(() => {
    setNewName('');
    setNewRelationship('member');
    setNewPhone('');
  }, []);

  const handleAddMember = useCallback(async () => {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    if (!newName.trim()) return;
    setSaving(true);
    const res = await addMember({
      user_id: user.id,
      name: newName.trim(),
      relationship: newRelationship,
      ...(newPhone.trim() ? { phone: newPhone.trim() } : {}),
    });
    setSaving(false);
    if (res.error || !res.data) {
      toast.error(t('members.addError'));
      return;
    }
    toast.success(t('members.added'));
    resetAddForm();
    setShowAddForm(false);
    await refetch();
  }, [user?.id, newName, newRelationship, newPhone, t, refetch, resetAddForm]);

  const handleConfirmRemove = useCallback(async () => {
    if (!pendingRemove) return;
    setSaving(true);
    const res = await removeMember(pendingRemove.id);
    setSaving(false);
    if (!res.data) {
      toast.error(t('members.removeError'));
      return;
    }
    toast.success(t('members.removed'));
    setPendingRemove(null);
    await refetch();
  }, [pendingRemove, t, refetch]);

  const handleCreateInvite = useCallback(async () => {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    if (!inviteEmail.trim()) return;
    setSaving(true);
    const res = await createInvite({
      grantor_id: user.id,
      grantee_email: inviteEmail.trim(),
      scope: inviteScope,
      ...(inviteMessage.trim() ? { message: inviteMessage.trim() } : {}),
    });
    setSaving(false);
    if (res.error || !res.data) {
      toast.error(res.error === 'invalid_email' ? t('invite.invalidEmail') : t('invite.error'));
      return;
    }
    toast.success(t('invite.sent'));
    setInviteEmail('');
    setInviteMessage('');
    setInviteScope('documents');
    setShowInvite(false);
    await refetchInvites();
  }, [user?.id, inviteEmail, inviteScope, inviteMessage, t, refetchInvites]);

  const handleRevokeInvite = useCallback(
    async (id: string) => {
      const res = await revokeInvite(id);
      if (!res.data) {
        toast.error(t('invite.revokeError'));
        return;
      }
      toast.success(t('invite.revoked'));
      await refetchInvites();
    },
    [t, refetchInvites],
  );

  const relationshipLabel = useCallback(
    (rel: string | null): string => {
      if (!rel) return t('members.relationship.other');
      const key = MEMBER_RELATIONSHIPS.includes(rel as never) ? rel : 'other';
      return t(`members.relationship.${key}`);
    },
    [t],
  );

  return (
    <div className="oila-members">
      <div className="oila-section-header">
        <button className="oila-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div>
          <h1 className="oila-section-title">{t('members.title')}</h1>
          <p className="oila-section-subtitle">{t('members.count', { count: members.length })}</p>
        </div>
        <div className="oila-section-actions">
          <button className="oila-btn oila-btn--outline" onClick={() => setShowInvite(true)}>
            <Link2 className="h-4 w-4" aria-hidden="true" />
            {t('members.inviteCta')}
          </button>
          <button className="oila-btn oila-btn--primary" onClick={() => setShowAddForm(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('members.addCta')}
          </button>
        </div>
      </div>

      {/* Loading / error / empty / content */}
      {loading ? (
        <div className="oila-members__grid" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="oila-member-card oila-skeleton" aria-hidden="true">
              <div className="oila-skeleton__avatar" />
              <div className="oila-skeleton__line" />
              <div className="oila-skeleton__line oila-skeleton__line--short" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="oila-state oila-state--error" role="alert">
          <AlertTriangle className="h-8 w-8" aria-hidden="true" />
          <p>{t('common.loadError')}</p>
          <button className="oila-btn oila-btn--outline" onClick={() => void refetch()}>
            {t('common.retry')}
          </button>
        </div>
      ) : (
        <div className="oila-members__grid">
          {members.map((member) => (
            <div key={member.id} className="oila-member-card">
              <div className="oila-member-card__header">
                <div className="oila-member-card__avatar" style={{ borderColor: 'var(--oila-primary)' }}>
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <button
                  className="oila-member-card__menu"
                  onClick={() => setPendingRemove(member)}
                  aria-label={t('members.removeAria', { name: member.name })}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <h3 className="oila-member-card__name">{member.name}</h3>
              <p className="oila-member-card__relationship">{relationshipLabel(member.relationship)}</p>
              {member.is_primary_contact && (
                <span className="oila-member-card__role" style={{ color: 'var(--oila-green)', backgroundColor: 'rgba(22,163,74,.1)' }}>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('members.primaryContact')}
                </span>
              )}
              {member.phone && <p className="oila-member-card__date">{member.phone}</p>}
            </div>
          ))}

          <button
            className="oila-member-card oila-member-card--add"
            onClick={() => setShowAddForm(true)}
            aria-label={t('members.addCta')}
          >
            <UserPlus className="h-8 w-8" aria-hidden="true" />
            <span>{t('members.addCta')}</span>
          </button>
        </div>
      )}

      {/* Pending invites — honest pending state */}
      {invites.length > 0 && (
        <section className="oila-invites" aria-label={t('invite.pendingTitle')}>
          <h2 className="oila-resources__section-title">
            <Mail className="h-4 w-4" style={{ color: 'var(--oila-primary)' }} aria-hidden="true" />
            {t('invite.pendingTitle')}
          </h2>
          <ul className="oila-invites__list">
            {invites.map((inv) => (
              <li key={inv.id} className="oila-invite-row">
                <div className="oila-invite-row__info">
                  <span className="oila-invite-row__email">{inv.grantee_email}</span>
                  <span className={`oila-invite-row__status oila-invite-row__status--${inv.status}`}>
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {t(`invite.status.${inv.status}`, { defaultValue: inv.status })}
                  </span>
                </div>
                {inv.status === 'pending' && (
                  <button
                    className="oila-btn oila-btn--sm oila-btn--outline"
                    onClick={() => void handleRevokeInvite(inv.id)}
                  >
                    {t('invite.revokeCta')}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Add member dialog */}
      <OilaDialog
        open={showAddForm}
        title={t('members.addTitle')}
        onClose={() => setShowAddForm(false)}
        closeLabel={t('common.close')}
        footer={
          <>
            <button className="oila-btn oila-btn--outline" onClick={() => setShowAddForm(false)}>
              {t('common.cancel')}
            </button>
            <button
              className="oila-btn oila-btn--primary"
              onClick={() => void handleAddMember()}
              disabled={!newName.trim() || saving}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              {t('common.add')}
            </button>
          </>
        }
      >
        <div className="oila-form-group">
          <label htmlFor="oila-member-name">{t('members.nameLabel')}</label>
          <input
            id="oila-member-name"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t('members.namePlaceholder')}
            className="oila-input"
          />
        </div>
        <div className="oila-form-group">
          <label htmlFor="oila-member-rel">{t('members.relationshipLabel')}</label>
          <select
            id="oila-member-rel"
            className="oila-input"
            value={newRelationship}
            onChange={(e) => setNewRelationship(e.target.value)}
          >
            {MEMBER_RELATIONSHIPS.map((rel) => (
              <option key={rel} value={rel}>
                {t(`members.relationship.${rel}`)}
              </option>
            ))}
          </select>
        </div>
        <div className="oila-form-group">
          <label htmlFor="oila-member-phone">{t('members.phoneLabel')}</label>
          <input
            id="oila-member-phone"
            type="tel"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            placeholder={t('members.phonePlaceholder')}
            className="oila-input"
          />
        </div>
      </OilaDialog>

      {/* Invite dialog — real account_delegations */}
      <OilaDialog
        open={showInvite}
        title={t('invite.title')}
        onClose={() => setShowInvite(false)}
        closeLabel={t('common.close')}
        footer={
          <>
            <button className="oila-btn oila-btn--outline" onClick={() => setShowInvite(false)}>
              {t('common.cancel')}
            </button>
            <button
              className="oila-btn oila-btn--primary"
              onClick={() => void handleCreateInvite()}
              disabled={!inviteEmail.trim() || saving}
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {t('invite.sendCta')}
            </button>
          </>
        }
      >
        <p className="oila-invite-desc">{t('invite.desc')}</p>
        <div className="oila-form-group">
          <label htmlFor="oila-invite-email">{t('invite.emailLabel')}</label>
          <input
            id="oila-invite-email"
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder={t('invite.emailPlaceholder')}
            className="oila-input"
          />
        </div>
        <div className="oila-form-group">
          <label htmlFor="oila-invite-scope">{t('invite.scopeLabel')}</label>
          <select
            id="oila-invite-scope"
            className="oila-input"
            value={inviteScope}
            onChange={(e) => setInviteScope(e.target.value as DelegationScope)}
          >
            {DELEGATION_SCOPES.map((scope) => (
              <option key={scope} value={scope}>
                {t(`invite.scope.${scope}`)}
              </option>
            ))}
          </select>
          <p className="oila-form-hint">{t(`invite.scopeHint.${inviteScope}`)}</p>
        </div>
        <div className="oila-form-group">
          <label htmlFor="oila-invite-msg">{t('invite.messageLabel')}</label>
          <input
            id="oila-invite-msg"
            type="text"
            value={inviteMessage}
            onChange={(e) => setInviteMessage(e.target.value)}
            placeholder={t('invite.messagePlaceholder')}
            className="oila-input"
          />
        </div>
        <p className="oila-form-hint oila-form-hint--muted">{t('invite.pendingNote')}</p>
      </OilaDialog>

      {/* Remove confirmation dialog */}
      <OilaDialog
        open={pendingRemove !== null}
        title={t('members.removeTitle')}
        onClose={() => setPendingRemove(null)}
        closeLabel={t('common.close')}
        footer={
          <>
            <button className="oila-btn oila-btn--outline" onClick={() => setPendingRemove(null)}>
              {t('common.cancel')}
            </button>
            <button
              className="oila-btn oila-btn--danger"
              onClick={() => void handleConfirmRemove()}
              disabled={saving}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {t('common.remove')}
            </button>
          </>
        }
      >
        <div className="oila-confirm">
          <Users className="h-8 w-8" style={{ color: 'var(--oila-red)' }} aria-hidden="true" />
          <p>{t('members.removeConfirm', { name: pendingRemove?.name ?? '' })}</p>
        </div>
      </OilaDialog>
    </div>
  );
}
