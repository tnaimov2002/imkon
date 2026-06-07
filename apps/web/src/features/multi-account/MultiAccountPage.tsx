/**
 * MultiAccountPage (route /dashboard/multi-account) — real account-delegation /
 * guardianship / business-roles / legacy-planning surface. Every section reads
 * live Supabase data and every control performs a real mutation:
 *   - Outgoing delegations (grantor) + revoke (confirmation Dialog → status 'revoked')
 *   - Incoming consent requests (grantee) + accept/decline (real status update,
 *     re-auth gate for medical/financial/full)
 *   - Real account-context switch (accepted incoming delegations) recorded as an
 *     honest audit entry in public.notifications (type 'system')
 *   - Family members (public.family_members), tenant memberships (ent_tenant_users),
 *     platform roles (id_user_roles + id_roles joined client-side)
 *   - Permissions matrix with per-cell text alternatives (no colour/icon-only)
 *   - Legacy planning links honestly to /dashboard/estate
 *
 * The audit.* schema is not PostgREST-exposed; the gap is documented in
 * audit/raw/shared-requests-multi-account.md and we use notifications as the
 * honest audit surface meanwhile.
 *
 * Accessibility: semantic <main>/<section> landmarks tied to headings via
 * aria-labelledby; the impersonation banner lives in an aria-live region;
 * decorative icons are aria-hidden; all targets meet 44px.
 */
import { useCallback, useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, UserPlus } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchIncomingDelegations,
  recordAuditEvent,
  type DelegationRelationship,
  type DelegationRow,
} from './lib/multiAccountApi';
import { AccountSwitcher, type ActiveContext } from './components/AccountSwitcher';
import { RelationshipsSection } from './components/RelationshipsSection';
import { IncomingDelegationsSection } from './components/IncomingDelegationsSection';
import { AddRelationshipDialog } from './components/AddRelationshipDialog';
import { BusinessMembersSection } from './components/BusinessMembersSection';
import { FamilyMembersSection } from './components/FamilyMembersSection';
import { RolesSection } from './components/RolesSection';
import { PermissionsMatrix } from './components/PermissionsMatrix';
import { LegacyPlanningSection } from './components/LegacyPlanningSection';
import { AuditLogSection } from './components/AuditLogSection';

const GUIDE_RELATIONSHIPS: DelegationRelationship[] = ['family', 'guardian', 'caregiver', 'business', 'legal'];

interface AddCard {
  relationship: DelegationRelationship;
  key: 'family' | 'guardian' | 'caregiver' | 'business';
}

const ADD_CARDS: AddCard[] = [
  { relationship: 'family', key: 'family' },
  { relationship: 'guardian', key: 'guardian' },
  { relationship: 'caregiver', key: 'caregiver' },
  { relationship: 'business', key: 'business' },
];

