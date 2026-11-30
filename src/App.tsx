import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { InAppBrowserBanner } from './components/InAppBrowserBanner';
import { VideoUploader } from './components/VideoUploader';
import { ProcessingView } from './components/ProcessingView';
import { ResultView } from './components/ResultView';
import { TipsCard } from './components/TipsCard';
import { detectBrowser } from './utils/browserDetect';
import { optimizeIPhoneVideo } from './services/ffmpegService';
import { BrowserInfo, ConversionResult, ProcessingStage, LivePhotoMode } from './types';
import { AlertCircle, RotateCcw, ShieldCheck } from 'lucide-react';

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

  useEffect(() => {
    // Detect environment on client load
    const info = detectBrowser();
    setBrowserInfo(info);
  }, []);

  const handleStartConversion = async (
    file: File,
    resolution: '720p' | '1080p' = '720p',
    antiCompressEffect: boolean = true,
    speedMode: 'fast' | 'quality' = 'fast',
    livePhotoMode: LivePhotoMode = 'normal',
    isStaticImage: boolean = false,
    limitStatusDuration: boolean = false
  ) => {
    setStage('loading-engine');
    setProgress(5);
    setLogs([]);
    setErrorMessage(null);
    const startTime = Date.now();

    const addLog = (msg: string) => {
      setLogs((prev) => [...prev, msg]);
    };

    try {
      let modeName = 'Video Standar';
      if (isStaticImage) modeName = 'Foto ke Video Story HD';
      else if (livePhotoMode === 'boomerang') modeName = 'Live Photo Boomerang';
      else if (livePhotoMode === 'loop3x') modeName = 'Live Photo Loop 3x';

      addLog(`Memulai optimasi untuk: ${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB) [${modeName}, Target: ${resolution}, Mode: ${speedMode.toUpperCase()}${limitStatusDuration ? ', Max 30s' : ', Durasi Penuh'}]`);

      const output = await optimizeIPhoneVideo(file, {
        resolution,
        antiCompressEffect,
        speedMode,
        livePhotoMode,
        isStaticImage,
        limitStatusDuration,
        onProgress: (pct) => {
          setProgress(pct);
          if (pct >= 10 && pct < 30) setStage('reading-file');
          else if (pct >= 30 && pct < 90) setStage('encoding');
          else if (pct >= 90) setStage('exporting');
        },
        onLog: (msg) => {
          addLog(msg);
        },
      });

      const timeElapsed = (Date.now() - startTime) / 1000;

      setResult({
        blob: output.blob,
        file: output.file,
        url: output.url,
        originalSize: file.size,
        optimizedSize: output.blob.size,
        timeElapsedSeconds: timeElapsed,
        resolution,
        livePhotoMode,
        isStaticImage,
      });

      setStage('completed');
    } catch (err: any) {
      console.error('Proses encoding gagal:', err);
      setErrorMessage(
        err.message || 'Terjadi kesalahan saat memproses video. Pastikan RAM Safari cukup dan coba lagi.'
      );
      setStage('error');
    }
  };

  const handleReset = () => {
    if (result?.url) {
      URL.revokeObjectURL(result.url);
    }
    setResult(null);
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
