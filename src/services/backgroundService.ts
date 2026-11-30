/**
 * Background Execution & Keep-Alive Service for IPStory WA
 *
 * Combines 5 standard Web APIs to prevent mobile & desktop browsers from
 * suspending/throttling FFmpeg.wasm encoding when switching tabs or minimizing:
 * 1. Silent PCM Audio Loop (keeps browser WebProcess/tab active in background)
 * 2. Media Session API (shows live encoding progress on lock screen / notification shade)
 * 3. Screen Wake Lock API (prevents screen timeout & CPU sleep)
 * 4. Web Locks API (prevents Chromium Page Lifecycle tab discarding/freezing)
 * 5. Notification API + IndexedDB Auto-Restore (alerts on completion & survives tab reloads)
 */

import { ConversionResult } from '../types';

export interface BackgroundState {
  audioKeepAlive: boolean;
  wakeLockActive: boolean;
  webLockActive: boolean;
  notificationPermission: NotificationPermission | 'unsupported';
}

const DEFAULT_TITLE = 'IPStory WA - Optimalisasi Video iPhone & Live Photo ke WhatsApp Story';

let silentAudio: HTMLAudioElement | null = null;
let silentAudioUrl: string | null = null;
let wakeLockSentinel: any = null;
let releaseWebLock: (() => void) | null = null;
let isRunning = false;
let visibilityHandler: (() => void) | null = null;
let beforeUnloadHandler: ((e: BeforeUnloadEvent) => void) | null = null;

/**
 * Generate a tiny (~8 KB) 1-second silent 8-bit unsigned PCM WAV Blob.
 * Sample value 0x80 (128) is exact mathematical silence (zero DC offset, no click).
 */
function createSilentWavUrl(): string {
  const sampleRate = 8000;
  const numSamples = sampleRate; // 1 second
  const buffer = new ArrayBuffer(44 + numSamples);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true); // ByteRate
  view.setUint16(32, 1, true); // BlockAlign
  view.setUint16(34, 8, true); // 8-bit unsigned PCM
  writeString(36, 'data');
  view.setUint32(40, numSamples, true);

  const samples = new Uint8Array(buffer, 44);
  samples.fill(128); // Pure silence for unsigned 8-bit PCM

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

/**
 * Update lock screen / notification tray media metadata
 */
function setMediaSessionMetadata(title: string, artist = 'IPStory WA • Berjalan di Latar Belakang') {
  try {
    if ('mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
      navigator.mediaSession.metadata = new MediaMetadata({
        title,
        artist,
        album: 'Optimasi Video Anti-Buram',
        artwork: [
          { src: '/logo.png', sizes: '512x512', type: 'image/png' },
        ],
      });
      navigator.mediaSession.playbackState = 'playing';
    }
  } catch {
    // Ignore if MediaSession is unavailable
  }
}

/**
 * Request Screen Wake Lock to prevent mobile display & CPU from sleeping
 */
async function acquireWakeLock(): Promise<boolean> {
  try {
    const nav = navigator as any;
    if (nav.wakeLock && typeof nav.wakeLock.request === 'function') {
      wakeLockSentinel = await nav.wakeLock.request('screen');
      return true;
    }
  } catch {
    // Ignore (e.g. Low Power Mode or unsupported browser)
  }
  return false;
}

/**
 * Request browser Notification permission (safe to call from user click)
 */
export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    if (Notification.permission === 'default') {
      return await Notification.requestPermission();
    }
    return Notification.permission;
  } catch {
    return 'denied';
  }
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

/**
 * Start all background keep-alive protections.
 * IMPORTANT: Call this synchronously inside the user's button click handler
 * BEFORE any `await` so iOS Safari and Android Chrome allow audio playback.
 */
