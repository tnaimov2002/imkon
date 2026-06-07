import { useState, useCallback, useMemo } from 'react';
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

export function ARNavigationPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [indoorBuildingId, setIndoorBuildingId] = useState<string | null>(null);
  const go = useCallback((s: Screen) => () => setScreen(s), []);
  const goIndoorWithBuilding = useCallback((buildingId: string) => {
    setIndoorBuildingId(buildingId);
    setScreen('indoor');
  }, []);

  /**
   * Voice commands wire their matched intent to setScreen via the `action`
   * callback (consumed by the VoiceCommandBus through useVoiceCommands), so the
   * advertised voice control actually changes screens.
   */
  const commands = useMemo<VoiceCommand[]>(() => [
    { id: 'ar-cam', patterns: ['kamera', 'ar ochish', 'navigatsiya'], keywords: ['kamera', 'ar'], intentType: 'navigate', defaultTarget: 'camera', activeRoutes: ['/dashboard/ar-navigation*'], description: 'AR kamerani ochish', emoji: '📸', category: 'navigation', priority: 9, action: () => setScreen('camera') },
    { id: 'ar-indoor', patterns: ['bino ichida', 'ichki navigatsiya'], keywords: ['bino', 'ichki'], intentType: 'navigate', defaultTarget: 'indoor', activeRoutes: ['/dashboard/ar-navigation*'], description: 'Bino ichidagi navigatsiya', emoji: '🏢', category: 'navigation', priority: 8, action: () => setScreen('indoor') },
    { id: 'ar-audio', patterns: ['ovozli', 'audio navigatsiya'], keywords: ['ovozli', 'audio'], intentType: 'navigate', defaultTarget: 'audio', activeRoutes: ['/dashboard/ar-navigation*'], description: 'Ovozli navigatsiya', emoji: '🔊', category: 'navigation', priority: 8, action: () => setScreen('audio') },
  ], []);
  useVoiceCommands(commands, '/dashboard/ar-navigation');

  switch (screen) {
    case 'landing': return <ARNavigationLanding onGoCamera={go('camera')} onGoIndoor={go('indoor')} onGoRoutes={go('routes')} onGoBuildings={go('buildings')} onGoObstacles={go('obstacles')} onGoAudio={go('audio')} />;
    case 'camera': return <ARCameraView onBack={go('landing')} />;
    case 'indoor': return <IndoorNavigation onBack={go('landing')} onGoAudio={go('audio')} initialBuildingId={indoorBuildingId} />;
    case 'routes': return <AccessibleRoutes onBack={go('landing')} onGoAudio={go('audio')} />;
    case 'buildings': return <BuildingDirectory onBack={go('landing')} onGoIndoor={goIndoorWithBuilding} />;
    case 'obstacles': return <ObstacleReporter onBack={go('landing')} />;
    case 'audio': return <AudioNavigation onBack={go('landing')} />;
    default: return null;
  }
}
