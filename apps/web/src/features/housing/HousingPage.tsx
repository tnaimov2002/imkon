import { useState, useCallback } from 'react';
import { HousingLanding } from './HousingLanding';
import { PropertyListings } from './PropertyListings';
import { HomeAdaptation } from './HomeAdaptation';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';
import './housing.css';

type Screen = 'landing' | 'listings' | 'adaptation';

const HS_COMMANDS: VoiceCommand[] = [
  { id: 'hs-listings', patterns: ['uylar', 'kvartiralar', 'uy-joy'], keywords: ['uy', 'kvartira', 'ijaraga'], intentType: 'navigate', defaultTarget: 'listings', activeRoutes: ['/dashboard/housing*'], description: 'Uy-joy ro\'yxati', emoji: '🏠', category: 'navigation', priority: 8 },
];

export function HousingPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  useVoiceCommands(HS_COMMANDS, '/dashboard/housing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <HousingLanding onGoListings={go('listings')} onGoAdaptation={go('adaptation')} />;
    case 'listings': return <PropertyListings onBack={go('landing')} />;
    case 'adaptation': return <HomeAdaptation onBack={go('landing')} />;
    default: return null;
  }
}