export function startBackgroundKeepAlive(
  onStateChange?: (state: BackgroundState) => void
): BackgroundState {
  stopBackgroundKeepAlive();
  isRunning = true;

  const state: BackgroundState = {
    audioKeepAlive: false,
    wakeLockActive: false,
    webLockActive: false,
    notificationPermission: getNotificationPermission(),
  };

  const emit = () => onStateChange?.({ ...state });

  // 1. Silent Audio Loop (must start synchronously within click gesture)
  try {
    silentAudioUrl = createSilentWavUrl();
    silentAudio = new Audio(silentAudioUrl);
    silentAudio.loop = true;
    silentAudio.volume = 0.01; // Non-zero volume with silent PCM registers as active audio playback
    silentAudio.setAttribute('playsinline', 'true');
    const playPromise = silentAudio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          state.audioKeepAlive = true;
          setMediaSessionMetadata('Menyiapkan Optimasi Video...');
          emit();
        })
        .catch(() => {
          state.audioKeepAlive = false;
          emit();
        });
    } else {
      state.audioKeepAlive = true;
      setMediaSessionMetadata('Menyiapkan Optimasi Video...');
    }
  } catch {
    // Ignore audio failure
  }

  // 2. Screen Wake Lock + Auto Re-acquire on returning to tab
  acquireWakeLock().then((acquired) => {
    if (!isRunning) return;
    state.wakeLockActive = acquired;
    emit();
  });

  visibilityHandler = () => {
    if (!isRunning) return;
    if (document.visibilityState === 'visible') {
      // Re-acquire Wake Lock since browsers automatically release it when hidden
      acquireWakeLock().then((acquired) => {
        if (!isRunning) return;
        state.wakeLockActive = acquired;
        emit();
      });
      // Ensure silent audio resumes if OS paused it
      if (silentAudio && silentAudio.paused) {
        silentAudio.play().catch(() => {});
      }
    }
  };
  document.addEventListener('visibilitychange', visibilityHandler);

  // 3. Web Locks API (prevents Chrome/Edge/Android Chrome from discarding/freezing background tab)
  try {
    const nav = navigator as any;
    if (nav.locks && typeof nav.locks.request === 'function') {
      nav.locks
        .request('ipstory-wa-encoding-lock', () => {
          state.webLockActive = true;
          emit();
          return new Promise<void>((resolve) => {
            releaseWebLock = resolve;
          });
        })
        .catch(() => {});
    }
  } catch {
    // Ignore if Web Locks unsupported
  }

  // 4. Warn before closing/reloading tab mid-encoding
  beforeUnloadHandler = (e: BeforeUnloadEvent) => {
    if (!isRunning) return;
    e.preventDefault();
    e.returnValue = 'Video sedang diproses. Yakin ingin menutup halaman?';
  };
  window.addEventListener('beforeunload', beforeUnloadHandler);

  // 5. Dynamic Tab Title
  document.title = '[0%] Memproses... - IPStory WA';

  return state;
}

/**
 * Update dynamic tab title and lock screen Media Session with live percentage
 */
export function updateBackgroundProgress(progress: number, stageLabel?: string) {
  if (!isRunning) return;
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  document.title = `[${clamped}%] Mengoptimalkan... - IPStory WA`;
  setMediaSessionMetadata(
    `Mengoptimalkan Video (${clamped}%)`,
    stageLabel || 'IPStory WA • Berjalan di Latar Belakang'
  );
}

/**
 * Notify user when encoding completes (especially useful when app is in background)
 */
export function notifyBackgroundComplete(summaryText: string) {
  document.title = '✅ Selesai! - IPStory WA';

  // Vibrate gently on mobile if supported
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate([150, 80, 150]);
    }
  } catch {
    // Ignore
  }

  // Trigger native browser notification if granted and user is in another tab/app
  try {
    if (
      'Notification' in window &&
      Notification.permission === 'granted' &&
      document.hidden
    ) {
      const notification = new Notification('✅ Video IPStory WA Selesai!', {
        body: `${summaryText} Ketuk untuk langsung bagikan ke WhatsApp Story.`,
        icon: '/logo.png',
        badge: '/logo.png',
        tag: 'ipstory-wa-complete',
      });
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
  } catch {
    // Ignore notification errors on restricted mobile browsers
  }
}

