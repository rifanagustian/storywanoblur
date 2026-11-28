import { BrowserInfo } from '../types';

export function detectBrowser(): BrowserInfo {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isIOS: false,
      isSafari: false,
      isInAppBrowser: false,
      inAppName: null,
      canShareFiles: false,
      hasWebShare: false,
    };
  }

  const ua = navigator.userAgent || navigator.vendor || (window as unknown as { opera?: string }).opera || '';

  // Check iOS (iPhone, iPad, iPod, or iPadOS simulating Mac)
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // In-app browsers commonly used in Indonesia / worldwide
  let isInAppBrowser = false;
  let inAppName: string | null = null;

  if (/Instagram/i.test(ua)) {
    isInAppBrowser = true;
    inAppName = 'Instagram';
  } else if (/TikTok|musical_ly|ByteLocale/i.test(ua)) {
    isInAppBrowser = true;
    inAppName = 'TikTok';
  } else if (/FBAN|FBAV|FB_IAB/i.test(ua)) {
    isInAppBrowser = true;
    inAppName = 'Facebook';
  } else if (/WhatsApp/i.test(ua)) {
    isInAppBrowser = true;
    inAppName = 'WhatsApp';
  } else if (/Line\//i.test(ua)) {
    isInAppBrowser = true;
    inAppName = 'LINE';
  } else if (/Twitter|X-Mobile/i.test(ua)) {
    isInAppBrowser = true;
    inAppName = 'X / Twitter';
  } else if (/MicroMessenger/i.test(ua)) {
    isInAppBrowser = true;
    inAppName = 'WeChat';
  }

  // Pure Safari detection
  const isSafari =
    isIOS &&
    /Safari/i.test(ua) &&
    !/Chrome|CriOS|FxiOS|EdgiOS|OPiOS|mercury/i.test(ua) &&
    !isInAppBrowser;

  const hasWebShare = typeof navigator.share === 'function';

  // Check if navigator.canShare can share files
  let canShareFiles = false;
  if (hasWebShare && typeof navigator.canShare === 'function') {
    try {
      const testFile = new File(['test'], 'test.mp4', { type: 'video/mp4' });
      canShareFiles = navigator.canShare({ files: [testFile] });
    } catch {
      canShareFiles = false;
    }
  }

  return {
    isIOS,
    isSafari,
    isInAppBrowser,
    inAppName,
    canShareFiles,
    hasWebShare,
  };
}
