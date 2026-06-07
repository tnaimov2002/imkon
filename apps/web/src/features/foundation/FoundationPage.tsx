import { useState, useCallback } from 'react';
import { FoundationLanding } from './FoundationLanding';
import { FoundationPrograms } from './FoundationPrograms';
import { FoundationDonate } from './FoundationDonate';
import { FoundationImpact } from './FoundationImpact';
import { FoundationPartners } from './FoundationPartners';
import './foundation.css';
type Screen = 'landing' | 'programs' | 'donate' | 'impact' | 'partners';
export function FoundationPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);
  switch (screen) {
    case 'landing': return <FoundationLanding onGoPrograms={go('programs')} onGoDonate={go('donate')} onGoImpact={go('impact')} onGoPartners={go('partners')} />;
    case 'programs': return <FoundationPrograms onBack={go('landing')} />;
    case 'donate': return <FoundationDonate onBack={go('landing')} />;
    case 'impact': return <FoundationImpact onBack={go('landing')} />;
    case 'partners': return <FoundationPartners onBack={go('landing')} />;
    default: return null;
  }
}
