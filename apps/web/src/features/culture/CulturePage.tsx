/**
 * CulturePage — Router for IMKON Madaniyat va San'at
 */
import { useState, useCallback } from 'react';
import { CultureLanding } from './CultureLanding';
import { AccessibleEvents } from './AccessibleEvents';
import { VirtualMuseums } from './VirtualMuseums';
import { AccessibleFilms } from './AccessibleFilms';
import { ArtGallery } from './ArtGallery';
import { ArtistShowcase } from './ArtistShowcase';
import { CreativeWorkshops } from './CreativeWorkshops';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';

import './culture.css';

type Screen = 'landing' | 'events' | 'museums' | 'films' | 'gallery' | 'artists' | 'workshops';

const CULTURE_COMMANDS: VoiceCommand[] = [
  {
    id: 'culture-events',
    patterns: ['tadbirlar', 'konsertlar', 'afisha'],
    keywords: ['tadbir', 'konsert', 'afisha', 'teatr'],
    intentType: 'navigate',
    defaultTarget: 'events',
    activeRoutes: ['/dashboard/culture*'],
    description: "Madaniy tadbirlar",
    emoji: '🎭',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'culture-museums',
    patterns: ['muzey', 'muzeylar', 'virtual sayohat'],
    keywords: ['muzey', 'virtual', 'sayohat'],
    intentType: 'navigate',
    defaultTarget: 'museums',
    activeRoutes: ['/dashboard/culture*'],
    description: "Virtual muzeylar",
    emoji: '🏛️',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'culture-gallery',
    patterns: ['galeriya', 'san\'at asarlari', 'rasm'],
    keywords: ['galeriya', 'rasm', 'san\'at'],
    intentType: 'navigate',
    defaultTarget: 'gallery',
    activeRoutes: ['/dashboard/culture*'],
    description: "San'at galeriyasi",
    emoji: '🎨',
    category: 'navigation',
    priority: 8,
  },
];

export function CulturePage() {
  const [screen, setScreen] = useState<Screen>('landing');

  useVoiceCommands(CULTURE_COMMANDS, '/dashboard/culture');

  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing':
      return (
        <CultureLanding
          onGoEvents={go('events')}
          onGoMuseums={go('museums')}
          onGoFilms={go('films')}
          onGoGallery={go('gallery')}
          onGoArtists={go('artists')}
          onGoWorkshops={go('workshops')}
        />
      );
    case 'events': return <AccessibleEvents onBack={go('landing')} />;
    case 'museums': return <VirtualMuseums onBack={go('landing')} />;
    case 'films': return <AccessibleFilms onBack={go('landing')} />;
    case 'gallery': return <ArtGallery onBack={go('landing')} />;
    case 'artists': return <ArtistShowcase onBack={go('landing')} />;
    case 'workshops': return <CreativeWorkshops onBack={go('landing')} />;
    default: return null;
  }
}
