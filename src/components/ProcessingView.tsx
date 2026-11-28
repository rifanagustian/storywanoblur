import React, { useState, useEffect } from 'react';
import { Loader2, Terminal, CheckCircle2, Cpu, Video, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { ProcessingStage } from '../types';

interface ProcessingViewProps {
  progress: number;
  stage: ProcessingStage;
  logs: string[];
}

export const ProcessingView: React.FC<ProcessingViewProps> = ({
  progress,
  stage,
  logs,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [showLogs, setShowLogs] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getStageTitle = () => {
    switch (stage) {
      case 'loading-engine':
        return 'Memuat Engine FFmpeg Single-Threaded...';
      case 'reading-file':
        return 'Membaca data video iPhone ke RAM lokal...';
      case 'encoding':
        return 'Mengonversi ke 720p 30fps SDR Anti-Buram...';
      case 'exporting':
        return 'Memfinalisasi container MP4 (FastStart)...';
      default:
        return 'Memproses video...';
    }
  };

  return (
    <div className="w-full rounded-3xl bg-[#111B21] border border-[#2A3942] p-6 sm:p-8 shadow-2xl space-y-6 animate-in fade-in duration-300">
      {/* Header with spinner and timer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#1F2C34] border border-[#2A3942] flex items-center justify-center text-[#25D366]">
            <Loader2 className="w-5 h-5 animate-spin text-[#25D366]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-wide">
              Sedang Mengoptimalkan
            </h3>
            <p className="text-xs text-slate-400">
              Jangan tutup browser selama proses berlangsung
            </p>
          </div>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-[#1F2C34] border border-[#2A3942] text-xs font-mono text-slate-300">
          Waktu: <span className="text-[#25D366] font-bold">{seconds}s</span>
        </div>
      </div>

      {/* Main Progress Bar & Percentage */}
      <div className="space-y-2">
        <div className="flex items-end justify-between">
          <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#25D366]" />
            {getStageTitle()}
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

      {/* Pipeline Stage Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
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
          <p className="text-[11px] text-slate-400">Single-Thread Safari</p>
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
            <span className="font-bold">3. Encode 720p</span>
          </div>
          <p className="text-[11px] text-slate-400">H.264 CRF 23 30fps</p>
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
      <div className="pt-2">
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
          <div className="mt-2 p-3 bg-black/80 border border-[#2A3942] rounded-xl font-mono text-[11px] text-slate-300 max-h-40 overflow-y-auto space-y-1">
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
