import { BusinessLanding } from './BusinessLanding';
import { BusinessDashboard } from './BusinessDashboard';
import { VacancyPosting } from './VacancyPosting';
import { WorkplaceAudit } from './WorkplaceAudit';
import { EmployeeTraining } from './EmployeeTraining';
import { TaxBenefits } from './TaxBenefits';
import { CertificationProgram } from './CertificationProgram';
import { useScreen } from './useScreen';
import './business-portal.css';

export function BusinessPortalPage() {
  const { screen, goTo } = useScreen();

  switch (screen) {
    case 'landing':
      return (
        <BusinessLanding
          onGoDashboard={goTo('dashboard')}
          onGoVacancies={goTo('vacancies')}
          onGoAudit={goTo('audit')}
          onGoTraining={goTo('training')}
          onGoTax={goTo('tax')}
          onGoCert={goTo('certification')}
        />
      );
    case 'dashboard':
      return <BusinessDashboard onBack={goTo('landing')} onGoVacancies={goTo('vacancies')} onGoTax={goTo('tax')} />;
    case 'vacancies':
      return <VacancyPosting onBack={goTo('landing')} />;
    case 'audit':
      return <WorkplaceAudit onBack={goTo('landing')} />;
    case 'training':
      return <EmployeeTraining onBack={goTo('landing')} />;
    case 'tax':
      return <TaxBenefits onBack={goTo('landing')} />;
    case 'certification':
      return <CertificationProgram onBack={goTo('landing')} onGoAudit={goTo('audit')} onGoTraining={goTo('training')} />;
    default:
      return null;
  }
}
