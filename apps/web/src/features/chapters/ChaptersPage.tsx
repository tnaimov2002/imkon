import { useState, useCallback } from 'react';
import { ChaptersLanding } from './ChaptersLanding';
import { ChapterDetail } from './ChapterDetail';
import { ChapterJoin } from './ChapterJoin';
import type { Chapter } from './chaptersApi';
import './chapters.css';

type Screen = 'landing' | 'detail' | 'join';

export function ChaptersPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  // Thread the selected chapter identity through the state machine so detail and
  // join operate on the chapter the user actually picked (not a hardcoded one).
  const [selected, setSelected] = useState<Chapter | null>(null);

  const openChapter = useCallback((chapter: Chapter) => {
    setSelected(chapter);
    setScreen('detail');
  }, []);

  const openJoin = useCallback((chapter: Chapter) => {
    setSelected(chapter);
    setScreen('join');
  }, []);

  const goLanding = useCallback(() => setScreen('landing'), []);
  const backToDetail = useCallback(() => setScreen(selected ? 'detail' : 'landing'), [selected]);

  if (screen === 'detail' && selected) {
    return <ChapterDetail chapter={selected} onBack={goLanding} onJoin={() => openJoin(selected)} />;
  }
  if (screen === 'join' && selected) {
    return <ChapterJoin chapter={selected} onBack={backToDetail} />;
  }
  return <ChaptersLanding onOpenChapter={openChapter} onJoin={openJoin} />;
}