export function MultiAccountPage() {
  const { t } = useTranslation('multi-account');
  const { user } = useAuth();

  const primaryLabel = user?.user_metadata?.full_name || user?.email || t('switcher.primaryAccount');

  // Account context (real, lifted) — drives the switcher banner + audit entry.
  const [active, setActive] = useState<ActiveContext>({ delegationId: null, label: primaryLabel });
  // Accepted incoming delegations populate the switcher's managed accounts.
  const [accepted, setAccepted] = useState<DelegationRow[]>([]);

  // Reload coordination: bumping forces dependent sections to refetch.
  const [delegationReload, setDelegationReload] = useState(0);
  const [auditReload, setAuditReload] = useState(0);

  // Add-relationship dialog.
  const [addOpen, setAddOpen] = useState(false);
  const [addRelationship, setAddRelationship] = useState<DelegationRelationship>('family');

  // Heading ids for aria-labelledby landmarks.
  const guideHeadingId = useId();
  const switcherHeadingId = useId();
  const relationshipsHeadingId = useId();
  const incomingHeadingId = useId();
  const addHeadingId = useId();
  const businessHeadingId = useId();
  const familyHeadingId = useId();
  const rolesHeadingId = useId();
  const matrixHeadingId = useId();
  const legacyHeadingId = useId();
  const auditHeadingId = useId();

  const handleSwitch = useCallback(
    async (next: ActiveContext) => {
      setActive(next);
      if (!user?.id) return;
      // Honest audit entry: context switch only changes the view.
      const isReturn = next.delegationId === null;
      await recordAuditEvent(
        user.id,
        t('switcher.auditTitle'),
        isReturn ? t('switcher.auditReturnBody') : t('switcher.auditBody', { name: next.label }),
      );
      setAuditReload((k) => k + 1);
    },
    [user?.id, t],
  );

  const openAdd = (relationship: DelegationRelationship) => {
    setAddRelationship(relationship);
    setAddOpen(true);
  };

  const handleCreated = () => {
    setDelegationReload((k) => k + 1);
  };

  // When an incoming request is accepted/declined, refresh outgoing+switcher set.
  const handleIncomingChanged = () => {
    setDelegationReload((k) => k + 1);
  };

  return (
    <main className="space-y-6 max-w-5xl" aria-labelledby="ma-page-title">
      <div>
        <h1 id="ma-page-title" className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <Users className="h-7 w-7 text-blue-500" aria-hidden="true" />
          {t('page.title')}
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>{t('page.subtitle')}</p>
      </div>

      {/* Relationship types guide */}
      <section aria-labelledby={guideHeadingId}>
        <h2 id={guideHeadingId} className="sr-only">{t('guide.title')}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {GUIDE_RELATIONSHIPS.map((key) => (
            <div
              key={key}
              className="p-4 rounded-xl border"
              style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
            >
              <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{t(`guide.${key}.label`)}</div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t(`guide.${key}.desc`)}</div>
            </div>
          ))}
        </div>
      </section>

      {!user?.id ? (
        <Card>
          <CardContent className="py-6">
            <p className="text-sm text-center" style={{ color: 'var(--theme-text-secondary)' }}>{t('page.loading')}</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Account context switcher */}
          <section aria-labelledby={switcherHeadingId}>
            <AccountSwitcher
              headingId={switcherHeadingId}
              primaryLabel={primaryLabel}
              accepted={accepted}
              active={active}
              onSwitch={(next) => void handleSwitch(next)}
            />
          </section>

          {/* Incoming consent requests (grantee) — also feeds accepted set */}
          <section aria-labelledby={incomingHeadingId}>
            <IncomingDelegationsSection
              userId={user.id}
              headingId={incomingHeadingId}
              reloadKey={delegationReload}
              onChanged={handleIncomingChanged}
            />
          </section>

          {/* Accepted accounts source for the switcher */}
          <AcceptedFeeder userId={user.id} reloadKey={delegationReload} onLoaded={setAccepted} />

          {/* Outgoing delegations (grantor) + revoke */}
          <section aria-labelledby={relationshipsHeadingId}>
            <RelationshipsSection
              userId={user.id}
              headingId={relationshipsHeadingId}
              reloadKey={delegationReload}
            />
          </section>

          {/* Add new relationship CTAs */}
          <section aria-labelledby={addHeadingId}>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-50">
                    <UserPlus className="h-5 w-5 text-blue-600" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 id={addHeadingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('add.title')}</h2>
                    <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('add.subtitle')}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-3">
                  {ADD_CARDS.map((card) => (
                    <button
                      key={card.key}
                      type="button"
                      onClick={() => openAdd(card.relationship)}
                      className="p-4 rounded-xl border text-left transition-all hover:shadow-md hover:border-[#0050b3]/40 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]"
                      style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
                    >
                      <div className="font-medium text-sm mb-1" style={{ color: 'var(--theme-text)' }}>{t(`add.cards.${card.key}.label`)}</div>
                      <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t(`add.cards.${card.key}.desc`)}</p>
                      <span className="mt-3 inline-block text-xs font-medium" style={{ color: 'var(--theme-primary)' }}>
                        {t(`add.cards.${card.key}.action`)} →
                      </span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Business / tenant memberships */}
          <section aria-labelledby={businessHeadingId}>
            <BusinessMembersSection userId={user.id} headingId={businessHeadingId} />
          </section>

          {/* Family members */}
          <section aria-labelledby={familyHeadingId}>
            <FamilyMembersSection userId={user.id} headingId={familyHeadingId} />
          </section>

          {/* Platform roles */}
          <section aria-labelledby={rolesHeadingId}>
            <RolesSection userId={user.id} headingId={rolesHeadingId} />
          </section>

          {/* Permissions matrix (informational) */}
          <section aria-labelledby={matrixHeadingId}>
            <PermissionsMatrix headingId={matrixHeadingId} />
          </section>

          {/* Legacy planning → estate */}
          <section aria-labelledby={legacyHeadingId}>
            <LegacyPlanningSection headingId={legacyHeadingId} />
          </section>

          {/* Audit log (notifications system surface) */}
          <section aria-labelledby={auditHeadingId}>
            <AuditLogSection userId={user.id} headingId={auditHeadingId} reloadKey={auditReload} />
          </section>

          <AddRelationshipDialog
            isOpen={addOpen}
            onClose={() => setAddOpen(false)}
            grantorId={user.id}
            initialRelationship={addRelationship}
            onCreated={handleCreated}
          />
        </>
      )}
    </main>
  );
}

/**
 * AcceptedFeeder — a tiny headless loader that fetches the user's ACCEPTED
 * incoming delegations and lifts them to the page so the AccountSwitcher can
 * present real managed accounts. Kept separate so the switcher itself stays
 * presentational and the page owns context state.
 */
function AcceptedFeeder({
  userId,
  reloadKey,
  onLoaded,
}: {
  userId: string;
  reloadKey: number;
  onLoaded: (rows: DelegationRow[]) => void;
}) {
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await fetchIncomingDelegations(userId);
      if (!cancelled) {
        onLoaded(res.data.filter((r) => r.status === 'accepted'));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, reloadKey, onLoaded]);
  return null;
}
