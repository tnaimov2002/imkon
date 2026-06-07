/**
 * @imkon/voice-first — Core type definitions
 *
 * All types are strict — no `any` usage.
 */

/* ── Voice Intent (output of classification) ── */

export interface VoiceIntent {
  /** The classified intent category */
  intent: VoiceIntentType;
  /** Target path, element, or value */
  target: string | null;
  /** Confidence score 0.0 — 1.0 */
  confidence: number;
  /** Additional parameters extracted from speech */
  parameters: Record<string, string | number | boolean>;
  /** Whether the system needs to ask a clarifying question */
  clarification_needed: boolean;
  /** The clarifying question to ask (Uzbek) */
  clarification_question: string | null;
  /** Top alternatives when disambiguation needed */
  disambiguation_options: string[];
}

export type VoiceIntentType =
  | 'navigate'
  | 'click_element'
  | 'click_number'
  | 'read_aloud'
  | 'read_pause'
  | 'read_resume'
  | 'read_faster'
  | 'read_slower'
  | 'read_repeat'
  | 'form_fill'
  | 'form_next'
  | 'form_prev'
  | 'form_submit'
  | 'form_clear'
  | 'search'
  | 'filter'
  | 'number_elements'
  | 'read_links'
  | 'help'
  | 'where_am_i'
  | 'confirm_yes'
  | 'confirm_no'
  | 'stop_voice'
  | 'sign_out'
  | 'ai_chat'
  | 'unknown';

/* ── Registered Voice Command ── */

export interface VoiceCommand {
  /** Unique command ID */
  id: string;
  /** Uzbek patterns that trigger this command (lowercase) */
  patterns: string[];
  /** Keywords that partially match (fuzzy) */
  keywords: string[];
  /** Intent type this command maps to */
  intentType: VoiceIntentType;
  /** Default target (path, element selector, etc.) */
  defaultTarget: string | null;
  /** Route patterns where this command is active. Empty = global */
  activeRoutes: string[];
  /** Human-readable description for help panel */
  description: string;
  /** Emoji icon for help panel */
  emoji: string;
  /** Category for grouping in help */
  category: VoiceCommandCategory;
  /** Priority — higher = preferred when ambiguous */
  priority: number;
  /** Optional action callback (used by useVoiceCommands hook) */
  action?: (intent: { target: string | null; parameters: Record<string, string | number | boolean> }) => void;
  /** Route scope assigned by useVoiceCommands */
  routeScope?: string;
}

export type VoiceCommandCategory =
  | 'navigation'
  | 'content'
  | 'forms'
  | 'system'
  | 'search'
  | 'ai';

/* ── Speech-to-Text ── */

export interface STTResult {
  /** Transcribed text */
  transcript: string;
  /** Confidence 0.0-1.0 */
  confidence: number;
  /** Whether this is a final or interim result */
  isFinal: boolean;
  /** ISO language detected */
  language: string;
}

export type STTStatus = 'idle' | 'listening' | 'processing' | 'error' | 'not_supported';

export interface STTEvents {
  onResult: (result: STTResult) => void;
  onInterim: (transcript: string) => void;
  onError: (error: STTError) => void;
  onStatusChange: (status: STTStatus) => void;
}

export interface STTError {
  code: 'not_allowed' | 'no_speech' | 'audio_capture' | 'network' | 'not_supported' | 'aborted';
  message: string;
}

/* ── Text-to-Speech ── */

export type TTSTier = 'browser' | 'coqui' | 'elevenlabs';

export type VoicePersonality = 'malika' | 'botir' | 'gulnora' | 'shavkat' | 'neutral';

export interface TTSOptions {
  /** Speech rate multiplier (0.5 - 2.0) */
  rate: number;
  /** Pitch multiplier (0.5 - 2.0) */
  pitch: number;
  /** Volume (0.0 - 1.0) */
  volume: number;
  /** Voice personality name */
  personality: VoicePersonality;
  /** TTS engine tier */
  tier: TTSTier;
  /** Language code */
  language: string;
  /** Whether to interrupt current speech */
  interrupt: boolean;
}

export type TTSStatus = 'idle' | 'speaking' | 'paused' | 'loading';

/* ── Voice Session ── */

export interface VoiceSession {
  id: string;
  userId: string | null;
  startedAt: Date;
  endedAt: Date | null;
  commandsCount: number;
  successfulIntents: number;
  failedIntents: number;
  avgConfidence: number;
  language: string;
  ttsTier: TTSTier;
  voicePersonality: VoicePersonality;
}

/* ── Voice Command Log Entry ── */

export interface VoiceCommandLog {
  id: string;
  sessionId: string;
  userId: string | null;
  transcript: string;
  detectedIntent: VoiceIntentType | null;
  confidence: number;
  targetUrl: string | null;
  parameters: Record<string, string | number | boolean>;
  executionSuccess: boolean;
  executionError: string | null;
  latencyMs: number;
  createdAt: Date;
}

/* ── Voice Preferences (stored in accessibility prefs) ── */

export interface VoicePreferences {
  voiceFirstEnabled: boolean;
  wakeWordEnabled: boolean;
  personality: VoicePersonality;
  speechRate: number;
  ttsTier: TTSTier;
  confirmActions: boolean;
  trainingCompleted: boolean;
}

export const DEFAULT_VOICE_PREFS: VoicePreferences = {
  voiceFirstEnabled: false,
  wakeWordEnabled: false,
  personality: 'malika',
  speechRate: 1.0,
  ttsTier: 'browser',
  confirmActions: true,
  trainingCompleted: false,
};

/* ── Voice-First Provider State ── */

export interface VoiceFirstState {
  /** Whether voice-first mode is globally enabled */
  isEnabled: boolean;
  /** Whether actively listening for commands */
  isListening: boolean;
  /** Current interim transcript being spoken */
  currentTranscript: string;
  /** Last processed command text */
  lastCommand: string;
  /** Last intent result */
  lastIntent: VoiceIntent | null;
  /** STT engine status */
  sttStatus: STTStatus;
  /** TTS engine status */
  ttsStatus: TTSStatus;
  /** Whether numbering overlay is visible */
  numberingActive: boolean;
  /** Whether help panel is open */
  helpPanelOpen: boolean;
  /** Whether activation wizard is showing */
  activationFlowOpen: boolean;
  /** Whether confirmation dialog is pending */
  confirmationPending: boolean;
  /** Confirmation prompt text */
  confirmationPrompt: string;
  /** Current voice session */
  session: VoiceSession | null;
  /** Voice preferences */
  preferences: VoicePreferences;
  /** Error message to display */
  error: string | null;
}

/* ── Route catalog entry ── */

export interface VoiceRoute {
  path: string;
  aliases: string[];
  label: string;
  emoji: string;
}

/* ── Numbered element ── */

export interface NumberedElement {
  number: number;
  element: HTMLElement;
  rect: DOMRect;
  label: string;
}

/* ── Form field for voice filling ── */

export interface VoiceFormField {
  element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
  label: string;
  type: string;
  required: boolean;
  index: number;
}

/* ── Content reading state ── */

export interface ContentReadingState {
  isReading: boolean;
  paragraphs: string[];
  currentIndex: number;
  rate: number;
}
