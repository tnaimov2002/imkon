import { useState, useCallback } from 'react';
import { USLTranslatorLanding } from './USLTranslatorLanding';
import { LiveTranslator } from './LiveTranslator';
import { SignDictionary } from './SignDictionary';
import { TextToSign } from './TextToSign';
import { LearningMode } from './LearningMode';
import { TwoWayChat } from './TwoWayChat';
import { USLAbout } from './USLAbout';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';
import './usl-translator.css';

type Screen = 'landing' | 'live' | 'dictionary' | 'text-to-sign' | 'learn' | 'chat' | 'about';

const USL_COMMANDS: VoiceCommand[] = [
  { id: 'usl-live', patterns: ['tarjima', 'kamera', 'imo-ishora'], keywords: ['tarjima', 'kamera'], intentType: 'navigate', defaultTarget: 'live', activeRoutes: ['/dashboard/usl-translator*'], description: 'Jonli tarjima', emoji: '📹', category: 'navigation', priority: 9 },
  { id: 'usl-dict', patterns: ['lug\'at', 'so\'zlar', 'ishoralar'], keywords: ['lug\'at', 'ishoralar'], intentType: 'navigate', defaultTarget: 'dictionary', activeRoutes: ['/dashboard/usl-translator*'], description: 'Ishoralar lug\'ati', emoji: '📖', category: 'navigation', priority: 8 },
  { id: 'usl-learn', patterns: ['o\'rganish', 'dars', 'mashq'], keywords: ['o\'rganish', 'mashq'], intentType: 'navigate', defaultTarget: 'learn', activeRoutes: ['/dashboard/usl-translator*'], description: 'O\'rganish', emoji: '🎓', category: 'navigation', priority: 7 },
];

export function USLTranslatorPage() {
  const [screen, setScreen] = useState<Screen>('landing');
  useVoiceCommands(USL_COMMANDS, '/dashboard/usl-translator');
  const go = useCallback((s: Screen) => () => setScreen(s), []);

  switch (screen) {
    case 'landing': return <USLTranslatorLanding onGoLive={go('live')} onGoDict={go('dictionary')} onGoTextToSign={go('text-to-sign')} onGoLearn={go('learn')} onGoChat={go('chat')} onGoAbout={go('about')} />;
    case 'live': return <LiveTranslator onBack={go('landing')} />;
    case 'dictionary': return <SignDictionary onBack={go('landing')} />;
    case 'text-to-sign': return <TextToSign onBack={go('landing')} />;
    case 'learn': return <LearningMode onBack={go('landing')} />;
    case 'chat': return <TwoWayChat onBack={go('landing')} />;
    case 'about': return <USLAbout onBack={go('landing')} />;
    default: return null;
  }
}
