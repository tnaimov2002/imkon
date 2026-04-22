/**
 * ContentReader — Reads page content aloud via TTS
 *
 * Features:
 * - Intelligent content extraction (skips nav, headers, footers)
 * - Paragraph-by-paragraph reading with pause/resume
 * - Speed control mid-reading
 * - Visual highlight of current paragraph
 */
import type { ContentReadingState, TTSOptions } from './types';
import { TextToSpeechEngine } from './text-to-speech';

/** Elements to skip when extracting content */
const SKIP_SELECTORS = [
  'nav', 'header', 'footer', '[role="navigation"]',
  '[role="banner"]', '[role="contentinfo"]',
  '[aria-hidden="true"]', '.skip-voice-reading',
  'script', 'style', 'noscript',
];

export class ContentReader {
  private tts: TextToSpeechEngine;
  private state: ContentReadingState = {
    isReading: false,
    paragraphs: [],
    currentIndex: 0,
    rate: 1.0,
  };
  private onStateChangeCallback: ((state: ContentReadingState) => void) | null = null;
  private abortController: AbortController | null = null;

  constructor(tts: TextToSpeechEngine) {
    this.tts = tts;
  }

  /** Current reading state */
  get currentState(): ContentReadingState {
    return { ...this.state };
  }

  /** Listen for state changes */
  onStateChange(callback: (state: ContentReadingState) => void): void {
    this.onStateChangeCallback = callback;
  }

  /** Start reading the main content of the page */
  async startReading(options?: Partial<TTSOptions>): Promise<void> {
    this.stop();

    const paragraphs = this.extractContent();
    if (paragraphs.length === 0) {
      await this.tts.speak('Sahifada o\'qish uchun matn topilmadi.', {
        ...options,
        interrupt: true,
      });
      return;
    }

    this.state = {
      isReading: true,
      paragraphs,
      currentIndex: 0,
      rate: options?.rate ?? 1.0,
    };
    this.emitState();

    this.abortController = new AbortController();
    await this.readFromIndex(0, options);
  }

  /** Pause reading */
  pause(): void {
    this.tts.pause();
    this.state = { ...this.state, isReading: false };
    this.emitState();
  }

  /** Resume reading */
  resume(): void {
    if (this.state.paragraphs.length > 0) {
      this.tts.resume();
      this.state = { ...this.state, isReading: true };
      this.emitState();
    }
  }

  /** Stop reading entirely */
  stop(): void {
    this.abortController?.abort();
    this.abortController = null;
    this.tts.stop();
    this.unhighlightAll();
    this.state = { isReading: false, paragraphs: [], currentIndex: 0, rate: 1.0 };
    this.emitState();
  }

  /** Read faster */
  faster(): void {
    this.state.rate = Math.min(2.0, this.state.rate + 0.25);
    this.tts.setDefaults({ rate: this.state.rate });
    this.emitState();
  }

  /** Read slower */
  slower(): void {
    this.state.rate = Math.max(0.5, this.state.rate - 0.25);
    this.tts.setDefaults({ rate: this.state.rate });
    this.emitState();
  }

  /** Repeat current paragraph */
  async repeat(options?: Partial<TTSOptions>): Promise<void> {
    if (this.state.paragraphs.length === 0) return;
    this.tts.stop();
    await this.readFromIndex(this.state.currentIndex, options);
  }

  /** Skip to next paragraph */
  async next(options?: Partial<TTSOptions>): Promise<void> {
    if (this.state.currentIndex < this.state.paragraphs.length - 1) {
      this.tts.stop();
      await this.readFromIndex(this.state.currentIndex + 1, options);
    }
  }

  /** Go to previous paragraph */
  async previous(options?: Partial<TTSOptions>): Promise<void> {
    if (this.state.currentIndex > 0) {
      this.tts.stop();
      await this.readFromIndex(this.state.currentIndex - 1, options);
    }
  }

  /** Destroy reader */
  destroy(): void {
    this.stop();
    this.onStateChangeCallback = null;
  }

  /* ── Private ── */

  private extractContent(): string[] {
    const mainContent = document.querySelector('#main-content, [role="main"], main');
    const container = mainContent ?? document.body;

    const skipSet = new Set<Element>();
    for (const sel of SKIP_SELECTORS) {
      container.querySelectorAll(sel).forEach((el) => skipSet.add(el));
    }

    const paragraphs: string[] = [];
    const walker = document.createTreeWalker(
      container,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          // Skip nodes inside excluded elements
          let parent = node.parentElement;
          while (parent && parent !== container) {
            if (skipSet.has(parent)) return NodeFilter.FILTER_REJECT;
            parent = parent.parentElement;
          }
          const text = node.textContent?.trim();
          if (!text || text.length < 2) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );

    let currentParagraph = '';
    let currentBlockParent: Element | null = null;

    while (walker.nextNode()) {
      const node = walker.currentNode;
      const blockParent = this.findBlockParent(node);

      if (blockParent !== currentBlockParent) {
        if (currentParagraph.trim()) {
          paragraphs.push(currentParagraph.trim());
        }
        currentParagraph = node.textContent?.trim() ?? '';
        currentBlockParent = blockParent;
      } else {
        currentParagraph += ' ' + (node.textContent?.trim() ?? '');
      }
    }

    if (currentParagraph.trim()) {
      paragraphs.push(currentParagraph.trim());
    }

    return paragraphs.filter((p) => p.length > 3);
  }

  private findBlockParent(node: Node): Element | null {
    const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
      'LI', 'ARTICLE', 'SECTION', 'BLOCKQUOTE', 'TD', 'TH', 'DD', 'DT',
      'FIGCAPTION', 'SUMMARY']);

    let parent = node.parentElement;
    while (parent) {
      if (BLOCK_TAGS.has(parent.tagName)) return parent;
      parent = parent.parentElement;
    }
    return null;
  }

  private async readFromIndex(startIndex: number, options?: Partial<TTSOptions>): Promise<void> {
    const signal = this.abortController?.signal;

    for (let i = startIndex; i < this.state.paragraphs.length; i++) {
      if (signal?.aborted) break;

      this.state.currentIndex = i;
      this.state.isReading = true;
      this.emitState();

      // Highlight current paragraph (visual feedback)
      this.highlightParagraph(i);

      const paragraph = this.state.paragraphs[i];
      if (!paragraph) continue;

      await this.tts.speak(paragraph, {
        rate: this.state.rate,
        ...options,
      });

      if (signal?.aborted) break;
    }

    if (!signal?.aborted) {
      this.unhighlightAll();
      this.state.isReading = false;
      this.emitState();
    }
  }

  private highlightParagraph(_index: number): void {
    // Visual highlighting handled by the React overlay component
    // using state.currentIndex — this is a no-op in the engine
  }

  private unhighlightAll(): void {
    // Clear any highlighting — handled by React component
  }

  private emitState(): void {
    this.onStateChangeCallback?.({ ...this.state });
  }
}
