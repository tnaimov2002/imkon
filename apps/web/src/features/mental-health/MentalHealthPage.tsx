import { useState, useCallback } from 'react';
import { MentalHealthLanding } from './MentalHealthLanding';
import { MentalHealthAssessment } from './MentalHealthAssessment';
import { PsychoeducationHub } from './PsychoeducationHub';
import { SelfHelpTools } from './SelfHelpTools';
import { TherapistFinder } from './TherapistFinder';
import { SupportGroupsHub } from './SupportGroupsHub';
import { CrisisResources } from './CrisisResources';
import { FamilyMentalHealth } from './FamilyMentalHealth';
import { MentalHealthJourney } from './MentalHealthJourney';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';
import './mental-health.css';

type Screen = 'landing' | 'assess' | 'learn' | 'tools' | 'therapy' | 'groups' | 'crisis' | 'family' | 'journey';

const MH_COMMANDS: VoiceCommand[] = [
  { id: 'mh-crisis', patterns: ['yordam kerak', 'yomon', 'intihor'], keywords: ['yordam', 'yomon', 'intihor'], intentType: 'navigate', defaultTarget: 'crisis', activeRoutes: ['/dashboard/mental-health*'], description: 'Shoshilinch yordam', emoji: '🆘', category: 'navigation', priority: 10 },
  { id: 'mh-assess', patterns: ['baholash', 'test', 'tekshirish'], keywords: ['baholash', 'test'], intentType: 'navigate', defaultTarget: 'assess', activeRoutes: ['/dashboard/mental-health*'], description: 'O\'z-o\'zini baholash', emoji: '📋', category: 'navigation', priority: 8 },
  { id: 'mh-tools', patterns: ['meditatsiya', 'nafas', 'vositalar'], keywords: ['meditatsiya', 'vositalar'], intentType: 'navigate', defaultTarget: 'tools', activeRoutes: ['/dashboard/mental-health*'], description: 'O\'z-o\'ziga yordam', emoji: '🧘', category: 'navigation', priority: 7 },
];

export function MentalHealthPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  useVoiceCommands(MH_COMMANDS, '/dashboard/mental-health');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <MentalHealthLanding onGoAssess={go('assess')} onGoLearn={go('learn')} onGoTools={go('tools')} onGoTherapy={go('therapy')} onGoGroups={go('groups')} onGoCrisis={go('crisis')} onGoFamily={go('family')} onGoJourney={go('journey')} />;
    case 'assess': return <MentalHealthAssessment onBack={go('landing')} onGoCrisis={go('crisis')} />;
    case 'learn': return <PsychoeducationHub onBack={go('landing')} />;
    case 'tools': return <SelfHelpTools onBack={go('landing')} />;
    case 'therapy': return <TherapistFinder onBack={go('landing')} />;
    case 'groups': return <SupportGroupsHub onBack={go('landing')} />;
    case 'crisis': return <CrisisResources onBack={go('landing')} />;
    case 'family': return <FamilyMentalHealth onBack={go('landing')} />;
    case 'journey': return <MentalHealthJourney onBack={go('landing')} />;
    default: return null;
  }
}
