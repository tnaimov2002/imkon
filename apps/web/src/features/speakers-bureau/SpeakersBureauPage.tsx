import { useState, useCallback } from 'react';
import { SpeakersLanding } from './SpeakersLanding';
import { SpeakersDirectory } from './SpeakersDirectory';
import { SpeakerProfile } from './SpeakerProfile';
import { SpeakerApply } from './SpeakerApply';
import { SpeakerBooking } from './SpeakerBooking';
import './speakers.css';

type Screen = 'landing' | 'directory' | 'profile' | 'apply' | 'booking';

export function SpeakersBureauPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <SpeakersLanding onGoDirectory={go('directory')} onGoApply={go('apply')} onGoBooking={go('booking')} onOpenSpeaker={go('profile')} />;
    case 'directory': return <SpeakersDirectory onBack={go('landing')} onOpenSpeaker={go('profile')} />;
    case 'profile': return <SpeakerProfile onBack={go('directory')} onBook={go('booking')} />;
    case 'apply': return <SpeakerApply onBack={go('landing')} />;
    case 'booking': return <SpeakerBooking onBack={go('landing')} />;
    default: return null;
  }
}
