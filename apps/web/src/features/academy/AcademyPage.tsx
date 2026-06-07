import { AcademyLanding } from './AcademyLanding';
import { AcademyCatalog } from './AcademyCatalog';
import { CourseDetail } from './CourseDetail';
import { LearningInterface } from './LearningInterface';
import { MyCourses } from './MyCourses';
import { LearningPaths } from './LearningPaths';
import { InstructorDirectory } from './InstructorDirectory';
import { EarnedCertificates } from './EarnedCertificates';
import { LiveEvents } from './LiveEvents';
import { useScreen } from './useScreen';
import './academy.css';

export function AcademyPage() {
  const { screen, slug, category, go, openCourse, startLearning, openCatalogCategory, back } =
    useScreen();

  switch (screen) {
    case 'catalog':
      return (
        <AcademyCatalog
          onBack={go('landing')}
          onOpenCourse={openCourse}
          initialCategory={category}
        />
      );
    case 'detail':
      return (
        <CourseDetail
          courseSlug={slug}
          onBack={back('catalog')}
          onStartLearning={startLearning}
        />
      );
    case 'learn':
      return (
        <LearningInterface
          courseSlug={slug}
          onBack={back('detail')}
          onBrowse={go('catalog')}
          onOpenCourse={openCourse}
        />
      );
    case 'my-courses':
      return <MyCourses onBack={go('landing')} onOpenCourse={openCourse} />;
    case 'paths':
      return <LearningPaths onBack={go('landing')} onOpenCourse={openCourse} onGoCatalog={go('catalog')} onStartLearning={startLearning} />;
    case 'instructors':
      return <InstructorDirectory onBack={go('landing')} onOpenCourse={openCourse} />;
    case 'certificates':
      return <EarnedCertificates onBack={go('landing')} onOpenCourse={openCourse} />;
    case 'live':
      return <LiveEvents onBack={go('landing')} />;
    case 'landing':
    default:
      return (
        <AcademyLanding
          onGoCatalog={go('catalog')}
          onGoMyCourses={go('my-courses')}
          onGoPaths={go('paths')}
          onGoInstructors={go('instructors')}
          onGoCerts={go('certificates')}
          onGoLive={go('live')}
          onOpenCourse={openCourse}
          onOpenCategory={openCatalogCategory}
        />
      );
  }
}
