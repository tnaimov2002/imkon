import { useState, useCallback } from 'react';
import { TwinLanding } from './TwinLanding';
import { TwinCreation } from './TwinCreation';
import { TwinDashboard } from './TwinDashboard';
import { ScenarioPractice } from './ScenarioPractice';
import { AdvocacyPreparation } from './AdvocacyPreparation';
import { FamilyTwin } from './FamilyTwin';
import './digital-twin.css';

type Screen = 'landing' | 'create' | 'dashboard' | 'practice' | 'advocacy' | 'family';

export function DigitalTwinPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <TwinLanding onGoCreate={go('create')} onGoDashboard={go('dashboard')} onGoPractice={go('practice')} onGoAdvocacy={go('advocacy')} onGoFamily={go('family')} />;
    case 'create': return <TwinCreation onBack={go('landing')} onComplete={go('dashboard')} />;
    case 'dashboard': return <TwinDashboard onBack={go('landing')} onGoCreate={go('create')} />;
    case 'practice': return <ScenarioPractice onBack={go('landing')} />;
    case 'advocacy': return <AdvocacyPreparation onBack={go('landing')} />;
    case 'family': return <FamilyTwin onBack={go('landing')} />;
    default: return null;
  }
}
