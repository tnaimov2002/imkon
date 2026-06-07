/**
 * SocialSupportPage — state-machine router for all social support sub-features.
 *
 * Flow:
 *   hub → volunteer_landing → request_type → request_details → matching
 *        → matches → confirmed
 *        └→ volunteer_onboard (real registration)
 *        campaigns / legal / forum — full modules
 *
 * The request submit + match persistence are REAL writes. We only advance to
 * the confirmation screen after both the request row and the proposed match
 * row are persisted server-side. On any failure we surface an honest error and
 * stay on the matches screen — never a fabricated confirmation.
 */
import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/AuthProvider';
import { toast } from 'sonner';

import { SocialHub } from './SocialHub';
import { VolunteerLanding } from './volunteer/VolunteerLanding';
import { VolunteerOnboard } from './volunteer/VolunteerOnboard';
import { RequestTypeSelector } from './volunteer/RequestTypeSelector';
import { RequestDetailsForm, type RequestData } from './volunteer/RequestDetailsForm';
import { VolunteerMatchResults } from './volunteer/VolunteerMatchResults';
import { VolunteerDetailDialog } from './volunteer/VolunteerDetailDialog';
import { RequestConfirmation } from './volunteer/RequestConfirmation';
import { CampaignsPage } from './campaigns/CampaignsPage';
import { LegalAidPage } from './legal/LegalAidPage';
import { ForumPage } from './forum/ForumPage';
import {
  matchVolunteers,
  submitRequest,
  persistVolunteerMatch,
  getSocialErrorMessage,
  type ScoredVolunteer,
} from './socialApi';

import './social.css';

type Screen =
  | 'hub'
  | 'volunteer_landing'
  | 'volunteer_onboard'
  | 'request_type'
  | 'request_details'
  | 'matching'
  | 'matches'
  | 'confirmed'
  | 'campaigns'
  | 'legal'
  | 'forum';

