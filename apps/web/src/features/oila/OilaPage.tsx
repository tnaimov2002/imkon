/**
 * OilaPage — Main router for IMKON Oila (Family Hub)
 *
 * States:
 *   hub → members → calendar → resources → chat → roles
 *
 * Features:
 * - Family member management (add/remove/roles)
 * - Shared calendar for appointments & events
 * - Resource sharing (documents, benefits info)
 * - Family communication hub
 * - Caregiver/guardian role support
 */
import { useState, useCallback } from 'react';
import { OilaHub } from './OilaHub';
import { FamilyMembers } from './FamilyMembers';
import { FamilyCalendar } from './FamilyCalendar';
import { FamilyResources } from './FamilyResources';
import { FamilyChat } from './FamilyChat';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';

import './oila.css';

type Screen =
  | 'hub'
  | 'members'
  | 'calendar'
  | 'resources'
  | 'chat';

const OILA_COMMANDS: VoiceCommand[] = [
  {
    id: 'oila-members',
    patterns: ["oila a'zolari", "oilam", "a'zolar"],
    keywords: ['oila', "a'zo"],
    intentType: 'navigate',
    defaultTarget: 'members',
    activeRoutes: ['/dashboard/oila*'],
    description: "Oila a'zolarini ko'rish",
    emoji: '👪',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'oila-calendar',
    patterns: ['oila taqvimi', 'taqvim', 'uchrashuvlar'],
    keywords: ['taqvim', 'uchrashuv', 'sana'],
    intentType: 'navigate',
    defaultTarget: 'calendar',
    activeRoutes: ['/dashboard/oila*'],
    description: 'Oila taqvimini ochish',
    emoji: '📅',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'oila-resources',
    patterns: ['oila resurslari', 'hujjatlar', 'imtiyozlar'],
    keywords: ['resurs', 'hujjat', 'imtiyoz'],
    intentType: 'navigate',
    defaultTarget: 'resources',
    activeRoutes: ['/dashboard/oila*'],
    description: 'Oila resurslarini ochish',
    emoji: '📂',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'oila-chat',
    patterns: ['oila chati', 'xabar yozish', 'guruh chat'],
    keywords: ['chat', 'xabar', 'guruh'],
    intentType: 'navigate',
    defaultTarget: 'chat',
    activeRoutes: ['/dashboard/oila*'],
    description: 'Oila chatiga o\'tish',
    emoji: '💬',
    category: 'navigation',
    priority: 8,
  },
];

export function OilaPage() {
  const [screen, setScreen] = useState<Screen>('hub');

  useVoiceCommands(OILA_COMMANDS, '/dashboard/oila');

  const goToHub = useCallback(() => setScreen('hub'), []);
  const goToMembers = useCallback(() => setScreen('members'), []);
  const goToCalendar = useCallback(() => setScreen('calendar'), []);
  const goToResources = useCallback(() => setScreen('resources'), []);
  const goToChat = useCallback(() => setScreen('chat'), []);

  switch (screen) {
    case 'hub':
      return (
        <OilaHub
          onGoMembers={goToMembers}
          onGoCalendar={goToCalendar}
          onGoResources={goToResources}
          onGoChat={goToChat}
        />
      );
    case 'members':
      return <FamilyMembers onBack={goToHub} />;
    case 'calendar':
      return <FamilyCalendar onBack={goToHub} />;
    case 'resources':
      return <FamilyResources onBack={goToHub} />;
    case 'chat':
      return <FamilyChat onBack={goToHub} />;
    default:
      return (
        <OilaHub
          onGoMembers={goToMembers}
          onGoCalendar={goToCalendar}
          onGoResources={goToResources}
          onGoChat={goToChat}
        />
      );
  }
}
