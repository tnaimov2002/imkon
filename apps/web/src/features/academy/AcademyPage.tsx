import { useState, useCallback } from 'react';
import { AcademyLanding } from './AcademyLanding';
import { AcademyCatalog } from './AcademyCatalog';
import { CourseDetail } from './CourseDetail';
import { LearningInterface } from './LearningInterface';
import { MyCourses } from './MyCourses';
import { LearningPaths } from './LearningPaths';
import { InstructorDirectory } from './InstructorDirectory';
import { EarnedCertificates } from './EarnedCertificates';
import { LiveEvents } from './LiveEvents';
import './academy.css';

type Screen = 'landing' | 'catalog' | 'detail' | 'learn' | 'my-courses' | 'paths' | 'instructors' | 'certificates' | 'live';

export function AcademyPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  const openCourse = useCallback((slug: string) => {
    setSelectedCourse(slug);
    setScreen('detail');
  }, []);

  const startLearning = useCallback(() => setScreen('learn'), []);

  switch (screen) {
    case 'landing': return <AcademyLanding onGoCatalog={go('catalog')} onGoMyCourses={go('my-courses')} onGoPaths={go('paths')} onGoInstructors={go('instructors')} onGoCerts={go('certificates')} onGoLive={go('live')} onOpenCourse={openCourse} />;
    case 'catalog': return <AcademyCatalog onBack={go('landing')} onOpenCourse={openCourse} />;
    case 'detail': return <CourseDetail courseSlug={selectedCourse} onBack={go('catalog')} onStartLearning={startLearning} />;
    case 'learn': return <LearningInterface onBack={go('detail')} />;
    case 'my-courses': return <MyCourses onBack={go('landing')} onOpenCourse={openCourse} />;
    case 'paths': return <LearningPaths onBack={go('landing')} />;
    case 'instructors': return <InstructorDirectory onBack={go('landing')} />;
    case 'certificates': return <EarnedCertificates onBack={go('landing')} />;
    case 'live': return <LiveEvents onBack={go('landing')} />;
    default: return null;
  }
}