export function SocialSupportPage() {
  const { session } = useAuth();
  const { t } = useTranslation('social');
  const [screen, setScreen] = useState<Screen>('hub');

  // Flow state
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [matchedVolunteers, setMatchedVolunteers] = useState<ScoredVolunteer[]>([]);
  const [selectedVolunteer, setSelectedVolunteer] = useState<ScoredVolunteer | null>(null);
  const [detailVolunteer, setDetailVolunteer] = useState<ScoredVolunteer | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchError, setMatchError] = useState(false);

  const requireAuth = useCallback((): boolean => {
    if (!session?.user?.id) {
      toast.error(t('common.sign_in_required'));
      return false;
    }
    return true;
  }, [session?.user?.id, t]);

  // Hub navigation
  const handleHubNavigate = useCallback((module: string) => {
    switch (module) {
      case 'volunteer': setScreen('volunteer_landing'); break;
      case 'campaigns': setScreen('campaigns'); break;
      case 'legal': setScreen('legal'); break;
      case 'forum': setScreen('forum'); break;
    }
  }, []);

  // Run matching for the current request type (real volunteers).
  const runMatching = useCallback(async (type: string) => {
    setMatchLoading(true);
    setMatchError(false);
    try {
      const matches = await matchVolunteers(type);
      setMatchedVolunteers(matches);
    } catch (err) {
      console.error('matchVolunteers failed:', getSocialErrorMessage(err));
      setMatchedVolunteers([]);
      setMatchError(true);
    } finally {
      setMatchLoading(false);
    }
  }, []);

  // Submit request (real RPC) then start matching.
  const handleSubmitRequest = useCallback(
    async (data: RequestData) => {
      if (!selectedType) return;
      if (!requireAuth()) return;

      setScreen('matching');
      setMatchLoading(true);
      setMatchError(false);

      try {
        // 1) Persist the request (returns the real request id).
        const id = await submitRequest({ ...data, request_type: selectedType });
        setRequestId(id);
      } catch (err) {
        console.error('submitRequest failed:', getSocialErrorMessage(err));
        toast.error(t('request_form.submit_error'));
        setScreen('request_details');
        setMatchLoading(false);
        return;
      }

      // 2) Load real matches.
      await runMatching(selectedType);
      setScreen('matches');
    },
    [selectedType, requireAuth, runMatching, t]
  );

  // Select a volunteer → persist the match, then show confirmation.
  const handleSelectVolunteer = useCallback(
    async (v: ScoredVolunteer) => {
      if (!requestId) {
        toast.error(t('matching.persist_error'));
        return;
      }
      setDetailOpen(false);
      setMatchLoading(true);

      const reasoning = v.match_reasons
        .map((r) => {
          const value = r.key === 'skill' && typeof r.value === 'string'
            ? t(`types.${r.value}.label`, { defaultValue: r.value })
            : r.value;
          return t(`matching.reason.${r.key}`, { value, defaultValue: t('matching.reason.default') });
        })
        .join('. ');

      try {
        await persistVolunteerMatch({
          requestId,
          volunteerId: v.id,
          matchScore: v.match_score,
          matchReasoning: reasoning || t('matching.reason.default'),
        });
        setSelectedVolunteer(v);
        setScreen('confirmed');
      } catch (err) {
        // Honest failure: no confirmation screen if the match wasn't saved.
        console.error('persistVolunteerMatch failed:', getSocialErrorMessage(err));
        toast.error(t('matching.persist_error'));
      } finally {
        setMatchLoading(false);
      }
    },
    [requestId, t]
  );

  const handleViewDetails = useCallback((v: ScoredVolunteer) => {
    setDetailVolunteer(v);
    setDetailOpen(true);
  }, []);

  const retryMatching = useCallback(() => {
    if (selectedType) void runMatching(selectedType);
  }, [selectedType, runMatching]);

  // Reset to hub
  const resetToHub = useCallback(() => {
    setScreen('hub');
    setSelectedType(null);
    setRequestId(null);
    setMatchedVolunteers([]);
    setSelectedVolunteer(null);
    setDetailVolunteer(null);
    setDetailOpen(false);
    setMatchError(false);
  }, []);

  // Render current screen
  switch (screen) {
    case 'hub':
      return <SocialHub onNavigate={handleHubNavigate} />;

    case 'volunteer_landing':
      return (
        <VolunteerLanding
          onRequestHelp={() => (requireAuth() ? setScreen('request_type') : undefined)}
          onVolunteer={() => (requireAuth() ? setScreen('volunteer_onboard') : undefined)}
          onBack={resetToHub}
        />
      );

    case 'volunteer_onboard':
      return <VolunteerOnboard onBack={() => setScreen('volunteer_landing')} />;

    case 'request_type':
      return (
        <RequestTypeSelector
          selected={selectedType}
          onSelect={setSelectedType}
          onBack={() => setScreen('volunteer_landing')}
          onNext={() => selectedType && setScreen('request_details')}
        />
      );

    case 'request_details':
      return (
        <RequestDetailsForm
          requestType={selectedType!}
          onBack={() => setScreen('request_type')}
          onSubmit={handleSubmitRequest}
        />
      );

    case 'matching':
      return (
        <VolunteerMatchResults
          volunteers={[]}
          loading={true}
          error={false}
          onSelect={handleSelectVolunteer}
          onViewDetails={handleViewDetails}
          onRetry={retryMatching}
          onBack={() => setScreen('request_details')}
        />
      );

    case 'matches':
      return (
        <>
          <VolunteerMatchResults
            volunteers={matchedVolunteers}
            loading={matchLoading}
            error={matchError}
            onSelect={handleSelectVolunteer}
            onViewDetails={handleViewDetails}
            onRetry={retryMatching}
            onBack={() => setScreen('request_details')}
          />
          <VolunteerDetailDialog
            volunteer={detailVolunteer}
            isOpen={detailOpen}
            onClose={() => setDetailOpen(false)}
            onSelect={handleSelectVolunteer}
          />
        </>
      );

    case 'confirmed':
      return (
        <RequestConfirmation
          volunteer={selectedVolunteer!}
          onBackToHub={resetToHub}
        />
      );

    case 'campaigns':
      return <CampaignsPage onBack={resetToHub} />;

    case 'legal':
      return <LegalAidPage onBack={resetToHub} />;

    case 'forum':
      return <ForumPage onBack={resetToHub} />;

    default:
      return <SocialHub onNavigate={handleHubNavigate} />;
  }
}
