import { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { EnterpriseLanding } from './EnterpriseLanding';
import { EnterpriseDashboard } from './EnterpriseDashboard';
import { WhiteLabelConfig } from './WhiteLabelConfig';
import { ComplianceReporting } from './ComplianceReporting';
import { APIManagement } from './APIManagement';
import './enterprise.css';

const NS = 'enterprise';

type Screen = 'landing' | 'dashboard' | 'whitelabel' | 'compliance' | 'api';

const SCREEN_TITLE_KEY: Record<Screen, string> = {
  landing: 'landing.title',
  dashboard: 'dashboard.title',
  whitelabel: 'whitelabel.title',
  compliance: 'compliance.title',
  api: 'api.title',
};

export function EnterprisePage() {
  const { t } = useTranslation(NS);
  const [screen, setScreen] = useState<Screen>('landing');
  // Live announcement for assistive tech when the sub-screen changes.
  const [announce, setAnnounce] = useState('');
  // Ref to the heading of the active screen for focus management.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isFirstRender = useRef(true);

  const go = useCallback((s: Screen) => () => setScreen(s), []);

  // On screen change (not initial mount): move focus to the new heading and
  // announce the change so keyboard / screen-reader users are not lost.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setAnnounce(t(SCREEN_TITLE_KEY[screen]));
    const id = requestAnimationFrame(() => {
      headingRef.current?.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [screen, t]);

  return (
    <>
      {/* Polite live region announcing sub-screen navigation. */}
      <div aria-live="polite" className="ent-sr-only">
        {announce}
      </div>
      {screen === 'landing' && (
        <EnterpriseLanding
          headingRef={headingRef}
          onGoDashboard={go('dashboard')}
          onGoWhiteLabel={go('whitelabel')}
          onGoCompliance={go('compliance')}
          onGoAPI={go('api')}
        />
      )}
      {screen === 'dashboard' && <EnterpriseDashboard headingRef={headingRef} onBack={go('landing')} />}
      {screen === 'whitelabel' && <WhiteLabelConfig headingRef={headingRef} onBack={go('landing')} />}
      {screen === 'compliance' && <ComplianceReporting headingRef={headingRef} onBack={go('landing')} />}
      {screen === 'api' && <APIManagement headingRef={headingRef} onBack={go('landing')} />}
    </>
  );
}
