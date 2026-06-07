import { useState, useCallback } from 'react';
import { PredictiveHealthLanding } from './PredictiveHealthLanding';
import { HealthDashboard } from './HealthDashboard';
import { SymptomChecker } from './SymptomChecker';
import { MedicationManager } from './MedicationManager';
import { WearableSync } from './WearableSync';
import { HealthRiskScore } from './HealthRiskScore';
import { AppointmentScheduler } from './AppointmentScheduler';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';
import './predictive-health.css';

type Screen = 'landing' | 'dashboard' | 'symptoms' | 'medications' | 'wearables' | 'risk' | 'appointments';

const PH_COMMANDS: VoiceCommand[] = [
  { id: 'ph-dash', patterns: ['salomatlik', 'dashboard', 'holat'], keywords: ['salomatlik', 'holat'], intentType: 'navigate', defaultTarget: 'dashboard', activeRoutes: ['/dashboard/predictive-health*'], description: 'Salomatlik paneli', emoji: '📊', category: 'navigation', priority: 9 },
  { id: 'ph-symptoms', patterns: ['belgilar', 'tekshirish', 'simptom'], keywords: ['simptom', 'belgilar'], intentType: 'navigate', defaultTarget: 'symptoms', activeRoutes: ['/dashboard/predictive-health*'], description: 'Simptom tekshiruvi', emoji: '🩺', category: 'navigation', priority: 8 },
  { id: 'ph-meds', patterns: ['dori', 'dorI', 'tabletka'], keywords: ['dori', 'tabletka'], intentType: 'navigate', defaultTarget: 'medications', activeRoutes: ['/dashboard/predictive-health*'], description: 'Dorilar', emoji: '💊', category: 'navigation', priority: 7 },
];

export function PredictiveHealthPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  useVoiceCommands(PH_COMMANDS, '/dashboard/predictive-health');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <PredictiveHealthLanding onGoDashboard={go('dashboard')} onGoSymptoms={go('symptoms')} onGoMedications={go('medications')} onGoWearables={go('wearables')} onGoRisk={go('risk')} onGoAppointments={go('appointments')} />;
    case 'dashboard': return <HealthDashboard onBack={go('landing')} />;
    case 'symptoms': return <SymptomChecker onBack={go('landing')} />;
    case 'medications': return <MedicationManager onBack={go('landing')} />;
    case 'wearables': return <WearableSync onBack={go('landing')} />;
    case 'risk': return <HealthRiskScore onBack={go('landing')} />;
    case 'appointments': return <AppointmentScheduler onBack={go('landing')} />;
    default: return null;
  }
}
