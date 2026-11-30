import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { InAppBrowserBanner } from './components/InAppBrowserBanner';
import { VideoUploader } from './components/VideoUploader';
import { ProcessingView } from './components/ProcessingView';
import { ResultView } from './components/ResultView';
import { TipsCard } from './components/TipsCard';
import { detectBrowser } from './utils/browserDetect';
import { optimizeIPhoneVideo } from './services/ffmpegService';
import {
  startBackgroundKeepAlive,
  updateBackgroundProgress,
  notifyBackgroundComplete,
  stopBackgroundKeepAlive,
  requestNotificationPermission,
  getNotificationPermission,
  saveLastResultToDB,
  loadLastResultFromDB,
  clearLastResultFromDB,
  BackgroundState,
} from './services/backgroundService';
import { BrowserInfo, ConversionResult, ProcessingStage, LivePhotoMode } from './types';
import { AlertCircle, RotateCcw, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const App: React.FC = () => {
  const [browserInfo, setBrowserInfo] = useState<BrowserInfo>({
    isIOS: false,
    isSafari: false,
    isInAppBrowser: false,
    inAppName: null,
    canShareFiles: false,
    hasWebShare: false,
  });

  const [stage, setStage] = useState<ProcessingStage>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [processingStartTime, setProcessingStartTime] = useState<number>(Date.now());
  const [targetResolution, setTargetResolution] = useState<'720p' | '1080p'>('720p');
  const [restoredFromCache, setRestoredFromCache] = useState<boolean>(false);
  const [backgroundState, setBackgroundState] = useState<BackgroundState>({
    audioKeepAlive: false,
    wakeLockActive: false,
    webLockActive: false,
    notificationPermission: getNotificationPermission(),
  });

  useEffect(() => {
    // Detect environment on client load
    const info = detectBrowser();
    setBrowserInfo(info);

    // Restore completed video from IndexedDB if browser reloaded tab in background
    let active = true;
    loadLastResultFromDB().then((cached) => {
      if (active && cached) {
        setResult(cached);
        setStage('completed');
        setRestoredFromCache(true);
      }
    });

    return () => {
      active = false;
      stopBackgroundKeepAlive(true);
    };
  }, []);

  const handleEnableNotifications = async () => {
    const perm = await requestNotificationPermission();
    setBackgroundState((prev) => ({
      ...prev,
      notificationPermission: perm,
    }));
  };

  const handleStartConversion = async (
    file: File,
    resolution: '720p' | '1080p' = '720p',
    antiCompressEffect: boolean = true,
    speedMode: 'fast' | 'quality' = 'fast',
    livePhotoMode: LivePhotoMode = 'normal',
    isStaticImage: boolean = false,
    limitStatusDuration: boolean = false
  ) => {
    // IMPORTANT: Activate Background Keep-Alive synchronously inside the click gesture
    // before any await so mobile browsers permit silent audio playback & wake lock!
    const initialBgState = startBackgroundKeepAlive((updated) => {
      setBackgroundState(updated);
    });
    setBackgroundState(initialBgState);

    const startTime = Date.now();
    setProcessingStartTime(startTime);
    setTargetResolution(resolution);
    setRestoredFromCache(false);
    setStage('loading-engine');
    setProgress(5);
    setLogs([]);
    setErrorMessage(null);

    // Clear old cached video from IndexedDB
    clearLastResultFromDB();

    const addLog = (msg: string) => {
      setLogs((prev) => [...prev, msg]);
    };

    try {
      let modeName = 'Video Standar';
      if (isStaticImage) modeName = 'Foto ke Video Story HD';
      else if (livePhotoMode === 'boomerang') modeName = 'Live Photo Boomerang';
      else if (livePhotoMode === 'loop3x') modeName = 'Live Photo Loop 3x';

      addLog(
        `Memulai optimasi untuk: ${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB) [${modeName}, Target: ${resolution}, Mode: ${speedMode.toUpperCase()}${limitStatusDuration ? ', Max 30s' : ', Durasi Penuh'}]`
      );
      addLog('Mode Latar Belakang (Background Keep-Alive + Wake Lock) diaktifkan.');

      const output = await optimizeIPhoneVideo(file, {
        resolution,
        antiCompressEffect,
        speedMode,
        livePhotoMode,
        isStaticImage,
        limitStatusDuration,
        onProgress: (pct) => {
          setProgress(pct);
          let label = 'Memproses Video...';
          if (pct >= 10 && pct < 30) {
            setStage('reading-file');
            label = 'Membaca Data Video...';
          } else if (pct >= 30 && pct < 90) {
            setStage('encoding');
            label = `Encoding ${resolution.toUpperCase()} Anti-Buram...`;
          } else if (pct >= 90) {
            setStage('exporting');
            label = 'Finalisasi MP4 FastStart...';
          }
          updateBackgroundProgress(pct, label);
        },
        onLog: (msg) => {
          addLog(msg);
        },
      });

      const timeElapsed = (Date.now() - startTime) / 1000;

      const finalResult: ConversionResult = {
        blob: output.blob,
        file: output.file,
        url: output.url,
        originalSize: file.size,
        optimizedSize: output.blob.size,
        timeElapsedSeconds: timeElapsed,
        resolution,
        livePhotoMode,
        isStaticImage,
      };

      // Save to IndexedDB so result survives if OS refreshes background tab
      await saveLastResultToDB(finalResult);

      setResult(finalResult);
      setStage('completed');

      const finalMB = (output.blob.size / (1024 * 1024)).toFixed(2);
      notifyBackgroundComplete(`Ukuran hasil: ${finalMB} MB (${resolution.toUpperCase()}).`);
      stopBackgroundKeepAlive(false);
    } catch (err: any) {
      console.error('Proses encoding gagal:', err);
      stopBackgroundKeepAlive(true);
      setErrorMessage(
        err.message || 'Terjadi kesalahan saat memproses video. Pastikan RAM browser cukup dan coba lagi.'
      );
      setStage('error');
    }
  };

  const handleReset = () => {
    stopBackgroundKeepAlive(true);
    clearLastResultFromDB();
    if (result?.url) {
      URL.revokeObjectURL(result.url);
    }
    setResult(null);
    setRestoredFromCache(false);
    setStage('idle');
    setProgress(0);
    setLogs([]);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-[#0B141A] text-slate-100 flex flex-col items-center justify-between px-3 sm:px-6 py-4 safe-pb safe-pt">
      {/* Container limited to smartphone width for true mobile-first feel */}
      <div className="w-full max-w-md mx-auto space-y-4">
        {/* In-App Browser Warning Alert */}
        <InAppBrowserBanner browserInfo={browserInfo} />

        {/* Application Header */}
        <Header isIOS={browserInfo.isIOS} canShare={browserInfo.canShareFiles} />

        {/* Restored from background cache notice */}
        {restoredFromCache && stage === 'completed' && (
          <div className="p-3 rounded-2xl bg-emerald-950/50 border border-[#25D366]/40 flex items-center gap-2.5 text-xs text-emerald-200 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-[#25D366] shrink-0" />
            <span>
              Hasil optimasi sebelumnya otomatis dipulihkan dari memori lokal setelah halaman berjalan di latar belakang!
            </span>
          </div>
        )}

        {/* Dynamic Workflow View */}
        <main className="w-full">
          {stage === 'idle' && (
            <VideoUploader
              onVideoSelected={handleStartConversion}
              isProcessing={false}
            />
          )}

          {(stage === 'loading-engine' ||
            stage === 'reading-file' ||
            stage === 'encoding' ||
            stage === 'exporting') && (
            <ProcessingView
              progress={progress}
              stage={stage}
              logs={logs}
              startTime={processingStartTime}
              resolution={targetResolution}
              backgroundState={backgroundState}
              onEnableNotifications={handleEnableNotifications}
            />
          )}

          {stage === 'completed' && result && (
            <ResultView
              result={result}
              browserInfo={browserInfo}
              onReset={handleReset}
            />
          )}

          {stage === 'error' && (
            <div className="rounded-3xl bg-[#111B21] border border-red-500/30 p-6 text-center space-y-4 shadow-2xl animate-in fade-in">
              <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 mx-auto flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Gagal Memproses Video</h3>
                <p className="text-xs text-red-200/90 leading-relaxed">
                  {errorMessage}
                </p>
              </div>

              <button
                onClick={handleReset}
                className="w-full py-3 px-4 rounded-xl bg-[#1F2C34] hover:bg-[#2A3942] text-xs font-bold text-white flex items-center justify-center gap-2 border border-[#2A3942] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Coba Lagi / Pilih Video Lain</span>
              </button>
            </div>
          )}
        </main>

        {/* Technical Explanations & FAQ Card */}
        <TipsCard />

        {/* Privacy & Safe Guarantee Footer */}
        <footer className="text-center pt-2 pb-4 text-[11px] text-slate-500 space-y-1.5">
          <div className="flex items-center justify-center gap-1.5 text-slate-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-[#25D366]" />
            <span>100% Client-Side Privacy: Video tidak pernah diunggah ke server</span>
          </div>
          <p className="text-slate-400">
            © 2026 <strong className="text-slate-300">IPStory WA</strong>. Hak cipta dilindungi atas nama{' '}
            <a
              href="https://www.rfdeveloper.cloud"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#25D366] hover:text-[#00A884] font-bold underline underline-offset-2 transition-colors"
            >
              rfdeveloper
            </a>
          </p>
          <p className="text-[10px] text-slate-500">
            <a
              href="https://www.rfdeveloper.cloud"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-400 transition-colors"
            >
              www.rfdeveloper.cloud
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;