/**
 * Cleanly release all background keep-alive resources
 */
export function stopBackgroundKeepAlive(restoreTitle = false) {
  isRunning = false;

  if (silentAudio) {
    try {
      silentAudio.pause();
      silentAudio.src = '';
    } catch {
      // Ignore
    }
    silentAudio = null;
  }

  if (silentAudioUrl) {
    try {
      URL.revokeObjectURL(silentAudioUrl);
    } catch {
      // Ignore
    }
    silentAudioUrl = null;
  }

  try {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = 'none';
      navigator.mediaSession.metadata = null;
    }
  } catch {
    // Ignore
  }

  if (wakeLockSentinel) {
    try {
      wakeLockSentinel.release?.();
    } catch {
      // Ignore
    }
    wakeLockSentinel = null;
  }

  if (releaseWebLock) {
    try {
      releaseWebLock();
    } catch {
      // Ignore
    }
    releaseWebLock = null;
  }

  if (visibilityHandler) {
    document.removeEventListener('visibilitychange', visibilityHandler);
    visibilityHandler = null;
  }

  if (beforeUnloadHandler) {
    window.removeEventListener('beforeunload', beforeUnloadHandler);
    beforeUnloadHandler = null;
  }

  if (restoreTitle) {
    document.title = DEFAULT_TITLE;
  }
}

// ============================================================================
// IndexedDB Auto-Persistence (Survives Mobile Browser Background Tab Reloads)
// ============================================================================

const DB_NAME = 'ipstory_wa_cache';
const STORE_NAME = 'results';
const LAST_KEY = 'last_conversion';

interface PersistedResult {
  blob: Blob;
  originalSize: number;
  optimizedSize: number;
  timeElapsedSeconds: number;
  resolution?: '720p' | '1080p';
  livePhotoMode?: 'normal' | 'boomerang' | 'loop3x';
  isStaticImage?: boolean;
  savedAt: number;
}

function openResultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB tidak didukung'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLastResultToDB(result: ConversionResult): Promise<void> {
  try {
    const db = await openResultDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const payload: PersistedResult = {
      blob: result.blob,
      originalSize: result.originalSize,
      optimizedSize: result.optimizedSize,
      timeElapsedSeconds: result.timeElapsedSeconds,
      resolution: result.resolution,
      livePhotoMode: result.livePhotoMode,
      isStaticImage: result.isStaticImage,
      savedAt: Date.now(),
    };
    store.put(payload, LAST_KEY);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Non-fatal: ignore if quota exceeded or private mode
  }
}

export async function loadLastResultFromDB(): Promise<ConversionResult | null> {
  try {
    const db = await openResultDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(LAST_KEY);
    const data = await new Promise<PersistedResult | undefined>((resolve, reject) => {
      req.onsuccess = () => resolve(req.result as PersistedResult | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (!data || !data.blob) return null;

    // Expire cached results older than 30 minutes
    if (Date.now() - data.savedAt > 30 * 60 * 1000) {
      await clearLastResultFromDB();
      return null;
    }

    const file = new File([data.blob], 'story-wa.mp4', { type: 'video/mp4' });
    const url = URL.createObjectURL(data.blob);
    return {
      blob: data.blob,
      file,
      url,
      originalSize: data.originalSize,
      optimizedSize: data.optimizedSize,
      timeElapsedSeconds: data.timeElapsedSeconds,
      resolution: data.resolution,
      livePhotoMode: data.livePhotoMode,
      isStaticImage: data.isStaticImage,
    };
  } catch {
    return null;
  }
}

export async function clearLastResultFromDB(): Promise<void> {
  try {
    const db = await openResultDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(LAST_KEY);
    await new Promise<void>((resolve) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    // Ignore
  }
}
