import { PredictiveHealthLanding } from './PredictiveHealthLanding';
import { HealthDashboard } from './HealthDashboard';
import { SymptomChecker } from './SymptomChecker';
import { MedicationManager } from './MedicationManager';
import { WearableSync } from './WearableSync';
import { HealthRiskScore } from './HealthRiskScore';
import { AppointmentScheduler } from './AppointmentScheduler';
import { useScreen } from './useScreen';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';
import './predictive-health.css';

const PH_COMMANDS: VoiceCommand[] = [
  { id: 'ph-dash', patterns: ['salomatlik', 'dashboard', 'holat'], keywords: ['salomatlik', 'holat'], intentType: 'navigate', defaultTarget: 'dashboard', activeRoutes: ['/dashboard/predictive-health*'], description: 'Salomatlik paneli', emoji: '📊', category: 'navigation', priority: 9 },
  { id: 'ph-symptoms', patterns: ['belgilar', 'tekshirish', 'simptom'], keywords: ['simptom', 'belgilar'], intentType: 'navigate', defaultTarget: 'symptoms', activeRoutes: ['/dashboard/predictive-health*'], description: 'Simptom tekshiruvi', emoji: '🩺', category: 'navigation', priority: 8 },
  { id: 'ph-meds', patterns: ['dori', 'dorI', 'tabletka'], keywords: ['dori', 'tabletka'], intentType: 'navigate', defaultTarget: 'medications', activeRoutes: ['/dashboard/predictive-health*'], description: 'Dorilar', emoji: '💊', category: 'navigation', priority: 7 },
];

export function PredictiveHealthPage() {
  const { screen, goTo } = useScreen();
  useVoiceCommands(PH_COMMANDS, '/dashboard/predictive-health');

  switch (screen) {
    case 'landing': return <PredictiveHealthLanding onGoDashboard={goTo('dashboard')} onGoSymptoms={goTo('symptoms')} onGoMedications={goTo('medications')} onGoWearables={goTo('wearables')} onGoRisk={goTo('risk')} onGoAppointments={goTo('appointments')} />;
    case 'dashboard': return <HealthDashboard onBack={goTo('landing')} />;
    case 'symptoms': return <SymptomChecker onBack={goTo('landing')} />;
    case 'medications': return <MedicationManager onBack={goTo('landing')} />;
    case 'wearables': return <WearableSync onBack={goTo('landing')} />;
    case 'risk': return <HealthRiskScore onBack={goTo('landing')} />;
    case 'appointments': return <AppointmentScheduler onBack={goTo('landing')} />;
    default: return null;
  }
}
