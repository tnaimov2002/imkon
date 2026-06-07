/**
 * SportsPage — Main router for IMKON Sport va Fitness
 * Sub-features: landing → discover → trainers → programs → routine → teams → paralympic → nutrition
 */
import { useState, useCallback } from 'react';
import { SportsLanding } from './SportsLanding';
import { ActivityDiscovery } from './ActivityDiscovery';
import { TrainerDirectory } from './TrainerDirectory';
import { StructuredPrograms } from './StructuredPrograms';
import { MyRoutineDashboard } from './MyRoutineDashboard';
import { TeamSportsHub } from './TeamSportsHub';
import { ParalympicPathway } from './ParalympicPathway';
import { NutritionGuidance } from './NutritionGuidance';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';

import './sports.css';

type Screen = 'landing' | 'discover' | 'trainers' | 'programs' | 'routine' | 'teams' | 'paralympic' | 'nutrition';

const SPORTS_COMMANDS: VoiceCommand[] = [
  {
    id: 'sports-discover',
    patterns: ['mashqlar', 'sport turlari', 'faoliyatlar'],
    keywords: ['mashq', 'sport', 'faoliyat', 'topish'],
    intentType: 'navigate',
    defaultTarget: 'discover',
    activeRoutes: ['/dashboard/sports*'],
    description: "Sport turlarini ko'rish",
    emoji: '🏀',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'sports-trainers',
    patterns: ['murabbiy', 'trener', 'ustoz'],
    keywords: ['murabbiy', 'trener', 'ustoz'],
    intentType: 'navigate',
    defaultTarget: 'trainers',
    activeRoutes: ['/dashboard/sports*'],
    description: "Murabbiylar ro'yxati",
    emoji: '🏋️',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'sports-routine',
    patterns: ['mashq dasturim', 'kundalik mashq', 'mening mashqlarim'],
    keywords: ['dasturim', 'kundalik', 'mashqlarim'],
    intentType: 'navigate',
    defaultTarget: 'routine',
    activeRoutes: ['/dashboard/sports*'],
    description: "Shaxsiy mashq dasturi",
    emoji: '📊',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'sports-paralympic',
    patterns: ['paralimpik', 'musobaqa', 'sport yoli'],
    keywords: ['paralimpik', 'musobaqa', 'chempionat'],
    intentType: 'navigate',
    defaultTarget: 'paralympic',
    activeRoutes: ['/dashboard/sports*'],
    description: "Paralimpik yo'li",
    emoji: '🏅',
    category: 'navigation',
    priority: 8,
  },
];

export function SportsPage() {
  const [screen, setScreen] = useState<Screen>('landing');

  useVoiceCommands(SPORTS_COMMANDS, '/dashboard/sports');

  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing':
      return (
        <SportsLanding
          onGoDiscover={go('discover')}
          onGoTrainers={go('trainers')}
          onGoPrograms={go('programs')}
          onGoRoutine={go('routine')}
          onGoTeams={go('teams')}
          onGoParalympic={go('paralympic')}
          onGoNutrition={go('nutrition')}
        />
      );
    case 'discover':
      return <ActivityDiscovery onBack={go('landing')} />;
    case 'trainers':
      return <TrainerDirectory onBack={go('landing')} />;
    case 'programs':
      return <StructuredPrograms onBack={go('landing')} />;
    case 'routine':
      return <MyRoutineDashboard onBack={go('landing')} />;
    case 'teams':
      return <TeamSportsHub onBack={go('landing')} />;
    case 'paralympic':
      return <ParalympicPathway onBack={go('landing')} />;
    case 'nutrition':
      return <NutritionGuidance onBack={go('landing')} />;
    default:
      return null;
  }
}
