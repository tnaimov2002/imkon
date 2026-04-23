import { useState, useCallback } from 'react';
import { ChaptersLanding } from './ChaptersLanding';
import { ChapterDetail } from './ChapterDetail';
import { ChapterJoin } from './ChapterJoin';
import './chapters.css';

type Screen = 'landing' | 'detail' | 'join';

export function ChaptersPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <ChaptersLanding onOpenChapter={go('detail')} onJoin={go('join')} />;
    case 'detail': return <ChapterDetail onBack={go('landing')} onJoin={go('join')} />;
    case 'join': return <ChapterJoin onBack={go('landing')} />;
    default: return null;
  }
}
