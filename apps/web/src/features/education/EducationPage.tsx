/**
 * EducationPage — Main education module router.
 * Manages navigation between all education screens.
 * Supports both AI assessment path AND skip-to-browse path as equal-class flows.
 */
import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './education.css';
import { EducationWelcomeScreen } from './EducationWelcomeScreen';
import { InterestDiscoveryChat } from './InterestDiscoveryChat';
import { InterestAnalysisQuiz } from './InterestAnalysisQuiz';
import { AssessmentResults } from './AssessmentResults';
import { InstitutionCatalog } from './InstitutionCatalog';
import { InstitutionDetailPage } from './InstitutionDetailPage';
import { CourseCatalog } from './CourseCatalog';
import type { AssessmentResults as AssessmentResultsType } from './educationApi';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import { EDUCATION_COMMANDS } from '@/features/voice-first/moduleCommands';

type Screen =
  | 'welcome'
  | 'discovery'
  | 'quiz'
  | 'results'
  | 'institutions'
  | 'institution-detail'
  | 'courses';

interface ScreenState {
  screen: Screen;
  discoveryData?: Record<string, unknown>;
  assessmentId?: string;
  assessmentResults?: AssessmentResultsType;
  institutionSlug?: string;
  hasAssessment?: boolean;
}

export function EducationPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<ScreenState>({ screen: 'welcome' });

  // Register voice commands for education module
  useVoiceCommands(EDUCATION_COMMANDS, '/dashboard/education');

  // ── Navigation handlers ──────────────────────────

  const goToWelcome = useCallback(() => {
    setState({ screen: 'welcome' });
  }, []);

  const goToDiscovery = useCallback(() => {
    setState({ screen: 'discovery' });
  }, []);

  const goToQuiz = useCallback((discoveryData: Record<string, unknown>, assessmentId: string) => {
    setState({ screen: 'quiz', discoveryData, assessmentId });
  }, []);

  const goToResults = useCallback((data?: Record<string, unknown>) => {
    if (data && 'career_paths' in data) {
      setState(prev => ({
        ...prev,
        screen: 'results' as const,
        assessmentResults: data as unknown as AssessmentResultsType,
        hasAssessment: true,
      }));
    } else {
      setState(prev => ({
        ...prev,
        screen: 'results' as const,
      }));
    }
  }, []);

  const goToInstitutions = useCallback(() => {
    setState(prev => ({ ...prev, screen: 'institutions' }));
  }, []);

  /** Skip directly to institution catalog (no assessment) */
  const goToInstitutionsSkip = useCallback(() => {
    setState({ screen: 'institutions', hasAssessment: false });
  }, []);

  const goToInstitutionDetail = useCallback((slug: string) => {
    setState(prev => ({ ...prev, screen: 'institution-detail', institutionSlug: slug }));
  }, []);

  const goToCourses = useCallback(() => {
    setState(prev => ({ ...prev, screen: 'courses' }));
  }, []);

  const goToCourseDetail = useCallback((slug: string) => {
    navigate(`/dashboard/education/${slug}`);
  }, [navigate]);

  // ── Render ──────────────────────────────────────

  switch (state.screen) {
    case 'welcome':
      return (
        <EducationWelcomeScreen
          onStartDiscovery={goToDiscovery}
          onSkipToInstitutions={goToInstitutionsSkip}
          onBrowseCourses={goToCourses}
          onViewInstitution={goToInstitutionDetail}
          onViewCourse={goToCourseDetail}
          onViewResults={goToResults}
        />
      );

    case 'discovery':
      return (
        <InterestDiscoveryChat
          onComplete={goToQuiz}
          onBack={goToWelcome}
          onSkipToCatalog={goToInstitutionsSkip}
        />
      );

    case 'quiz':
      return (
        <InterestAnalysisQuiz
          assessmentId={state.assessmentId ?? ''}
          discoveryData={state.discoveryData ?? {}}
          onComplete={goToResults}
          onBack={goToDiscovery}
          onSkipToCatalog={goToInstitutionsSkip}
        />
      );

    case 'results':
      return (
        <AssessmentResults
          results={state.assessmentResults ?? {
            summary: '',
            career_paths: [],
          }}
          onRetake={goToDiscovery}
          onStartLearning={goToCourses}
          onBrowseInstitutions={goToInstitutions}
          onViewInstitution={goToInstitutionDetail}
        />
      );

    case 'institutions':
      return (
        <InstitutionCatalog
          onViewInstitution={goToInstitutionDetail}
          onBack={goToWelcome}
          hasAssessment={state.hasAssessment ?? false}
          onStartAssessment={goToDiscovery}
        />
      );

    case 'institution-detail':
      return (
        <InstitutionDetailPage
          slug={state.institutionSlug ?? ''}
          onBack={goToInstitutions}
          onViewCourse={goToCourseDetail}
        />
      );

    case 'courses':
      return (
        <CourseCatalog onBack={goToWelcome} />
      );

    default:
      return <EducationWelcomeScreen
        onStartDiscovery={goToDiscovery}
        onSkipToInstitutions={goToInstitutionsSkip}
        onBrowseCourses={goToCourses}
        onViewInstitution={goToInstitutionDetail}
        onViewCourse={goToCourseDetail}
        onViewResults={goToResults}
      />;
  }
}
