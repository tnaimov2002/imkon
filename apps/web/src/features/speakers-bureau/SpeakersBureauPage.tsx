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
  // Thread the selected speaker id so every card opens the RIGHT speaker
  // (previously every card opened a single hardcoded profile).
  const [selectedSpeakerId, setSelectedSpeakerId] = useState<string | null>(null);

  const openSpeaker = useCallback((id: string) => {
    setSelectedSpeakerId(id);
    setScreen('profile');
  }, []);

  const openBooking = useCallback((id: string) => {
    setSelectedSpeakerId(id);
    setScreen('booking');
  }, []);

  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing':
      return (
        <SpeakersLanding
          onGoDirectory={go('directory')}
          onGoApply={go('apply')}
          onOpenSpeaker={openSpeaker}
        />
      );
    case 'directory':
      return <SpeakersDirectory onBack={go('landing')} onOpenSpeaker={openSpeaker} />;
    case 'profile':
      return (
        <SpeakerProfile
          speakerId={selectedSpeakerId}
          onBack={go('directory')}
          onBook={openBooking}
        />
      );
    case 'apply':
      return <SpeakerApply onBack={go('landing')} />;
    case 'booking':
      return <SpeakerBooking speakerId={selectedSpeakerId} onBack={go('directory')} />;
    default:
      return null;
  }
}
