import { useState, useCallback } from 'react';
import { ARNavigationLanding } from './ARNavigationLanding';
import { ARCameraView } from './ARCameraView';
import { IndoorNavigation } from './IndoorNavigation';
import { AccessibleRoutes } from './AccessibleRoutes';
import { BuildingDirectory } from './BuildingDirectory';
import { ObstacleReporter } from './ObstacleReporter';
import { AudioNavigation } from './AudioNavigation';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';
import './ar-navigation.css';

type Screen = 'landing' | 'camera' | 'indoor' | 'routes' | 'buildings' | 'obstacles' | 'audio';

const AR_COMMANDS: VoiceCommand[] = [
  { id: 'ar-cam', patterns: ['kamera', 'ar ochish', 'navigatsiya'], keywords: ['kamera', 'ar'], intentType: 'navigate', defaultTarget: 'camera', activeRoutes: ['/dashboard/ar-navigation*'], description: 'AR kamerani ochish', emoji: '📸', category: 'navigation', priority: 9 },
  { id: 'ar-indoor', patterns: ['bino ichida', 'ichki navigatsiya'], keywords: ['bino', 'ichki'], intentType: 'navigate', defaultTarget: 'indoor', activeRoutes: ['/dashboard/ar-navigation*'], description: 'Bino ichidagi navigatsiya', emoji: '🏢', category: 'navigation', priority: 8 },
  { id: 'ar-audio', patterns: ['ovozli', 'audio navigatsiya'], keywords: ['ovozli', 'audio'], intentType: 'navigate', defaultTarget: 'audio', activeRoutes: ['/dashboard/ar-navigation*'], description: 'Ovozli navigatsiya', emoji: '🔊', category: 'navigation', priority: 8 },
];

export function ARNavigationPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  useVoiceCommands(AR_COMMANDS, '/dashboard/ar-navigation');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <ARNavigationLanding onGoCamera={go('camera')} onGoIndoor={go('indoor')} onGoRoutes={go('routes')} onGoBuildings={go('buildings')} onGoObstacles={go('obstacles')} onGoAudio={go('audio')} />;
    case 'camera': return <ARCameraView onBack={go('landing')} />;
    case 'indoor': return <IndoorNavigation onBack={go('landing')} />;
    case 'routes': return <AccessibleRoutes onBack={go('landing')} />;
    case 'buildings': return <BuildingDirectory onBack={go('landing')} onGoIndoor={go('indoor')} />;
    case 'obstacles': return <ObstacleReporter onBack={go('landing')} />;
    case 'audio': return <AudioNavigation onBack={go('landing')} />;
    default: return null;
  }
}
