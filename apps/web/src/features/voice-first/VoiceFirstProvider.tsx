/**
 * VoiceFirstProvider — React context managing the entire voice-first system
 *
 * Wraps the app with voice capabilities:
 * - Manages STT/TTS/CommandBus/Navigator lifecycle
 * - Reads voice_first_enabled from accessibility prefs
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

import { VoiceOverlay } from './VoiceOverlay';
import { VoiceHelpPanel } from './VoiceHelpPanel';
import { VoiceActivationFlow } from './VoiceActivationFlow';
import { NumberingOverlay } from './NumberingOverlay';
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
  preferences?: VoicePreferences;
}

/** Confidence thresholds */
const CONF_HIGH = 0.85;
const CONF_MED = 0.6;

export function VoiceFirstProvider({ children, preferences }: VoiceFirstProviderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const prefs = preferences ?? DEFAULT_VOICE_PREFS;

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

  /* ── State ── */
  const [isEnabled, setIsEnabled] = useState(prefs.voiceFirstEnabled);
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

  /* ── Initialize engines ── */
  useEffect(() => {
    sttRef.current = new SpeechToTextEngine('uz-UZ');
    ttsRef.current = new TextToSpeechEngine({
      personality: prefs.personality,
      rate: prefs.speechRate,
      tier: prefs.ttsTier,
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
      processVoiceInput(result.transcript);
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
        setError("Mikrofon ruxsati berilmadi. Iltimos, brauzer sozlamalarida ruxsat bering.");
      } else if (err.code === 'not_supported') {
        setError("Bu brauzer ovoz boshqarishni qo'llab-quvvatlamaydi. Chrome yoki Edge dan foydalaning.");
      }
    });

    // TTS status listener
    const unsub = ttsRef.current.onStatusChange((status) => {
      setTtsStatus(status);
    });

    return () => {
      sttRef.current?.destroy();
      ttsRef.current?.destroy();
      readerRef.current?.destroy();
      numberingRef.current.destroy();
      confirmRef.current.destroy();
      formFillerRef.current.destroy();
      unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
          description: "Bosh sahifaga o'tish", emoji: '🏠', category: 'navigation', priority: 10,
        },
        handler: ({ target }) => { if (target) navigatorRef.current.navigate(target); },
      },
      {
        command: {
          id: 'nav-back', patterns: ['orqaga'], keywords: ['orqaga'],
          intentType: 'navigate', defaultTarget: 'back', activeRoutes: [],
          description: 'Orqaga qaytish', emoji: '⬅️', category: 'navigation', priority: 10,
        },
        handler: () => { navigatorRef.current.navigate('back'); },
      },
      {
        command: {
          id: 'help', patterns: ['yordam'], keywords: ['yordam'],
          intentType: 'help', defaultTarget: null, activeRoutes: [],
          description: "Mavjud buyruqlarni ko'rsatish", emoji: '❓', category: 'system', priority: 10,
        },
        handler: () => { setHelpPanelOpen(true); },
      },
      {
        command: {
          id: 'where-am-i', patterns: ['qayerdaman'], keywords: ['qayer'],
          intentType: 'where_am_i', defaultTarget: null, activeRoutes: [],
          description: 'Joriy sahifani aytib berish', emoji: '📍', category: 'system', priority: 10,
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
          description: 'Elementlarni raqamlash', emoji: '🔢', category: 'system', priority: 10,
        },
        handler: () => {
          const elements = numberingRef.current.activate();
          setNumberingActive(true);
          ttsRef.current?.speak(`${elements.length} ta element raqamlandi. Raqamni ayting.`, { interrupt: true });
        },
      },
      {
        command: {
          id: 'read-aloud', patterns: ["o'qib ber"], keywords: ["o'qi"],
          intentType: 'read_aloud', defaultTarget: null, activeRoutes: [],
          description: "Sahifani ovozli o'qish", emoji: '🔊', category: 'content', priority: 10,
        },
        handler: () => { readerRef.current?.startReading(); },
      },
      {
        command: {
          id: 'read-pause', patterns: ["to'xtat"], keywords: ["to'xta"],
          intentType: 'read_pause', defaultTarget: null, activeRoutes: [],
          description: "O'qishni to'xtatish", emoji: '⏸️', category: 'content', priority: 10,
        },
        handler: () => { readerRef.current?.pause(); },
      },
      {
        command: {
          id: 'read-resume', patterns: ['davom et'], keywords: ['davom'],
          intentType: 'read_resume', defaultTarget: null, activeRoutes: [],
          description: "O'qishni davom ettirish", emoji: '▶️', category: 'content', priority: 10,
        },
        handler: () => { readerRef.current?.resume(); },
      },
      {
        command: {
          id: 'read-faster', patterns: ['tezroq'], keywords: ['tezroq'],
          intentType: 'read_faster', defaultTarget: null, activeRoutes: [],
          description: 'Tezroq o\'qish', emoji: '⏩', category: 'content', priority: 10,
        },
        handler: () => { readerRef.current?.faster(); },
      },
      {
        command: {
          id: 'read-slower', patterns: ['sekinroq'], keywords: ['sekin'],
          intentType: 'read_slower', defaultTarget: null, activeRoutes: [],
          description: 'Sekinroq o\'qish', emoji: '⏪', category: 'content', priority: 10,
        },
        handler: () => { readerRef.current?.slower(); },
      },
      {
        command: {
          id: 'form-next', patterns: ['keyingi maydon'], keywords: ['keyingi'],
          intentType: 'form_next', defaultTarget: null, activeRoutes: [],
          description: 'Keyingi maydon', emoji: '⬇️', category: 'forms', priority: 8,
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
          description: 'Ovoz rejimini o\'chirish', emoji: '🔇', category: 'system', priority: 10,
        },
        handler: () => { toggleVoiceMode(); },
      },
    ]);

    return unregister;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Process voice input ── */
  const processVoiceInput = useCallback((transcript: string) => {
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
        return;
      }
    }

    // If form filler active, treat input as field value
    if (formFillerRef.current.active) {
      const intent = classifierRef.current.classify(transcript);
      if (intent.intent === 'form_next') {
        const result = formFillerRef.current.nextField();
        ttsRef.current?.speak(result.label, { interrupt: true });
        return;
      }
      if (intent.intent === 'form_prev') {
        const result = formFillerRef.current.prevField();
        ttsRef.current?.speak(result.label, { interrupt: true });
        return;
      }
      if (intent.intent === 'form_submit') {
        formFillerRef.current.stop();
        ttsRef.current?.speak("Forma yuborilmoqda", { interrupt: true });
        return;
      }
      // Default: fill current field with spoken value
      const result = formFillerRef.current.fillCurrent(transcript);
      ttsRef.current?.speak(result.label, { interrupt: true });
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

    if (intent.confidence >= CONF_HIGH) {
      executeIntent(intent);
    } else if (intent.confidence >= CONF_MED) {
      // Confirm before executing
      const question = `Siz "${transcript}" dedingizmi? ${intent.intent === 'navigate' && intent.target ? `${intent.target} sahifasiga o'tishni xohlaysizmi?` : ''}`;
      ttsRef.current?.speak(question, { interrupt: true });
      confirmRef.current.confirm(question).then((result) => {
        if (result === 'confirmed') {
          executeIntent(intent);
        }
      });
    } else {
      // Low confidence — ask to rephrase
      ttsRef.current?.speak(intent.clarification_question ?? "Tushunmadim, iltimos qaytaring.", { interrupt: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Execute a classified intent ── */
  const executeIntent = useCallback((intent: VoiceIntent) => {
    const bus = busRef.current;

    // Try command bus first
    const handled = bus.dispatch(intent.intent, intent.target, intent.parameters);
    if (handled) return;

    // Fallback handling for common intents
    switch (intent.intent) {
      case 'navigate':
        if (intent.target) {
          const result = navigatorRef.current.navigate(intent.target);
          ttsRef.current?.speak(result.label, { interrupt: true });
        }
        break;

      case 'click_number':
        if (typeof intent.parameters['number'] === 'number') {
          // Activate numbering if not already active
          if (!numberingRef.current.active) {
            numberingRef.current.activate();
            setNumberingActive(true);
          }
          const result = numberingRef.current.clickByNumber(intent.parameters['number'] as number);
          setNumberingActive(false);
          ttsRef.current?.speak(result.label, { interrupt: true });
        }
        break;

      case 'form_fill':
        if (!formFillerRef.current.active) {
          const result = formFillerRef.current.start();
          if (result.fieldCount > 0) {
            ttsRef.current?.speak(`${result.fieldCount} ta maydon topildi. Birinchisi: ${result.firstFieldLabel}`, { interrupt: true });
          } else {
            ttsRef.current?.speak("Bu sahifada forma topilmadi.", { interrupt: true });
          }
        }
        break;

      default:
        ttsRef.current?.speak("Bu buyruq hali qo'llab-quvvatlanmaydi.", { interrupt: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Public API ── */

  const toggleVoiceMode = useCallback(() => {
    if (isEnabled) {
      sttRef.current?.stop();
      ttsRef.current?.stop();
      readerRef.current?.stop();
      numberingRef.current.deactivate();
      setNumberingActive(false);
      setIsEnabled(false);
      setError(null);
    } else {
      if (!isSTTSupported()) {
        setError("Bu brauzer ovoz boshqarishni qo'llab-quvvatlamaydi.");
        return;
      }
      if (!prefs.trainingCompleted) {
        setActivationFlowOpen(true);
        return;
      }
      setIsEnabled(true);
      sttRef.current?.start();
      ttsRef.current?.speak("Ovoz rejimi yoqildi. 'Yordam' deb ayting buyruqlar ro'yxati uchun.", { interrupt: true });
    }
  }, [isEnabled, prefs.trainingCompleted]);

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

  const handleActivationComplete = useCallback(() => {
    setActivationFlowOpen(false);
    setIsEnabled(true);
    sttRef.current?.start();
    ttsRef.current?.speak("Tabriklaymiz! Ovoz rejimi muvaffaqiyatli yoqildi. 'Yordam' deb ayting.", { interrupt: true });
  }, []);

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
