/**
 * MentorPage — Main router for IMKON Mentor (AI Life Coach)
 *
 * Sub-features:
 *   hub → goals → checkin → journal → insights → chat
 *
 * - Real AI coaching via the deployed `ai-chat` edge function (chat)
 * - Goal setting & progress tracking (public.goals)
 * - Daily check-ins & mood tracking (mh_mood_entries)
 * - Reflection journal (mh_journal_entries)
 * - Honest, computed insights from real entries
 */
import { useState, useCallback } from 'react';
import { MentorHub } from './MentorHub';
import { GoalTracker } from './GoalTracker';
import { DailyCheckIn } from './DailyCheckIn';
import { MentorJournal } from './MentorJournal';
import { MentorInsights } from './MentorInsights';
import { MentorChat } from './MentorChat';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';

import './mentor.css';

type Screen = 'hub' | 'goals' | 'checkin' | 'journal' | 'insights' | 'chat';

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
    patterns: ['tahlil', 'tendentsiya', 'natija'],
    keywords: ['tahlil', 'tendentsiya', 'natija'],
    intentType: 'navigate',
    defaultTarget: 'insights',
    activeRoutes: ['/dashboard/mentor*'],
    description: "Tahlil va tendentsiyalar",
    emoji: '📊',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'mentor-chat',
    patterns: ['mentor', 'suhbat', 'maslahat', 'yordam'],
    keywords: ['mentor', 'suhbat', 'maslahat'],
    intentType: 'navigate',
    defaultTarget: 'chat',
    activeRoutes: ['/dashboard/mentor*'],
    description: "Mentor AI bilan suhbat",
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
  const goToChat = useCallback(() => setScreen('chat'), []);

  switch (screen) {
    case 'hub':
      return (
        <MentorHub
          onGoGoals={goToGoals}
          onGoCheckIn={goToCheckIn}
          onGoJournal={goToJournal}
          onGoInsights={goToInsights}
          onGoChat={goToChat}
        />
      );
    case 'goals':
      return <GoalTracker onBack={goToHub} />;
    case 'checkin':
      return <DailyCheckIn onBack={goToHub} />;
    case 'journal':
      return <MentorJournal onBack={goToHub} />;
    case 'insights':
      return <MentorInsights onBack={goToHub} onGoChat={goToChat} />;
    case 'chat':
      return <MentorChat onBack={goToHub} />;
    default:
      return null;
  }
}
