/**
 * @imkon/ai — AI integration layer for IMKON.
 *
 * This package implements the "Rule of Three Paths":
 * 1. Primary: Grok API (xAI)
 * 2. Fallback: Anthropic Claude Sonnet 4.6
 * 3. Cache/Default: Redis cached response or pre-computed default
 *
 * All AI calls across web, mobile, and edge functions MUST go through
 * the LLM Router exported from this package. Direct API calls are forbidden.
 *
 * Modules:
 * - llm-router: Centralized AI call routing with fallback
 * - voice-nav: Voice command processing
 * - tts: Text-to-speech integration
 * - crisis-detection: Sentiment analysis for user safety
 */

export const AI_VERSION = '0.1.0';
