import { useState, useCallback } from 'react';
import { EnterpriseLanding } from './EnterpriseLanding';
import { EnterpriseDashboard } from './EnterpriseDashboard';
import { WhiteLabelConfig } from './WhiteLabelConfig';
import { ComplianceReporting } from './ComplianceReporting';
import { APIManagement } from './APIManagement';
import './enterprise.css';

type Screen = 'landing' | 'dashboard' | 'whitelabel' | 'compliance' | 'api';

export function EnterprisePage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <EnterpriseLanding onGoDashboard={go('dashboard')} onGoWhiteLabel={go('whitelabel')} onGoCompliance={go('compliance')} onGoAPI={go('api')} />;
    case 'dashboard': return <EnterpriseDashboard onBack={go('landing')} />;
    case 'whitelabel': return <WhiteLabelConfig onBack={go('landing')} />;
    case 'compliance': return <ComplianceReporting onBack={go('landing')} />;
    case 'api': return <APIManagement onBack={go('landing')} />;
    default: return null;
  }
}
