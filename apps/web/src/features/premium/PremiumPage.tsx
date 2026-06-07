import { useState, useCallback } from 'react';
import { PremiumLanding } from './PremiumLanding';
import { PremiumPlans } from './PremiumPlans';
import { PremiumBilling } from './PremiumBilling';
import './premium.css';
type Screen = 'landing' | 'plans' | 'billing';
export function PremiumPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);
  switch (screen) {
    case 'landing': return <PremiumLanding onGoPlans={go('plans')} onGoBilling={go('billing')} />;
    case 'plans': return <PremiumPlans onBack={go('landing')} />;
    case 'billing': return <PremiumBilling onBack={go('landing')} />;
    default: return null;
  }
}
