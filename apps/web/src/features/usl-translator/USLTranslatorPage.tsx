import { useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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

const SCREENS = ['landing', 'live', 'dictionary', 'text-to-sign', 'learn', 'chat', 'about'] as const;
type Screen = (typeof SCREENS)[number];

function parseScreen(value: string | null): Screen {
  return (SCREENS as readonly string[]).includes(value ?? '') ? (value as Screen) : 'landing';
}

const USL_COMMANDS: VoiceCommand[] = [
  { id: 'usl-live', patterns: ['tarjima', 'kamera', 'imo-ishora'], keywords: ['tarjima', 'kamera'], intentType: 'navigate', defaultTarget: 'live', activeRoutes: ['/dashboard/usl-translator*'], description: 'Jonli tarjima', emoji: '📹', category: 'navigation', priority: 9 },
  { id: 'usl-dict', patterns: ['lug\'at', 'so\'zlar', 'ishoralar'], keywords: ['lug\'at', 'ishoralar'], intentType: 'navigate', defaultTarget: 'dictionary', activeRoutes: ['/dashboard/usl-translator*'], description: 'Ishoralar lug\'ati', emoji: '📖', category: 'navigation', priority: 8 },
  { id: 'usl-learn', patterns: ['o\'rganish', 'dars', 'mashq'], keywords: ['o\'rganish', 'mashq'], intentType: 'navigate', defaultTarget: 'learn', activeRoutes: ['/dashboard/usl-translator*'], description: 'O\'rganish', emoji: '🎓', category: 'navigation', priority: 7 },
];

export function USLTranslatorPage() {
  const { t } = useTranslation('usl-translator');
  const [searchParams, setSearchParams] = useSearchParams();
  const screen = parseScreen(searchParams.get('view'));
  useVoiceCommands(USL_COMMANDS, '/dashboard/usl-translator');

  const headingRef = useRef<HTMLDivElement>(null);
  const liveRegionRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const navigate = useCallback(
    (next: Screen) => {
      setSearchParams(
        next === 'landing' ? {} : { view: next },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  const goLanding = useCallback(() => navigate('landing'), [navigate]);

  // Move focus to the new screen and announce the change for AT users.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const label =
      screen === 'landing'
        ? t('hero.title')
        : t(`${screenToKey(screen)}.title`);
    if (liveRegionRef.current) liveRegionRef.current.textContent = label;
    requestAnimationFrame(() => headingRef.current?.focus());
  }, [screen, t]);

  return (
    <div>
      <div
        ref={liveRegionRef}
        role="status"
        aria-live="polite"
        className="usl-sr-only"
      />
      <div ref={headingRef} tabIndex={-1} className="usl-screen-anchor">
        {screen === 'landing' && (
          <USLTranslatorLanding
            onGoLive={() => navigate('live')}
            onGoDict={() => navigate('dictionary')}
            onGoTextToSign={() => navigate('text-to-sign')}
            onGoLearn={() => navigate('learn')}
            onGoChat={() => navigate('chat')}
            onGoAbout={() => navigate('about')}
          />
        )}
        {screen === 'live' && <LiveTranslator onBack={goLanding} />}
        {screen === 'dictionary' && <SignDictionary onBack={goLanding} />}
        {screen === 'text-to-sign' && <TextToSign onBack={goLanding} />}
        {screen === 'learn' && <LearningMode onBack={goLanding} />}
        {screen === 'chat' && <TwoWayChat onBack={goLanding} />}
        {screen === 'about' && <USLAbout onBack={goLanding} />}
      </div>
    </div>
  );
}

function screenToKey(screen: Screen): string {
  switch (screen) {
    case 'live':
      return 'liveScreen';
    case 'dictionary':
      return 'dictScreen';
    case 'text-to-sign':
      return 'textScreen';
    case 'learn':
      return 'learnScreen';
    case 'chat':
      return 'chatScreen';
    case 'about':
      return 'aboutScreen';
    default:
      return 'hero';
  }
}
