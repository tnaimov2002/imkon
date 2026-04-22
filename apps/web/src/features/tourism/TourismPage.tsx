/**
 * TourismPage — Router for IMKON Sayohat
 */
import { useState, useCallback } from 'react';
import { TourismLanding } from './TourismLanding';
import { AccessibleDestinations } from './AccessibleDestinations';
import { AccessibleHotels } from './AccessibleHotels';
import { AccessibleTransport } from './AccessibleTransport';
import { TravelGuides } from './TravelGuides';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';
import './tourism.css';

type Screen = 'landing' | 'destinations' | 'hotels' | 'transport' | 'guides';

const TR_COMMANDS: VoiceCommand[] = [
  { id: 'tr-dest', patterns: ['joylar', 'sayohat joylari', 'manzillar'], keywords: ['joy', 'manzil', 'sayohat'], intentType: 'navigate', defaultTarget: 'destinations', activeRoutes: ['/dashboard/tourism*'], description: 'Sayohat manzillari', emoji: '🗺️', category: 'navigation', priority: 8 },
  { id: 'tr-hotels', patterns: ['mehmonxonalar', 'turar joy'], keywords: ['mehmonxona', 'turar', 'hotel'], intentType: 'navigate', defaultTarget: 'hotels', activeRoutes: ['/dashboard/tourism*'], description: 'Mehmonxonalar', emoji: '🏨', category: 'navigation', priority: 8 },
];

export function TourismPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  useVoiceCommands(TR_COMMANDS, '/dashboard/tourism');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <TourismLanding onGoDestinations={go('destinations')} onGoHotels={go('hotels')} onGoTransport={go('transport')} onGoGuides={go('guides')} />;
    case 'destinations': return <AccessibleDestinations onBack={go('landing')} />;
    case 'hotels': return <AccessibleHotels onBack={go('landing')} />;
    case 'transport': return <AccessibleTransport onBack={go('landing')} />;
    case 'guides': return <TravelGuides onBack={go('landing')} />;
    default: return null;
  }
}
