import { useState, useCallback } from 'react';
import { BusinessLanding } from './BusinessLanding';
import { BusinessDashboard } from './BusinessDashboard';
import { VacancyPosting } from './VacancyPosting';
import { WorkplaceAudit } from './WorkplaceAudit';
import { EmployeeTraining } from './EmployeeTraining';
import { TaxBenefits } from './TaxBenefits';
import { CertificationProgram } from './CertificationProgram';
import './business-portal.css';

type Screen = 'landing' | 'dashboard' | 'vacancies' | 'audit' | 'training' | 'tax' | 'certification';

export function BusinessPortalPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <BusinessLanding onGoDashboard={go('dashboard')} onGoVacancies={go('vacancies')} onGoAudit={go('audit')} onGoTraining={go('training')} onGoTax={go('tax')} onGoCert={go('certification')} />;
    case 'dashboard': return <BusinessDashboard onBack={go('landing')} />;
    case 'vacancies': return <VacancyPosting onBack={go('landing')} />;
    case 'audit': return <WorkplaceAudit onBack={go('landing')} />;
    case 'training': return <EmployeeTraining onBack={go('landing')} />;
    case 'tax': return <TaxBenefits onBack={go('landing')} />;
    case 'certification': return <CertificationProgram onBack={go('landing')} />;
    default: return null;
  }
}
