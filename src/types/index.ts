export type ProcessingStage =
  | 'idle'
  | 'loading-engine'
  | 'reading-file'
  | 'encoding'
  | 'exporting'
  | 'completed'
  | 'error';

export type ResolutionTarget = '720p' | '1080p';
export type SpeedMode = 'fast' | 'quality';
export type LivePhotoMode = 'normal' | 'boomerang' | 'loop3x';
export type MediaType = 'video' | 'live-photo' | 'photo';

export interface VideoMeta {
  name: string;
  size: number;
  type: string;
  url: string;
  duration?: number;
  width?: number;
  height?: number;
  isImage?: boolean;
}

export interface ConversionResult {
  blob: Blob;
  file: File;
  url: string;
  originalSize: number;
  optimizedSize: number;
  durationSeconds?: number;
  timeElapsedSeconds: number;
  resolution?: ResolutionTarget;
  livePhotoMode?: LivePhotoMode;
  isStaticImage?: boolean;
}

export interface BrowserInfo {
  isIOS: boolean;
  isSafari: boolean;
  isInAppBrowser: boolean;
  inAppName: string | null;
  canShareFiles: boolean;
  hasWebShare: boolean;
}

export interface LogMessage {
  id: string;
  type: 'info' | 'progress' | 'error' | 'success';
  message: string;
  timestamp: string;
}
