import { useState, useCallback } from 'react';
import { CertificationsLanding } from './CertificationsLanding';
import { CertificationPrograms } from './CertificationPrograms';
import { CertificationApply } from './CertificationApply';
import { CertificationRegistry } from './CertificationRegistry';
import { CertificationVerify } from './CertificationVerify';
import './certifications.css';
type Screen = 'landing' | 'programs' | 'apply' | 'registry' | 'verify';
export function CertificationsPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);
  switch (screen) {
    case 'landing': return <CertificationsLanding onGoPrograms={go('programs')} onGoRegistry={go('registry')} onGoVerify={go('verify')} />;
    case 'programs': return <CertificationPrograms onBack={go('landing')} onApply={go('apply')} />;
    case 'apply': return <CertificationApply onBack={go('programs')} />;
    case 'registry': return <CertificationRegistry onBack={go('landing')} />;
    case 'verify': return <CertificationVerify onBack={go('landing')} />;
    default: return null;
  }
}
