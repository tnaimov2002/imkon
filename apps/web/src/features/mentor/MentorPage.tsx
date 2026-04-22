/**
 * MentorPage — Main router for IMKON Mentor (AI Life Coach)
 *
 * Sub-features:
 *   hub → goals → checkin → journal → insights
 *
 * - AI-powered life coaching
 * - Goal setting & progress tracking
 * - Daily check-ins & mood tracking
 * - Reflection journal
 * - Personalized insights & recommendations
 */
import { useState, useCallback } from 'react';
import { MentorHub } from './MentorHub';
import { GoalTracker } from './GoalTracker';
import { DailyCheckIn } from './DailyCheckIn';
import { MentorJournal } from './MentorJournal';
import { MentorInsights } from './MentorInsights';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';

import './mentor.css';

type Screen = 'hub' | 'goals' | 'checkin' | 'journal' | 'insights';

const MENTOR_COMMANDS: VoiceCommand[] = [
  {
    id: 'mentor-goals',
    patterns: ['maqsadlar', 'rejalar', 'goal'],
    keywords: ['maqsad', 'reja', 'goal'],
    intentType: 'navigate',
    defaultTarget: 'goals',
    activeRoutes: ['/dashboard/mentor*'],
    description: "Maqsadlar va rejalar",
    emoji: '🎯',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'mentor-checkin',
    patterns: ['tekshiruv', 'kayfiyat', 'bugun qanday'],
    keywords: ['tekshiruv', 'kayfiyat', 'bugun'],
    intentType: 'navigate',
    defaultTarget: 'checkin',
    activeRoutes: ['/dashboard/mentor*'],
    description: "Kundalik tekshiruv",
    emoji: '☀️',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'mentor-journal',
    patterns: ['jurnal', 'kundalik', 'yozish'],
    keywords: ['jurnal', 'kundalik', 'yozish'],
    intentType: 'navigate',
    defaultTarget: 'journal',
    activeRoutes: ['/dashboard/mentor*'],
    description: "Kundalik jurnal",
    emoji: '📔',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'mentor-insights',
    patterns: ['tahlil', 'maslahat', 'tavsiya'],
    keywords: ['tahlil', 'maslahat', 'tavsiya'],
    intentType: 'navigate',
    defaultTarget: 'insights',
    activeRoutes: ['/dashboard/mentor*'],
    description: "AI tahlil va tavsiyalar",
    emoji: '✨',
    category: 'navigation',
    priority: 8,
  },
];

export function MentorPage() {
  const [screen, setScreen] = useState<Screen>('hub');

  useVoiceCommands(MENTOR_COMMANDS, '/dashboard/mentor');

  const goToHub = useCallback(() => setScreen('hub'), []);
  const goToGoals = useCallback(() => setScreen('goals'), []);
  const goToCheckIn = useCallback(() => setScreen('checkin'), []);
  const goToJournal = useCallback(() => setScreen('journal'), []);
  const goToInsights = useCallback(() => setScreen('insights'), []);

  switch (screen) {
    case 'hub':
      return (
        <MentorHub
          onGoGoals={goToGoals}
          onGoCheckIn={goToCheckIn}
          onGoJournal={goToJournal}
          onGoInsights={goToInsights}
        />
      );
    case 'goals':
      return <GoalTracker onBack={goToHub} />;
    case 'checkin':
      return <DailyCheckIn onBack={goToHub} />;
    case 'journal':
      return <MentorJournal onBack={goToHub} />;
    case 'insights':
      return <MentorInsights onBack={goToHub} />;
    default:
      return null;
  }
}
