/**
 * VoiceNavigator — Maps voice navigation intents to React Router paths
 *
 * Features:
 * - Route catalog with Uzbek aliases
 * - TTS page announcement after navigation
 * - History navigation (back/forward)
 * - Current location announcer
 */
import type { VoiceRoute } from './types';
import { IntentClassifier } from './intent-classifier';

export class VoiceNavigator {
  private classifier: IntentClassifier;
  private navigateFn: ((path: string) => void) | null = null;
  private goBackFn: (() => void) | null = null;
  private goForwardFn: (() => void) | null = null;
  private getCurrentPathFn: (() => string) | null = null;

  constructor() {
    this.classifier = new IntentClassifier();
  }

  /** Set the router navigation function (injected from React) */
  setNavigate(fn: (path: string) => void): void {
    this.navigateFn = fn;
  }

  /** Set back navigation function */
  setGoBack(fn: () => void): void {
    this.goBackFn = fn;
  }

  /** Set forward navigation function */
  setGoForward(fn: () => void): void {
    this.goForwardFn = fn;
  }

  /** Set current path getter */
  setGetCurrentPath(fn: () => string): void {
    this.getCurrentPathFn = fn;
  }

  /** Navigate to a path */
  navigate(target: string): { success: boolean; label: string } {
    if (target === 'back') {
      this.goBackFn?.();
      return { success: true, label: 'Orqaga qaytildi' };
    }

    if (target === 'forward') {
      this.goForwardFn?.();
      return { success: true, label: 'Oldinga o\'tildi' };
    }

    // Find route info for TTS announcement
    const routes = this.classifier.getRoutes();
    const route = routes.find((r) => r.path === target);

    if (this.navigateFn) {
      this.navigateFn(target);
      return {
        success: true,
        label: route ? `${route.emoji} ${route.label} sahifasiga o'tildi` : `${target} sahifasiga o'tildi`,
      };
    }

    return { success: false, label: 'Navigatsiya funksiyasi topilmadi' };
  }

  /** Announce current location */
  getCurrentLocation(): string {
    const path = this.getCurrentPathFn?.() ?? '/';
    const routes = this.classifier.getRoutes();
    const route = routes.find((r) => r.path === path);

    if (route) {
      return `Siz hozir ${route.emoji} ${route.label} sahifadasiz`;
    }

    return `Siz hozir ${path} sahifadasiz`;
  }

  /** Get all available routes for navigation */
  getAvailableRoutes(): VoiceRoute[] {
    return this.classifier.getRoutes();
  }
}
