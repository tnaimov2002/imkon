import { useState, useCallback } from 'react';
import { FoundationLanding } from './FoundationLanding';
import { FoundationPrograms } from './FoundationPrograms';
import { FoundationImpact } from './FoundationImpact';
import { FoundationPartners } from './FoundationPartners';
import { FoundationDonateDialog } from './FoundationDonateDialog';
import type { FoundationCampaign } from './foundationApi';
import './foundation.css';

type Screen = 'landing' | 'programs' | 'impact' | 'partners';

export function FoundationPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  // Shared donate dialog: any screen can open it for a specific campaign.
  const [donateFor, setDonateFor] = useState<FoundationCampaign | null>(null);
  // Bumping this key forces dependent screens to refetch after a pledge.
  const [refreshKey, setRefreshKey] = useState(0);

  const go = useCallback((s: Screen) => () => setScreen(s), []);
  const openDonate = useCallback((c: FoundationCampaign) => setDonateFor(c), []);
  const onDonated = useCallback(() => {
    setDonateFor(null);
    setRefreshKey((k) => k + 1);
  }, []);

  return (
    <>
      {screen === 'landing' && (
        <FoundationLanding
          key={`landing-${refreshKey}`}
          onGoPrograms={go('programs')}
          onGoImpact={go('impact')}
          onGoPartners={go('partners')}
          onDonate={openDonate}
        />
      )}
      {screen === 'programs' && (
        <FoundationPrograms
          key={`programs-${refreshKey}`}
          onBack={go('landing')}
          onDonate={openDonate}
        />
      )}
      {screen === 'impact' && <FoundationImpact key={`impact-${refreshKey}`} onBack={go('landing')} />}
      {screen === 'partners' && <FoundationPartners onBack={go('landing')} />}

      <FoundationDonateDialog
        campaign={donateFor}
        onClose={() => setDonateFor(null)}
        onDonated={onDonated}
      />
    </>
  );
}
