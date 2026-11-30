import React, { useState, useEffect } from 'react';
import {
  Loader2,
  Terminal,
  CheckCircle2,
  Cpu,
  Video,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Bell,
  BellRing,
  Radio,
  Sun,
} from 'lucide-react';
import { ProcessingStage } from '../types';
import { BackgroundState } from '../services/backgroundService';

interface ProcessingViewProps {
  progress: number;
  stage: ProcessingStage;
  logs: string[];
  startTime: number;
  resolution?: '720p' | '1080p';
  backgroundState: BackgroundState;
  onEnableNotifications: () => void;
}

export const ProcessingView: React.FC<ProcessingViewProps> = ({
  progress,
  stage,
  logs,
  startTime,
  resolution = '720p',
  backgroundState,
  onEnableNotifications,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [showLogs, setShowLogs] = useState(false);

  // Accurate elapsed timer that stays synced even when browser is in background
  useEffect(() => {
    const syncElapsed = () => {
      setSeconds(Math.max(0, Math.floor((Date.now() - startTime) / 1000)));
    };

    syncElapsed();
    const timer = setInterval(syncElapsed, 1000);
    document.addEventListener('visibilitychange', syncElapsed);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', syncElapsed);
    };
  }, [startTime]);

  const resLabel = resolution.toUpperCase();

  const getStageTitle = () => {
    switch (stage) {
      case 'loading-engine':
        return 'Memuat Engine FFmpeg WebAssembly...';
      case 'reading-file':
        return 'Membaca data media ke RAM lokal...';
      case 'encoding':
        return `Mengonversi ke ${resLabel} 30fps SDR Anti-Buram...`;
      case 'exporting':
        return 'Memfinalisasi container MP4 (FastStart)...';
      default:
        return 'Memproses video...';
    }
  };

  const isBgKeepAliveReady =
    backgroundState.audioKeepAlive || backgroundState.webLockActive;

  return (
    <div className="w-full rounded-3xl bg-[#111B21] border border-[#2A3942] p-6 sm:p-8 shadow-2xl space-y-5 animate-in fade-in duration-300">
      {/* Header with spinner and timer */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#1F2C34] border border-[#2A3942] flex items-center justify-center text-[#25D366] shrink-0">
            <Loader2 className="w-5 h-5 animate-spin text-[#25D366]" />
          </div>
          <div className="text-left">
            <h3 className="text-base font-bold text-white tracking-wide">
              Sedang Mengoptimalkan
            </h3>
            <p className="text-xs text-[#25D366] font-medium">
              Mode latar belakang aktif — boleh pindah tab
            </p>
          </div>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-[#1F2C34] border border-[#2A3942] text-xs font-mono text-slate-300 shrink-0">
          Waktu: <span className="text-[#25D366] font-bold">{seconds}s</span>
        </div>
      </div>

      {/* Main Progress Bar & Percentage */}
      <div className="space-y-2">
        <div className="flex items-end justify-between">
          <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5 text-left">
            <Sparkles className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
            <span>{getStageTitle()}</span>
          </span>
          <span className="text-2xl font-black font-mono text-[#25D366]">
            {progress}%
          </span>
        </div>

        <div className="w-full h-3.5 bg-[#1F2C34] rounded-full overflow-hidden p-0.5 border border-[#2A3942]">
          <div
            className="h-full bg-gradient-to-r from-[#128C7E] via-[#25D366] to-[#00A884] rounded-full transition-all duration-300 shadow-sm"
            style={{ width: `${Math.max(5, progress)}%` }}
          />
        </div>
      </div>

      {/* Background Mode Status Banner */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-[#1F2C34] to-teal-950/50 border border-[#25D366]/30 text-left space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#25D366] animate-pulse shrink-0" />
            <span className="text-xs font-bold text-white">
              Proteksi Latar Belakang (Background Mode)
            </span>
          </div>
          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/40">
            AKTIF
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[10px]">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border ${
              isBgKeepAliveReady
                ? 'bg-emerald-950/60 border-[#25D366]/40 text-[#25D366]'
                : 'bg-[#111B21] border-[#2A3942] text-slate-400'
            }`}
          >
            <Radio className="w-3 h-3" />
            {isBgKeepAliveReady ? 'Background Keep-Alive ✓' : 'Web Worker Aktif ✓'}
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border ${
              backgroundState.wakeLockActive
                ? 'bg-emerald-950/60 border-[#25D366]/40 text-[#25D366]'
                : 'bg-[#111B21] border-[#2A3942] text-slate-400'
            }`}
          >
            <Sun className="w-3 h-3" />
            {backgroundState.wakeLockActive ? 'Layar Tetap Aktif ✓' : 'Auto-Simpan Hasil ✓'}
          </span>

          {backgroundState.notificationPermission === 'granted' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border bg-emerald-950/60 border-[#25D366]/40 text-[#25D366]">
              <BellRing className="w-3 h-3" />
              Notifikasi Selesai ✓
            </span>
          )}
        </div>

        <p className="text-[11px] text-slate-300 leading-relaxed">
          Anda bisa berpindah tab sementara proses berjalan. Hasil video juga otomatis disimpan di memori lokal browser agar tidak hilang jika tab dimuat ulang.
        </p>

        {backgroundState.notificationPermission === 'default' && (
          <button
            type="button"
            onClick={onEnableNotifications}
            className="w-full py-2 px-3 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#25D366] text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Aktifkan Notifikasi Saat Selesai</span>
          </button>
        )}
      </div>

      {/* Pipeline Stage Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        <div
          className={`p-3 rounded-2xl border text-xs transition-all ${
            progress > 10
              ? 'bg-[#1F2C34] border-[#25D366]/40 text-slate-200'
              : 'bg-[#111B21]/60 border-[#222E35] text-slate-500'
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            <Cpu className="w-4 h-4 text-[#25D366]" />
            <span className="font-bold">1. Engine RAM</span>
          </div>
          <p className="text-[11px] text-slate-400">Web Worker Lokal</p>
        </div>

        <div
          className={`p-3 rounded-2xl border text-xs transition-all ${
            progress > 25
              ? 'bg-[#1F2C34] border-[#25D366]/40 text-slate-200'
              : 'bg-[#111B21]/60 border-[#222E35] text-slate-500'
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="font-bold">2. Tone Mapping</span>
          </div>
          <p className="text-[11px] text-slate-400">HDR ke SDR BT.709</p>
        </div>

        <div
          className={`p-3 rounded-2xl border text-xs transition-all ${
            progress > 40
              ? 'bg-[#1F2C34] border-[#25D366]/40 text-slate-200'
              : 'bg-[#111B21]/60 border-[#222E35] text-slate-500'
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            <Video className="w-4 h-4 text-[#25D366]" />
            <span className="font-bold">3. Encode {resLabel}</span>
          </div>
          <p className="text-[11px] text-slate-400">H.264 High 30fps</p>
        </div>

        <div
          className={`p-3 rounded-2xl border text-xs transition-all ${
            progress >= 95
              ? 'bg-[#1F2C34] border-[#25D366]/40 text-slate-200'
              : 'bg-[#111B21]/60 border-[#222E35] text-slate-500'
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle2 className="w-4 h-4 text-[#25D366]" />
            <span className="font-bold">4. FastStart MP4</span>
          </div>
          <p className="text-[11px] text-slate-400">Siap Direct Share</p>
        </div>
      </div>

      {/* Terminal / Live Logs Toggle */}
      <div className="pt-1">
        <button
          onClick={() => setShowLogs(!showLogs)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#1F2C34]/50 hover:bg-[#1F2C34] text-xs text-slate-400 hover:text-slate-200 transition-colors border border-[#2A3942]"
        >
          <span className="flex items-center gap-2 font-mono">
            <Terminal className="w-3.5 h-3.5 text-[#25D366]" />
            <span>Lihat Log Proses Engine ({logs.length} baris)</span>
          </span>
          {showLogs ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showLogs && (
          <div className="mt-2 p-3 bg-black/80 border border-[#2A3942] rounded-xl font-mono text-[11px] text-slate-300 max-h-40 overflow-y-auto space-y-1 text-left">
            {logs.length === 0 ? (
              <p className="text-slate-500 italic">Menunggu log engine...</p>
            ) : (
              logs.slice(-20).map((log, idx) => (
                <div key={idx} className="leading-tight text-slate-300/90 break-all">
                  <span className="text-[#25D366] mr-1.5">&gt;</span>
                  {log}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
