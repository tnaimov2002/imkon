/**
 * @imkon/voice-first — Voice-First Mode engine for IMKON platform
 *
 * Complete voice-first interaction system:
 * - SpeechToText (Web Speech API wrapper)
 * - TextToSpeech (multi-tier TTS)
 * - IntentClassifier (local rules + AI fallback)
 * - VoiceCommandBus (event-driven command dispatch)
 * - VoiceNavigator (React Router integration)
 * - VoiceFormFiller (sequential form filling)
 * - ContentReader (page read-aloud)
 * - NumberingSystem (click-by-number)
 * - ConfirmationManager (yes/no dialogue)
 * - ConversationMemory (multi-turn context)
 */

export * from './types';
export { SpeechToTextEngine, isSTTSupported } from './speech-to-text';
export { TextToSpeechEngine, isTTSSupported } from './text-to-speech';
export { VoiceCommandBus } from './command-bus';
export { IntentClassifier } from './intent-classifier';
export { VoiceNavigator } from './voice-navigator';
export { ConfirmationManager } from './confirmation-manager';
export { NumberingSystem } from './numbering-system';
export { ContentReader } from './content-reader';
export { VoiceFormFiller } from './voice-form-filler';
export { ConversationMemory } from './conversation-memory';
