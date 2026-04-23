import { useState, useCallback } from 'react';
import { InternationalLanding } from './InternationalLanding';
import { PartnerDirectory } from './PartnerDirectory';
import { TravelAssistance } from './TravelAssistance';
import './international.css';

type Screen = 'landing' | 'directory' | 'travel';

export function InternationalPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <InternationalLanding onGoDirectory={go('directory')} onGoTravel={go('travel')} />;
    case 'directory': return <PartnerDirectory onBack={go('landing')} />;
    case 'travel': return <TravelAssistance onBack={go('landing')} />;
    default: return null;
  }
}
