/**
 * SocialSupportPage — State machine router for all social support sub-features
 *
 * States:
 *   hub → volunteer_landing → request_type → request_details → matching → matches → confirmed
 *        └→ volunteer_onboard (coming soon)
 *        campaigns / legal / forum — FULL modules
 */
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { supabase } from '@/lib/supabase';

import { SocialHub } from './SocialHub';
import { VolunteerLanding } from './volunteer/VolunteerLanding';
import { RequestTypeSelector } from './volunteer/RequestTypeSelector';
import { RequestDetailsForm } from './volunteer/RequestDetailsForm';
import { VolunteerMatchResults } from './volunteer/VolunteerMatchResults';
import { RequestConfirmation } from './volunteer/RequestConfirmation';
import { CampaignsPage } from './campaigns/CampaignsPage';
import { LegalAidPage } from './legal/LegalAidPage';
import { ForumPage } from './forum/ForumPage';
import { matchVolunteers, submitRequest } from './socialApi';
import type { Volunteer } from './socialApi';

import './social.css';

type Screen =
  | 'hub'
  | 'volunteer_landing'
  | 'request_type'
  | 'request_details'
  | 'matching'
  | 'matches'
  | 'confirmed'
  | 'campaigns'
  | 'legal'
  | 'forum';

interface VolunteerWithScore extends Volunteer {
  match_score: number;
  match_reasoning: string;
}

export function SocialSupportPage() {
  const { session } = useAuth();
  const [screen, setScreen] = useState<Screen>('hub');
  const [internalUserId, setInternalUserId] = useState<string | null>(null);

  // Flow state
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [matchedVolunteers, setMatchedVolunteers] = useState<VolunteerWithScore[]>([]);
  const [selectedVolunteer, setSelectedVolunteer] = useState<VolunteerWithScore | null>(null);
  const [matchLoading, setMatchLoading] = useState(false);

  // Resolve internal user ID from identity.users
  useEffect(() => {
    if (!session?.user?.id) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase.rpc as any)('get_internal_user_id')
      .then(({ data }: { data: string | null }) => {
        if (data) setInternalUserId(data);
      })
      .catch(() => {
        // Fallback: use auth uid directly for demo
        setInternalUserId(session.user.id);
      });
  }, [session?.user?.id]);

  // Hub navigation
  const handleHubNavigate = useCallback((module: string) => {
    switch (module) {
      case 'volunteer': setScreen('volunteer_landing'); break;
      case 'campaigns': setScreen('campaigns'); break;
      case 'legal': setScreen('legal'); break;
      case 'forum': setScreen('forum'); break;
    }
  }, []);

  // Submit request & start matching
  const handleSubmitRequest = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (data: any) => {
      if (!selectedType) return;
      setScreen('matching');
      setMatchLoading(true);

      try {
        // Submit to DB (non-blocking — matching proceeds even if this fails)
        submitRequest(internalUserId ?? '', {
          ...data,
          request_type: selectedType,
        }).catch((err) => console.warn('Request save failed (non-blocking):', err));

        // AI matching (this is the critical path)
        const matches = await matchVolunteers(selectedType, data.urgency_level);
        setMatchedVolunteers(matches);
        setScreen('matches');
      } catch (err) {
        console.error('Matching error:', err);
        // Still try to get volunteers even on error
        try {
          const fallback = await matchVolunteers(selectedType, 'flexible');
          setMatchedVolunteers(fallback);
        } catch { setMatchedVolunteers([]); }
        setScreen('matches');
      } finally {
        setMatchLoading(false);
      }
    },
    [internalUserId, selectedType]
  );

  // Select volunteer
  const handleSelectVolunteer = useCallback((v: VolunteerWithScore) => {
    setSelectedVolunteer(v);
    setScreen('confirmed');
  }, []);

  // Reset to hub
  const resetToHub = useCallback(() => {
    setScreen('hub');
    setSelectedType(null);
    setMatchedVolunteers([]);
    setSelectedVolunteer(null);
  }, []);


  // Render current screen
  switch (screen) {
    case 'hub':
      return <SocialHub onNavigate={handleHubNavigate} />;

    case 'volunteer_landing':
      return (
        <VolunteerLanding
          onRequestHelp={() => setScreen('request_type')}
          onVolunteer={() => alert('Ko\'ngilli ro\'yxatdan o\'tish tez kunda!')}
          onBack={resetToHub}
        />
      );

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
          onSelect={handleSelectVolunteer}
          onBack={() => setScreen('request_details')}
        />
      );

    case 'matches':
      return (
        <VolunteerMatchResults
          volunteers={matchedVolunteers}
          loading={matchLoading}
          onSelect={handleSelectVolunteer}
          onBack={() => setScreen('request_details')}
        />
      );

    case 'confirmed':
      return (
        <RequestConfirmation
          volunteer={selectedVolunteer!}
          requestType={selectedType!}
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
