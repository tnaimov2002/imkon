/**
 * Orchestrator mounted on the Crisis page. Composes Tier 0 (call-first + beacon)
 * and Tier 1 (live status, contacts, consent). When an active request exists it
 * shows the truthful status tracker; otherwise the beacon. Additive — the
 * existing crisis sections are untouched.
 */
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/AuthProvider';
import { useEmergencyContacts, useActiveEmergency } from './useEmergency';
import { EmergencyBeacon } from './EmergencyBeacon';
import { EmergencyStatusTracker } from './EmergencyStatusTracker';
import { EmergencyContactsManager } from './EmergencyContactsManager';
import { EmergencyConsent } from './EmergencyConsent';
import { isTerminal } from './emergencyApi';
import './emergency.css';

export function EmergencyPanel() {
  const { t } = useTranslation('emergency');
  const { user } = useAuth();
  const { contacts } = useEmergencyContacts(user?.id);
  const active = useActiveEmergency(user?.id);

  const showStatus = active.event && !isTerminal(active.event.status);

  return (
    <div className="em-panel">
      {showStatus && active.event ? (
        <EmergencyStatusTracker
          event={active.event}
          notifications={active.notifications}
          acks={active.acks}
          shouldPromptCall103={active.shouldPromptCall103}
          onResolved={() => active.setEventId(null)}
        />
      ) : (
        <EmergencyBeacon hasContacts={contacts.length > 0} onSubmitted={(id) => active.setEventId(id)} />
      )}

      <EmergencyConsent />
      <EmergencyContactsManager />
      <p className="sr-only" aria-hidden="true">{t('common.close')}</p>
    </div>
  );
}
