import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { PremiumLanding } from './PremiumLanding';
import { PremiumPlans } from './PremiumPlans';
import { PremiumBilling } from './PremiumBilling';
import { usePremiumData } from './usePremiumData';
import './premium.css';

type Screen = 'landing' | 'plans' | 'billing';

export function PremiumPage() {
  const { t } = useTranslation('premium');
  const [screen, setScreen] = useState<Screen>('landing');
  const data = usePremiumData();
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  // Top-level honest error state (e.g. plans catalog unreachable). Individual
  // screens still render their own loading skeletons via the shared `data`.
  if (data.error) {
    return (
      <div className="prem-state" role="alert" aria-live="assertive">
        <AlertCircle size={32} className="prem-state-icon" aria-hidden="true" />
        <p className="prem-state-title">{t('errors.loadFailed')}</p>
        <p className="prem-state-desc">{data.error}</p>
        <button
          type="button"
          className="prem-btn prem-btn-outline"
          onClick={() => void data.refetch()}
        >
          <RotateCcw size={16} aria-hidden="true" /> {t('actions.retry')}
        </button>
      </div>
    );
  }

  switch (screen) {
    case 'landing':
      return <PremiumLanding data={data} onGoPlans={go('plans')} onGoBilling={go('billing')} />;
    case 'plans':
      return <PremiumPlans data={data} onBack={go('landing')} onGoBilling={go('billing')} />;
    case 'billing':
      return <PremiumBilling data={data} onBack={go('landing')} onGoPlans={go('plans')} />;
    default:
      return null;
  }
}
