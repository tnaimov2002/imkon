import { useState, useCallback } from 'react';
import { EmploymentWelcomeScreen } from './EmploymentWelcomeScreen';
import { SkillsDiscoveryChat } from './SkillsDiscoveryChat';
import { VacancyCatalog } from './VacancyCatalog';
import { VacancyDetailPage } from './VacancyDetailPage';
import type { Vacancy } from './employmentApi';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import { EMPLOYMENT_COMMANDS } from '@/features/voice-first/moduleCommands';

type Screen =
  | 'welcome'
  | 'discovery_chat'
  | 'catalog'
  | 'vacancy_detail';

export function EmploymentPage() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [hasAssessment, setHasAssessment] = useState(false);
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null);

  // Register voice commands for employment module
  useVoiceCommands(EMPLOYMENT_COMMANDS, '/dashboard/employment');

  // ─── Navigation handlers ────────────────────────

  const goToWelcome = useCallback(() => {
    setScreen('welcome');
    setSelectedVacancy(null);
  }, []);

  const goToChat = useCallback(() => {
    setScreen('discovery_chat');
  }, []);

  const goToCatalog = useCallback(() => {
    setScreen('catalog');
  }, []);

  const goToCatalogSkip = useCallback(() => {
    setScreen('catalog');
  }, []);

  const handleDiscoveryComplete = useCallback((_data: Record<string, unknown>) => {
    setHasAssessment(true);
    setScreen('catalog');
  }, []);

  const handleSelectVacancy = useCallback((vacancy: Vacancy) => {
    setSelectedVacancy(vacancy);
    setScreen('vacancy_detail');
  }, []);

  const goBackFromDetail = useCallback(() => {
    setScreen('catalog');
    setSelectedVacancy(null);
  }, []);

  // ─── Render ─────────────────────────────────────

  switch (screen) {
    case 'welcome':
      return (
        <EmploymentWelcomeScreen
          onStartAI={goToChat}
          onSkipToCatalog={goToCatalogSkip}
        />
      );

    case 'discovery_chat':
      return (
        <SkillsDiscoveryChat
          onComplete={handleDiscoveryComplete}
          onSkipToCatalog={goToCatalogSkip}
          onBack={goToWelcome}
        />
      );

    case 'catalog':
      return (
        <VacancyCatalog
          hasAssessment={hasAssessment}
          onBack={goToWelcome}
          onSelectVacancy={handleSelectVacancy}
          onStartAI={goToChat}
        />
      );

    case 'vacancy_detail':
      return selectedVacancy ? (
        <VacancyDetailPage
          vacancy={selectedVacancy}
          onBack={goBackFromDetail}
        />
      ) : (
        <VacancyCatalog
          hasAssessment={hasAssessment}
          onBack={goToWelcome}
          onSelectVacancy={handleSelectVacancy}
          onStartAI={goToChat}
        />
      );

    default:
      return null;
  }
}
