/**
 * VoiceFirstProvider — React context managing the entire voice-first system
 *
 * Wraps the app with voice capabilities:
 * - Manages STT/TTS/CommandBus/Navigator lifecycle
 * - Loads voice preferences from accessibility prefs (real persistence)
 * - Persists activation calibration + trainingCompleted on completion
 * - Logs real telemetry to public.voice_sessions / public.voice_commands
 * - Drives STT/TTS language from the active i18n locale (uz-cyrl → uz voice)
 * - Alt+V keyboard shortcut to toggle
 * - Injects voice overlay UI when active
 * - Provides useVoiceFirst() hook for child components
 */
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  useMemo,
  type ReactNode,
} from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  SpeechToTextEngine,
  TextToSpeechEngine,
  VoiceCommandBus,
  IntentClassifier,
  VoiceNavigator,
  ConfirmationManager,
  NumberingSystem,
  ContentReader,
  VoiceFormFiller,
  ConversationMemory,
  isSTTSupported,
  type VoiceFirstState,
  type VoiceIntent,
  type VoicePreferences,
  type VoiceCommand,
  type STTStatus,
  type TTSStatus,
  DEFAULT_VOICE_PREFS,
} from '@imkon/voice-first';

import { useAuth } from '@/features/auth/AuthProvider';
import { VoiceOverlay } from './VoiceOverlay';
import { VoiceHelpPanel } from './VoiceHelpPanel';
import { VoiceActivationFlow } from './VoiceActivationFlow';
import { NumberingOverlay } from './NumberingOverlay';
import { loadVoicePrefs, saveVoicePrefs, startVoiceSession, endVoiceSession, logVoiceCommand } from './voicePrefsApi';
import type { NumberedElement } from '@imkon/voice-first';

/* ── Context type ── */

interface VoiceFirstContextType {
  state: VoiceFirstState;
  toggleVoiceMode: () => void;
  startListening: () => void;
  stopListening: () => void;
  speak: (text: string) => Promise<void>;
  stopSpeaking: () => void;
  showHelp: () => void;
  hideHelp: () => void;
  showActivation: () => void;
  registerCommands: (commands: VoiceCommand[]) => void;
  unregisterCommands: (commandIds: string[]) => void;
}

const VoiceFirstContext = createContext<VoiceFirstContextType | null>(null);

/* ── Hook ── */

export function useVoiceFirst(): VoiceFirstContextType {
  const ctx = useContext(VoiceFirstContext);
  if (!ctx) {
    throw new Error('useVoiceFirst must be used within VoiceFirstProvider');
  }
  return ctx;
}

/* ── Provider ── */

interface VoiceFirstProviderProps {
  children: ReactNode;
  /** Optional override; when omitted the provider loads prefs itself. */
  preferences?: VoicePreferences;
}

/** Confidence thresholds */
const CONF_HIGH = 0.85;
const CONF_MED = 0.6;

/** Intents that change state and should honor prefs.confirmActions. */
const STATE_CHANGING_INTENTS: ReadonlySet<string> = new Set([
  'sign_out',
  'form_submit',
  'form_clear',
]);

/** Map the active i18n locale to a Web Speech BCP-47 language tag. */
export function localeToSpeechLang(locale: string): string {
  const base = locale.toLowerCase();
  if (base.startsWith('ru')) return 'ru-RU';
  if (base.startsWith('en')) return 'en-US';
  // uz and uz-cyrl both use the Uzbek voice (Cyrillic has no distinct STT/TTS).
  return 'uz-UZ';
}

