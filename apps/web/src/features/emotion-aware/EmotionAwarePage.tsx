import { useState, useCallback } from 'react';
import { EmotionAwareLanding } from './EmotionAwareLanding';
import { EmotionDashboard } from './EmotionDashboard';
import { EmotionSettings } from './EmotionSettings';
import { EmotionSetup } from './EmotionSetup';
import { AdaptationHistory } from './AdaptationHistory';
import './emotion-aware.css';

type Screen = 'landing' | 'dashboard' | 'settings' | 'setup' | 'history';

export function EmotionAwarePage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <EmotionAwareLanding onGoDashboard={go('dashboard')} onGoSettings={go('settings')} onGoSetup={go('setup')} onGoHistory={go('history')} />;
    case 'dashboard': return <EmotionDashboard onBack={go('landing')} />;
    case 'settings': return <EmotionSettings onBack={go('landing')} />;
    case 'setup': return <EmotionSetup onBack={go('landing')} onComplete={go('dashboard')} />;
    case 'history': return <AdaptationHistory onBack={go('landing')} />;
    default: return null;
  }
}
