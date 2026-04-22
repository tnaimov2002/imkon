/**
 * BolalarPage — Main router for IMKON Bolalar (Children with Disabilities)
 *
 * Sub-features:
 *   hub → tracker → therapy → education → community
 *
 * - Developmental milestone tracker
 * - Therapy & rehabilitation finder
 * - Inclusive education resources
 * - Parent support community
 */
import { useState, useCallback } from 'react';
import { BolalarHub } from './BolalarHub';
import { DevelopmentTracker } from './DevelopmentTracker';
import { TherapyFinder } from './TherapyFinder';
import { InclusiveEducation } from './InclusiveEducation';
import { ParentCommunity } from './ParentCommunity';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';

import './bolalar.css';

type Screen = 'hub' | 'tracker' | 'therapy' | 'education' | 'community';

const BOLALAR_COMMANDS: VoiceCommand[] = [
  {
    id: 'bolalar-tracker',
    patterns: ['rivojlanish', "bo'shliqlar", 'milestone'],
    keywords: ['rivojlanish', 'bosqich', 'milestone'],
    intentType: 'navigate',
    defaultTarget: 'tracker',
    activeRoutes: ['/dashboard/bolalar*'],
    description: "Rivojlanish kuzatuvchisi",
    emoji: '📊',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'bolalar-therapy',
    patterns: ['terapiya', 'reabilitatsiya', 'mutaxassis topish'],
    keywords: ['terapiya', 'reabilitatsiya', 'mutaxassis'],
    intentType: 'navigate',
    defaultTarget: 'therapy',
    activeRoutes: ['/dashboard/bolalar*'],
    description: "Terapiya va mutaxassislar",
    emoji: '🏥',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'bolalar-education',
    patterns: ['inklyuziv talim', 'maxsus maktab', 'bolalar talimi'],
    keywords: ['inklyuziv', 'maktab', "ta'lim"],
    intentType: 'navigate',
    defaultTarget: 'education',
    activeRoutes: ['/dashboard/bolalar*'],
    description: "Inklyuziv ta'lim resurslari",
    emoji: '🎓',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'bolalar-community',
    patterns: ['ota-onalar', 'hamjamiyat', 'guruh'],
    keywords: ['ota-ona', 'hamjamiyat', 'guruh'],
    intentType: 'navigate',
    defaultTarget: 'community',
    activeRoutes: ['/dashboard/bolalar*'],
    description: "Ota-onalar hamjamiyati",
    emoji: '🤝',
    category: 'navigation',
    priority: 8,
  },
];

export function BolalarPage() {
  const [screen, setScreen] = useState<Screen>('hub');

  useVoiceCommands(BOLALAR_COMMANDS, '/dashboard/bolalar');

  const goToHub = useCallback(() => setScreen('hub'), []);
  const goToTracker = useCallback(() => setScreen('tracker'), []);
  const goToTherapy = useCallback(() => setScreen('therapy'), []);
  const goToEducation = useCallback(() => setScreen('education'), []);
  const goToCommunity = useCallback(() => setScreen('community'), []);

  switch (screen) {
    case 'hub':
      return (
        <BolalarHub
          onGoTracker={goToTracker}
          onGoTherapy={goToTherapy}
          onGoEducation={goToEducation}
          onGoCommunity={goToCommunity}
        />
      );
    case 'tracker':
      return <DevelopmentTracker onBack={goToHub} />;
    case 'therapy':
      return <TherapyFinder onBack={goToHub} />;
    case 'education':
      return <InclusiveEducation onBack={goToHub} />;
    case 'community':
      return <ParentCommunity onBack={goToHub} />;
    default:
      return null;
  }
}