export function VoiceFirstProvider({ children, preferences }: VoiceFirstProviderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { t, i18n } = useTranslation('voice');

  /* ── Loaded preferences (real persistence) ── */
  const [prefs, setPrefs] = useState<VoicePreferences>(preferences ?? DEFAULT_VOICE_PREFS);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  /* ── Engine refs (stable across renders) ── */
  const sttRef = useRef<SpeechToTextEngine | null>(null);
  const ttsRef = useRef<TextToSpeechEngine | null>(null);
  const busRef = useRef(new VoiceCommandBus());
  const classifierRef = useRef(new IntentClassifier());
  const navigatorRef = useRef(new VoiceNavigator());
  const confirmRef = useRef(new ConfirmationManager());
  const numberingRef = useRef(new NumberingSystem());
  const readerRef = useRef<ContentReader | null>(null);
  const formFillerRef = useRef(new VoiceFormFiller());
  const memoryRef = useRef(new ConversationMemory());

  /* ── Telemetry session accumulator ── */
  const sessionRef = useRef<{
    id: string | null;
    commands: number;
    success: number;
    failed: number;
    confidenceSum: number;
  } | null>(null);

  /* ── Stable refs for callbacks used inside effects ── */
  const userIdRef = useRef<string | null>(user?.id ?? null);
  userIdRef.current = user?.id ?? null;
  const langRef = useRef<string>(localeToSpeechLang(i18n.language));
  langRef.current = localeToSpeechLang(i18n.language);
  const tRef = useRef(t);
  tRef.current = t;

  /* ── State ── */
  const [isEnabled, setIsEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [lastCommand, setLastCommand] = useState('');
  const [lastIntent, setLastIntent] = useState<VoiceIntent | null>(null);
  const [sttStatus, setSttStatus] = useState<STTStatus>('idle');
  const [ttsStatus, setTtsStatus] = useState<TTSStatus>('idle');
  const [numberingActive, setNumberingActive] = useState(false);
  const [numberedElements, setNumberedElements] = useState<NumberedElement[]>([]);
  const [helpPanelOpen, setHelpPanelOpen] = useState(false);
  const [activationFlowOpen, setActivationFlowOpen] = useState(false);
  const [confirmationPending, setConfirmationPending] = useState(false);
  const [confirmationPrompt, setConfirmationPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  /* ── Load persisted prefs once we know the user ── */
  useEffect(() => {
    if (preferences) {
      setPrefs(preferences);
      return;
    }
    let cancelled = false;
    loadVoicePrefs()
      .then((loaded) => {
        if (cancelled) return;
        setPrefs(loaded);
        // Push persona/rate/tier into the TTS engine if already initialized.
        ttsRef.current?.setDefaults({
          personality: loaded.personality,
          rate: loaded.speechRate,
          tier: loaded.ttsTier,
        });
      })
      .catch(() => {
        /* loadVoicePrefs already degrades to defaults; nothing to do */
      });
    return () => { cancelled = true; };
    // user?.id is the only meaningful trigger; prefs override handled above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  /* ── Initialize engines ── */
  useEffect(() => {
    const initialLang = langRef.current;
    sttRef.current = new SpeechToTextEngine(initialLang);
    ttsRef.current = new TextToSpeechEngine({
      personality: prefsRef.current.personality,
      rate: prefsRef.current.speechRate,
      tier: prefsRef.current.ttsTier,
      language: initialLang,
    });
    readerRef.current = new ContentReader(ttsRef.current);

    // Wire navigator to React Router
    navigatorRef.current.setNavigate(navigate);
    navigatorRef.current.setGoBack(() => window.history.back());
    navigatorRef.current.setGoForward(() => window.history.forward());
    navigatorRef.current.setGetCurrentPath(() => location.pathname);

    // Wire numbering change callback
    numberingRef.current.onChange((elements) => {
      setNumberedElements(elements);
    });

    // Wire confirmation callbacks
    confirmRef.current.onPrompt((prompt) => {
      setConfirmationPending(true);
      setConfirmationPrompt(prompt);
    });
    confirmRef.current.onDismiss(() => {
      setConfirmationPending(false);
      setConfirmationPrompt('');
    });

    // STT event handlers
    sttRef.current.on('onResult', (result) => {
      setCurrentTranscript('');
      setLastCommand(result.transcript);
      processVoiceInput(result.transcript, result.confidence);
    });
    sttRef.current.on('onInterim', (transcript) => {
      setCurrentTranscript(transcript);
    });
    sttRef.current.on('onStatusChange', (status) => {
      setSttStatus(status);
      setIsListening(status === 'listening');
    });
    sttRef.current.on('onError', (err) => {
      if (err.code === 'not_allowed') {
        setError(tRef.current('errors.mic_denied'));
      } else if (err.code === 'not_supported') {
        setError(tRef.current('errors.not_supported'));
      }
    });

    // TTS status listener
    const unsub = ttsRef.current.onStatusChange((status) => {
      setTtsStatus(status);
    });

    // Capture the stable engine instances so cleanup uses the same objects
    // (they're created once and never reassigned).
    const numbering = numberingRef.current;
    const confirm = confirmRef.current;
    const formFiller = formFillerRef.current;

    return () => {
      sttRef.current?.destroy();
      ttsRef.current?.destroy();
      readerRef.current?.destroy();
      numbering.destroy();
      confirm.destroy();
      formFiller.destroy();
      unsub();
      // Close any open telemetry session on unmount.
      flushSession();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Keep TTS engine in sync with loaded prefs ── */
  useEffect(() => {
    ttsRef.current?.setDefaults({
      personality: prefs.personality,
      rate: prefs.speechRate,
      tier: prefs.ttsTier,
    });
  }, [prefs.personality, prefs.speechRate, prefs.ttsTier]);

  /* ── Drive STT/TTS language from the active i18n locale ── */
  useEffect(() => {
    const lang = localeToSpeechLang(i18n.language);
    sttRef.current?.setLanguage(lang);
    ttsRef.current?.setDefaults({ language: lang });
  }, [i18n.language]);

  /* ── Update navigator with current path ── */
  useEffect(() => {
    navigatorRef.current.setGetCurrentPath(() => location.pathname);
    busRef.current.setRoute(location.pathname);
  }, [location.pathname]);

  /* ── Register global commands ── */
  useEffect(() => {
    const bus = busRef.current;

    const unregister = bus.registerBatch([
      {
        command: {
          id: 'nav-home', patterns: ['bosh sahifa'], keywords: ['bosh', 'uy'],
          intentType: 'navigate', defaultTarget: '/dashboard', activeRoutes: [],
          description: tRef.current('commands.navigate_home'), emoji: '🏠', category: 'navigation', priority: 10,
        },
        handler: ({ target }) => { if (target) navigatorRef.current.navigate(target); },
      },
      {
        command: {
          id: 'nav-back', patterns: ['orqaga'], keywords: ['orqaga'],
          intentType: 'navigate', defaultTarget: 'back', activeRoutes: [],
          description: tRef.current('commands.navigate_back'), emoji: '⬅️', category: 'navigation', priority: 10,
        },
        handler: () => { navigatorRef.current.navigate('back'); },
      },
      {
        command: {
          id: 'help', patterns: ['yordam'], keywords: ['yordam'],
          intentType: 'help', defaultTarget: null, activeRoutes: [],
          description: tRef.current('commands.help'), emoji: '❓', category: 'system', priority: 10,
        },
        handler: () => { setHelpPanelOpen(true); },
      },
      {
        command: {
          id: 'where-am-i', patterns: ['qayerdaman'], keywords: ['qayer'],
          intentType: 'where_am_i', defaultTarget: null, activeRoutes: [],
          description: tRef.current('commands.where_am_i'), emoji: '📍', category: 'system', priority: 10,
        },
        handler: () => {
          const loc = navigatorRef.current.getCurrentLocation();
          ttsRef.current?.speak(loc, { interrupt: true });
        },
      },
      {
        command: {
          id: 'number-elements', patterns: ['tugmalarni sana'], keywords: ['sana', 'raqamla'],
          intentType: 'number_elements', defaultTarget: null, activeRoutes: [],
          description: tRef.current('commands.number_elements'), emoji: '🔢', category: 'system', priority: 10,
        },
        handler: () => {
          const elements = numberingRef.current.activate();
          setNumberingActive(true);
          ttsRef.current?.speak(tRef.current('numbering.elements_counted', { count: elements.length }), { interrupt: true });
        },
      },
      {
        command: {
          id: 'read-aloud', patterns: ["o'qib ber"], keywords: ["o'qi"],
          intentType: 'read_aloud', defaultTarget: null, activeRoutes: [],
          description: tRef.current('commands.read_aloud'), emoji: '🔊', category: 'content', priority: 10,
        },
        handler: () => { readerRef.current?.startReading(); },
      },
      {
        command: {
          id: 'read-pause', patterns: ["to'xtat"], keywords: ["to'xta"],
          intentType: 'read_pause', defaultTarget: null, activeRoutes: [],
          description: tRef.current('commands.read_pause'), emoji: '⏸️', category: 'content', priority: 10,
        },
        handler: () => { readerRef.current?.pause(); },
      },
      {
        command: {
          id: 'read-resume', patterns: ['davom et'], keywords: ['davom'],
          intentType: 'read_resume', defaultTarget: null, activeRoutes: [],
          description: tRef.current('commands.read_resume'), emoji: '▶️', category: 'content', priority: 10,
        },
        handler: () => { readerRef.current?.resume(); },
      },
      {
        command: {
          id: 'read-faster', patterns: ['tezroq'], keywords: ['tezroq'],
          intentType: 'read_faster', defaultTarget: null, activeRoutes: [],
          description: tRef.current('commands.read_faster'), emoji: '⏩', category: 'content', priority: 10,
        },
        handler: () => { readerRef.current?.faster(); },
      },
      {
        command: {
          id: 'read-slower', patterns: ['sekinroq'], keywords: ['sekin'],
          intentType: 'read_slower', defaultTarget: null, activeRoutes: [],
          description: tRef.current('commands.read_slower'), emoji: '⏪', category: 'content', priority: 10,
        },
        handler: () => { readerRef.current?.slower(); },
      },
      {
        command: {
          id: 'form-next', patterns: ['keyingi maydon'], keywords: ['keyingi'],
          intentType: 'form_next', defaultTarget: null, activeRoutes: [],
          description: tRef.current('commands.next_field'), emoji: '⬇️', category: 'forms', priority: 8,
        },
        handler: () => {
          if (formFillerRef.current.active) {
            const result = formFillerRef.current.nextField();
            ttsRef.current?.speak(result.label, { interrupt: true });
          }
        },
      },
      {
        command: {
          id: 'stop-voice', patterns: ["ovoz rejimini o'chir"], keywords: ["o'chir"],
          intentType: 'stop_voice', defaultTarget: null, activeRoutes: [],
          description: tRef.current('commands.stop_voice'), emoji: '🔇', category: 'system', priority: 10,
        },
        handler: () => { toggleVoiceMode(); },
      },
    ]);

    return unregister;
    // Re-register when the UI language changes so help descriptions localize.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i18n.language]);

  /* ── Telemetry helpers ── */
  const flushSession = useCallback(() => {
    const s = sessionRef.current;
    sessionRef.current = null;
    if (!s?.id) return;
    const avg = s.commands > 0 ? s.confidenceSum / s.commands : 0;
    void endVoiceSession({
      sessionId: s.id,
      commandsCount: s.commands,
      successfulIntents: s.success,
      failedIntents: s.failed,
      avgConfidence: avg,
    });
  }, []);

  const recordTelemetry = useCallback((args: {
    transcript: string;
    intent: VoiceIntent;
    confidence: number;
    success: boolean;
    error: string | null;
    latencyMs: number;
  }) => {
    const uid = userIdRef.current;
    const s = sessionRef.current;
    if (s) {
      s.commands += 1;
      s.confidenceSum += args.confidence;
      if (args.success) s.success += 1; else s.failed += 1;
    }
    if (!uid) return; // RLS requires an authenticated user
    void logVoiceCommand({
      sessionId: s?.id ?? null,
      userId: uid,
      transcript: args.transcript,
      detectedIntent: args.intent.intent,
      confidence: args.confidence,
      targetUrl: args.intent.target,
      parameters: args.intent.parameters,
      executionSuccess: args.success,
      executionError: args.error,
      latencyMs: args.latencyMs,
    });
  }, []);

  /* ── Process voice input ── */
  const processVoiceInput = useCallback((transcript: string, sttConfidence = 0.8) => {
    const startedAt = performance.now();
    const tr = tRef.current;

    // If confirmation pending, handle yes/no
    if (confirmRef.current.isPending) {
      const lower = transcript.toLowerCase();
      if (['ha', 'tasdiqlayman', "to'g'ri"].includes(lower)) {
        confirmRef.current.handleResponse(true);
        return;
      }
      if (["yo'q", 'bekor', 'emas'].includes(lower)) {
        confirmRef.current.handleResponse(false);
        return;
      }
    }

    // If numbering active, handle number selection
    if (numberingRef.current.active) {
      const intent = classifierRef.current.classify(transcript);
      if (intent.intent === 'click_number' && typeof intent.parameters['number'] === 'number') {
        const result = numberingRef.current.clickByNumber(intent.parameters['number'] as number);
        setNumberingActive(false);
        ttsRef.current?.speak(result.label, { interrupt: true });
        memoryRef.current.record('click_number', result.label, intent.parameters);
        recordTelemetry({ transcript, intent, confidence: sttConfidence, success: result.success, error: result.success ? null : 'number_not_found', latencyMs: performance.now() - startedAt });
        return;
      }
    }

    // If form filler active, treat input as field value
    if (formFillerRef.current.active) {
      const intent = classifierRef.current.classify(transcript);
      if (intent.intent === 'form_next') {
        const result = formFillerRef.current.nextField();
        ttsRef.current?.speak(result.label, { interrupt: true });
        recordTelemetry({ transcript, intent, confidence: sttConfidence, success: true, error: null, latencyMs: performance.now() - startedAt });
        return;
      }
      if (intent.intent === 'form_prev') {
        const result = formFillerRef.current.prevField();
        ttsRef.current?.speak(result.label, { interrupt: true });
        recordTelemetry({ transcript, intent, confidence: sttConfidence, success: true, error: null, latencyMs: performance.now() - startedAt });
        return;
      }
      if (intent.intent === 'form_submit') {
        const doSubmit = () => {
          const result = formFillerRef.current.submit();
          if (result.submitted) {
            ttsRef.current?.speak(tr('forms.submitted'), { interrupt: true });
          } else {
            setError(tr('forms.submit_failed'));
            ttsRef.current?.speak(tr('forms.submit_failed'), { interrupt: true });
          }
          recordTelemetry({ transcript, intent, confidence: sttConfidence, success: result.submitted, error: result.submitted ? null : result.reason, latencyMs: performance.now() - startedAt });
        };
        // Honor confirmActions for this state-changing intent.
        if (prefsRef.current.confirmActions) {
          const question = tr('confirmation.submit_confirm');
          ttsRef.current?.speak(question, { interrupt: true });
          confirmRef.current.confirm(question).then((res) => {
            if (res === 'confirmed') doSubmit();
          });
        } else {
          doSubmit();
        }
        return;
      }
      // Default: fill current field with spoken value
      const result = formFillerRef.current.fillCurrent(transcript);
      ttsRef.current?.speak(result.label, { interrupt: true });
      recordTelemetry({ transcript, intent, confidence: sttConfidence, success: result.success, error: result.success ? null : 'fill_failed', latencyMs: performance.now() - startedAt });
      if (result.success) {
        setTimeout(() => {
          const nextResult = formFillerRef.current.nextField();
          if (nextResult.hasNext) {
            ttsRef.current?.speak(nextResult.label);
          }
        }, 500);
      }
      return;
    }

    // Normal classification
    const intent = classifierRef.current.classify(transcript);
    setLastIntent(intent);
    memoryRef.current.record(intent.intent, intent.target, intent.parameters);

    const runWithConfirmIfNeeded = () => {
      const needsConfirm = prefsRef.current.confirmActions && STATE_CHANGING_INTENTS.has(intent.intent);
      if (needsConfirm) {
        const question = tr('confirmation.action_confirm');
        ttsRef.current?.speak(question, { interrupt: true });
        confirmRef.current.confirm(question).then((res) => {
          if (res === 'confirmed') {
            const ok = executeIntent(intent);
            recordTelemetry({ transcript, intent, confidence: sttConfidence, success: ok, error: ok ? null : 'exec_failed', latencyMs: performance.now() - startedAt });
          } else {
            recordTelemetry({ transcript, intent, confidence: sttConfidence, success: false, error: 'cancelled', latencyMs: performance.now() - startedAt });
          }
        });
        return;
      }
      const ok = executeIntent(intent);
      recordTelemetry({ transcript, intent, confidence: sttConfidence, success: ok, error: ok ? null : 'exec_failed', latencyMs: performance.now() - startedAt });
    };

    if (intent.confidence >= CONF_HIGH) {
      runWithConfirmIfNeeded();
    } else if (intent.confidence >= CONF_MED) {
      // Confirm before executing (low-confidence safety net)
      const question = intent.intent === 'navigate' && intent.target
        ? tr('confirmation.navigate_confirm', { target: intent.target })
        : tr('confirmation.ask_yes_no');
      ttsRef.current?.speak(question, { interrupt: true });
      confirmRef.current.confirm(question).then((res) => {
        if (res === 'confirmed') {
          const ok = executeIntent(intent);
          recordTelemetry({ transcript, intent, confidence: sttConfidence, success: ok, error: ok ? null : 'exec_failed', latencyMs: performance.now() - startedAt });
        } else {
          recordTelemetry({ transcript, intent, confidence: sttConfidence, success: false, error: 'cancelled', latencyMs: performance.now() - startedAt });
        }
      });
    } else {
      // Low confidence — ask to rephrase
      ttsRef.current?.speak(intent.clarification_question ?? tr('confirmation.not_understood'), { interrupt: true });
      recordTelemetry({ transcript, intent, confidence: sttConfidence, success: false, error: 'low_confidence', latencyMs: performance.now() - startedAt });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordTelemetry]);

  /* ── Execute a classified intent. Returns whether it was handled. ── */
  const executeIntent = useCallback((intent: VoiceIntent): boolean => {
    const bus = busRef.current;
    const tr = tRef.current;

    // Try command bus first
    const handled = bus.dispatch(intent.intent, intent.target, intent.parameters);
    if (handled) return true;

    // Fallback handling for common intents
    switch (intent.intent) {
      case 'navigate':
        if (intent.target) {
          const result = navigatorRef.current.navigate(intent.target);
          ttsRef.current?.speak(result.label, { interrupt: true });
          return true;
        }
        return false;

      case 'click_number':
        if (typeof intent.parameters['number'] === 'number') {
          if (!numberingRef.current.active) {
            numberingRef.current.activate();
            setNumberingActive(true);
          }
          const result = numberingRef.current.clickByNumber(intent.parameters['number'] as number);
          setNumberingActive(false);
          ttsRef.current?.speak(result.label, { interrupt: true });
          return result.success;
        }
        return false;

      case 'form_fill':
        if (!formFillerRef.current.active) {
          const result = formFillerRef.current.start();
          if (result.fieldCount > 0) {
            ttsRef.current?.speak(tr('forms.fields_found', { count: result.fieldCount, label: result.firstFieldLabel }), { interrupt: true });
            return true;
          }
          ttsRef.current?.speak(tr('forms.no_forms'), { interrupt: true });
          return false;
        }
        return true;

      default:
        ttsRef.current?.speak(tr('confirmation.not_supported'), { interrupt: true });
        return false;
    }
  }, []);

  /* ── Public API ── */

  /** Open a telemetry session row (silent-fail). */
  const beginSession = useCallback(() => {
    const uid = userIdRef.current;
    sessionRef.current = { id: null, commands: 0, success: 0, failed: 0, confidenceSum: 0 };
    if (!uid) return;
    void startVoiceSession({
      userId: uid,
      language: langRef.current,
      ttsTier: prefsRef.current.ttsTier,
      personality: prefsRef.current.personality,
    }).then((id) => {
      if (sessionRef.current) sessionRef.current.id = id;
    });
  }, []);

  const toggleVoiceMode = useCallback(() => {
    if (isEnabled) {
      sttRef.current?.stop();
      ttsRef.current?.stop();
      readerRef.current?.stop();
      numberingRef.current.deactivate();
      setNumberingActive(false);
      setIsEnabled(false);
      setError(null);
      flushSession();
    } else {
      if (!isSTTSupported()) {
        setError(tRef.current('errors.not_supported'));
        return;
      }
      if (!prefsRef.current.trainingCompleted) {
        setActivationFlowOpen(true);
        return;
      }
      beginSession();
      setIsEnabled(true);
      sttRef.current?.start();
      ttsRef.current?.speak(tRef.current('enabled_message'), { interrupt: true });
    }
  }, [isEnabled, flushSession, beginSession]);

  const startListening = useCallback(() => {
    if (isEnabled) {
      sttRef.current?.start();
    }
  }, [isEnabled]);

  const stopListening = useCallback(() => {
    sttRef.current?.stop();
  }, []);

  const speak = useCallback(async (text: string) => {
    await ttsRef.current?.speak(text, { interrupt: true });
  }, []);

  const stopSpeaking = useCallback(() => {
    ttsRef.current?.stop();
  }, []);

  const showHelp = useCallback(() => setHelpPanelOpen(true), []);
  const hideHelp = useCallback(() => setHelpPanelOpen(false), []);
  const showActivation = useCallback(() => setActivationFlowOpen(true), []);

  const registerCommands = useCallback((commands: VoiceCommand[]) => {
    const batch = commands.map((cmd) => ({
      command: cmd,
      handler: (intent: { target: string | null; parameters: Record<string, string | number | boolean> }) => {
        if (cmd.action) cmd.action(intent);
      },
    }));
    busRef.current.registerBatch(batch);
  }, []);

  const unregisterCommands = useCallback((commandIds: string[]) => {
    for (const id of commandIds) {
      busRef.current.unregister(id);
    }
  }, []);

  /**
   * Activation wizard completion: persist calibration (persona, rate,
   * trainingCompleted, voiceFirstEnabled) and start the session.
   */
  const handleActivationComplete = useCallback((result: { personality: VoicePreferences['personality']; speechRate: number }) => {
    const next: VoicePreferences = {
      ...prefsRef.current,
      personality: result.personality,
      speechRate: result.speechRate,
      voiceFirstEnabled: true,
      trainingCompleted: true,
    };
    setPrefs(next);
    ttsRef.current?.setDefaults({ personality: next.personality, rate: next.speechRate, tier: next.ttsTier });
    void saveVoicePrefs(next);

    setActivationFlowOpen(false);
    beginSession();
    setIsEnabled(true);
    sttRef.current?.start();
    ttsRef.current?.speak(tRef.current('enabled_message'), { interrupt: true });
  }, [beginSession]);

  /* ── Alt+V shortcut ── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'v') {
        e.preventDefault();
        toggleVoiceMode();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleVoiceMode]);

  /* ── Combined state ── */
  const state: VoiceFirstState = useMemo(() => ({
    isEnabled,
    isListening,
    currentTranscript,
    lastCommand,
    lastIntent,
    sttStatus,
    ttsStatus,
    numberingActive,
    helpPanelOpen,
    activationFlowOpen,
    confirmationPending,
    confirmationPrompt,
    session: null,
    preferences: prefs,
    error,
  }), [isEnabled, isListening, currentTranscript, lastCommand, lastIntent, sttStatus, ttsStatus, numberingActive, helpPanelOpen, activationFlowOpen, confirmationPending, confirmationPrompt, prefs, error]);

  const contextValue: VoiceFirstContextType = useMemo(() => ({
    state,
    toggleVoiceMode,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    showHelp,
    hideHelp,
    showActivation,
    registerCommands,
    unregisterCommands,
  }), [state, toggleVoiceMode, startListening, stopListening, speak, stopSpeaking, showHelp, hideHelp, showActivation, registerCommands, unregisterCommands]);

  return (
    <VoiceFirstContext.Provider value={contextValue}>
      {children}

      {/* Voice UI Overlays — only when enabled */}
      {isEnabled && (
        <VoiceOverlay
          state={state}
          onToggleListening={() => isListening ? stopListening() : startListening()}
          onShowHelp={showHelp}
          onStop={toggleVoiceMode}
        />
      )}

      {/* Help panel */}
      {helpPanelOpen && (
        <VoiceHelpPanel
          commands={busRef.current.getGroupedCommands()}
          onClose={hideHelp}
        />
      )}

      {/* Activation flow */}
      {activationFlowOpen && (
        <VoiceActivationFlow
          initialPersonality={prefs.personality}
          initialSpeechRate={prefs.speechRate}
          speechLang={localeToSpeechLang(i18n.language)}
          onComplete={handleActivationComplete}
          onSkip={() => setActivationFlowOpen(false)}
        />
      )}

      {/* Numbering overlay */}
      {numberingActive && (
        <NumberingOverlay
          elements={numberedElements}
          onDismiss={() => {
            numberingRef.current.deactivate();
            setNumberingActive(false);
          }}
        />
      )}
    </VoiceFirstContext.Provider>
  );
}
