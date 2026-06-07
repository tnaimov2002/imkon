/**
 * BolalarPage — Main router for IMKON Bolalar (Children with Disabilities)
 *
 * Sub-screens (URL-as-state via ?view=):
 *   hub → profiles → tracker → therapy → education → community
 *
 * - Child profiles CRUD (children_profiles)
 * - Developmental milestone tracker (child_milestones, per-child)
 * - Therapy & rehabilitation finder (hlth_facilities)
 * - Inclusive education resources (institutions)
 * - Parent support community (forum_posts/replies + mh_support_groups)
 *
 * Navigation lives in the URL so browser back/forward and deep links work, and
 * focus is moved to the active screen heading on every transition (a11y).
 */
import { useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BolalarHub } from './BolalarHub';
import { ChildProfiles } from './ChildProfiles';
import { DevelopmentTracker } from './DevelopmentTracker';
import { TherapyFinder } from './TherapyFinder';
import { InclusiveEducation } from './InclusiveEducation';
import { ParentCommunity } from './ParentCommunity';
import { useVoiceCommands } from '@/features/voice-first/useVoiceCommands';
import type { VoiceCommand } from '@imkon/voice-first';

import './bolalar.css';

const SCREENS = ['hub', 'profiles', 'tracker', 'therapy', 'education', 'community'] as const;
type Screen = (typeof SCREENS)[number];

function parseScreen(value: string | null): Screen {
  return (SCREENS as readonly string[]).includes(value ?? '') ? (value as Screen) : 'hub';
}

const SCREEN_TITLE_KEY: Record<Screen, string> = {
  hub: 'hero.title',
  profiles: 'profiles.title',
  tracker: 'tracker.title',
  therapy: 'therapy.title',
  education: 'education.title',
  community: 'community.title',
};

const BOLALAR_COMMANDS: VoiceCommand[] = [
  {
    id: 'bolalar-profiles',
    patterns: ['bolalarim', 'farzandim', 'profil'],
    keywords: ['bola', 'profil', 'farzand'],
    intentType: 'navigate',
    defaultTarget: 'profiles',
    activeRoutes: ['/dashboard/bolalar*'],
    description: 'Bolalar profillari',
    emoji: '👶',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'bolalar-tracker',
    patterns: ['rivojlanish', "bo'shliqlar", 'milestone'],
    keywords: ['rivojlanish', 'bosqich', 'milestone'],
    intentType: 'navigate',
    defaultTarget: 'tracker',
    activeRoutes: ['/dashboard/bolalar*'],
    description: 'Rivojlanish kuzatuvchisi',
    emoji: '📊',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'bolalar-therapy',
    patterns: ['terapiya', 'reabilitatsiya', 'mutaxassis topish'],
    keywords: ['terapiya', 'reabilitatsiya', 'mutaxassis'],
    intentType: 'navigate',
    defaultTarget: 'therapy',
    activeRoutes: ['/dashboard/bolalar*'],
    description: 'Terapiya va mutaxassislar',
    emoji: '🏥',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'bolalar-education',
    patterns: ['inklyuziv talim', 'maxsus maktab', 'bolalar talimi'],
    keywords: ['inklyuziv', 'maktab', "ta'lim"],
    intentType: 'navigate',
    defaultTarget: 'education',
    activeRoutes: ['/dashboard/bolalar*'],
    description: "Inklyuziv ta'lim resurslari",
    emoji: '🎓',
    category: 'navigation',
    priority: 8,
  },
  {
    id: 'bolalar-community',
    patterns: ['ota-onalar', 'hamjamiyat', 'guruh'],
    keywords: ['ota-ona', 'hamjamiyat', 'guruh'],
    intentType: 'navigate',
    defaultTarget: 'community',
    activeRoutes: ['/dashboard/bolalar*'],
    description: 'Ota-onalar hamjamiyati',
    emoji: '🤝',
    category: 'navigation',
    priority: 8,
  },
];

export function BolalarPage() {
  const { t } = useTranslation('bolalar');
  const [searchParams, setSearchParams] = useSearchParams();
  const screen = parseScreen(searchParams.get('view'));

  useVoiceCommands(BOLALAR_COMMANDS, '/dashboard/bolalar');

  const headingRef = useRef<HTMLDivElement>(null);
  const liveRegionRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const navigate = useCallback(
    (next: Screen) => {
      setSearchParams(next === 'hub' ? {} : { view: next }, { replace: false });
    },
    [setSearchParams],
  );

  const goToHub = useCallback(() => navigate('hub'), [navigate]);

  // Move focus to the new screen and announce the change for AT users.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const label = t(SCREEN_TITLE_KEY[screen]);
    if (liveRegionRef.current) liveRegionRef.current.textContent = label;
    requestAnimationFrame(() => headingRef.current?.focus());
  }, [screen, t]);

  return (
    <div>
      <div ref={liveRegionRef} role="status" aria-live="polite" className="bolalar-sr-only" />
      <div ref={headingRef} tabIndex={-1} className="bolalar-screen-anchor">
        {screen === 'hub' && (
          <BolalarHub
            onGoProfiles={() => navigate('profiles')}
            onGoTracker={() => navigate('tracker')}
            onGoTherapy={() => navigate('therapy')}
            onGoEducation={() => navigate('education')}
            onGoCommunity={() => navigate('community')}
          />
        )}
        {screen === 'profiles' && <ChildProfiles onBack={goToHub} />}
        {screen === 'tracker' && <DevelopmentTracker onBack={goToHub} onManageChildren={() => navigate('profiles')} />}
        {screen === 'therapy' && <TherapyFinder onBack={goToHub} />}
        {screen === 'education' && <InclusiveEducation onBack={goToHub} />}
        {screen === 'community' && <ParentCommunity onBack={goToHub} />}
      </div>
    </div>
  );
}
