/**
 * useOfflineCapabilities — honest, real feature-detection for offline support.
 *
 * The platform does not yet register a service worker (confirmed: no sw.js,
 * no VitePWA). Rather than fake an "offline ready" state, this hook reports the
 * true capability surface of the current browser/session so the UI can show an
 * honest "offline mode not yet enabled" state and accurate support badges.
 */
import { useMemo } from 'react';

export interface OfflineCapabilities {
  /** Browser exposes the Service Worker API. */
  serviceWorkerSupported: boolean;
  /** A service worker controller is actually active for this page. */
  serviceWorkerActive: boolean;
  /** Cache Storage API (caches.*) is available. */
  cacheStorageSupported: boolean;
  /** StorageManager.estimate() is available for a real usage gauge. */
  storageEstimateSupported: boolean;
  /** IndexedDB is available (for a future offline outbox). */
  indexedDbSupported: boolean;
  /**
   * True only when a real offline runtime is in place (SW controlling the page
   * AND cache storage available). Currently false until the SW ships.
   */
  offlineReady: boolean;
}

export function useOfflineCapabilities(): OfflineCapabilities {
  return useMemo<OfflineCapabilities>(() => {
    if (typeof navigator === 'undefined' || typeof window === 'undefined') {
      return {
        serviceWorkerSupported: false,
        serviceWorkerActive: false,
        cacheStorageSupported: false,
        storageEstimateSupported: false,
        indexedDbSupported: false,
        offlineReady: false,
      };
    }

    const serviceWorkerSupported = 'serviceWorker' in navigator;
    const serviceWorkerActive =
      serviceWorkerSupported && !!navigator.serviceWorker.controller;
    const cacheStorageSupported = 'caches' in window;
    const storageEstimateSupported =
      !!navigator.storage && typeof navigator.storage.estimate === 'function';
    const indexedDbSupported = 'indexedDB' in window;

    return {
      serviceWorkerSupported,
      serviceWorkerActive,
      cacheStorageSupported,
      storageEstimateSupported,
      indexedDbSupported,
      offlineReady: serviceWorkerActive && cacheStorageSupported,
    };
  }, []);
}
