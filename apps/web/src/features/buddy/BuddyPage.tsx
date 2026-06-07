import { useState, useCallback } from 'react';
import { BuddyLanding } from './BuddyLanding';
import { BuddyFind } from './BuddyFind';
import { MyBuddy } from './MyBuddy';
import { BecomeBuddy } from './BecomeBuddy';
import { BuddyCheckIns } from './BuddyCheckIns';
import { BuddyCircles } from './BuddyCircles';
import './buddy.css';

type Screen = 'landing' | 'find' | 'my-buddy' | 'become' | 'check-ins' | 'circles';

export function BuddyPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <BuddyLanding onGoFind={go('find')} onGoMyBuddy={go('my-buddy')} onGoBecome={go('become')} onGoCheckIns={go('check-ins')} onGoCircles={go('circles')} />;
    case 'find': return <BuddyFind onBack={go('landing')} />;
    case 'my-buddy': return <MyBuddy onBack={go('landing')} onGoFind={go('find')} />;
    case 'become': return <BecomeBuddy onBack={go('landing')} />;
    case 'check-ins': return <BuddyCheckIns onBack={go('landing')} onGoFind={go('find')} />;
    case 'circles': return <BuddyCircles onBack={go('landing')} />;
    default: return null;
  }
}
