import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ParentingLanding } from './ParentingLanding';
import { DisabledParentsHub } from './DisabledParentsHub';
import { ParentsOfPWDHub } from './ParentsOfPWDHub';
import { AIParentingCoach } from './AIParentingCoach';
import { ParentCommunity } from './ParentCommunity';
import { ParentalRightsHub } from './ParentalRightsHub';
import { PreparingForParenthood } from './PreparingForParenthood';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';
import './parenting.css';

type Screen = 'landing' | 'disabled-parents' | 'parents-of-pwd' | 'coach' | 'community' | 'rights' | 'preparing';

const PR_COMMANDS: VoiceCommand[] = [
  { id: 'pr-dp', patterns: ['nogironligi bor ota-ona', 'men ota-onaman'], keywords: ['ota-ona', 'bolam'], intentType: 'navigate', defaultTarget: 'disabled-parents', activeRoutes: ['/dashboard/parenting*'], description: 'Nogironligi bor ota-onalar', emoji: '👨‍🦽', category: 'navigation', priority: 8 },
  { id: 'pr-pwd', patterns: ['bolam nogironligi', 'bolam uchun'], keywords: ['bola', 'nogironligi'], intentType: 'navigate', defaultTarget: 'parents-of-pwd', activeRoutes: ['/dashboard/parenting*'], description: 'PWD bolalar ota-onalari', emoji: '👶', category: 'navigation', priority: 8 },
  { id: 'pr-coach', patterns: ['maslahat', 'trener', 'yordam'], keywords: ['maslahat', 'trener'], intentType: 'navigate', defaultTarget: 'coach', activeRoutes: ['/dashboard/parenting*'], description: 'AI maslahatchi', emoji: '🤖', category: 'navigation', priority: 7 },
];

export function ParentingPage() {
  const { t } = useTranslation('parenting');
  const [screen, setScreen] = useState<Screen>('landing');
  useVoiceCommands(PR_COMMANDS, '/dashboard/parenting');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  const screenName: Record<Screen, string> = {
    'landing': t('landing.title'),
    'disabled-parents': t('disabledParents'),
    'parents-of-pwd': t('parentsOfPWD'),
    'coach': t('coach'),
    'community': t('community'),
    'rights': t('rights'),
    'preparing': t('preparing'),
  };

  const renderScreen = () => {
    switch (screen) {
      case 'landing': return <ParentingLanding onGoDisabledParents={go('disabled-parents')} onGoParentsOfPWD={go('parents-of-pwd')} onGoCoach={go('coach')} onGoCommunity={go('community')} onGoRights={go('rights')} onGoPreparing={go('preparing')} />;
      case 'disabled-parents': return <DisabledParentsHub onBack={go('landing')} onGoCoach={go('coach')} />;
      case 'parents-of-pwd': return <ParentsOfPWDHub onBack={go('landing')} onGoCoach={go('coach')} />;
      case 'coach': return <AIParentingCoach onBack={go('landing')} />;
      case 'community': return <ParentCommunity onBack={go('landing')} />;
      case 'rights': return <ParentalRightsHub onBack={go('landing')} />;
      case 'preparing': return <PreparingForParenthood onBack={go('landing')} />;
      default: return null;
    }
  };

  return (
    <>
      {/* Announce screen changes for screen-reader users; each screen also moves focus to its heading. */}
      <div aria-live="polite" className="pr-visually-hidden">{t('common.viewScreen', { name: screenName[screen] })}</div>
      {renderScreen()}
    </>
  );
}
