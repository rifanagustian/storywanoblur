import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Share2,
  Download,
  RotateCcw,
  CheckCircle,
  Sparkles,
  ArrowDownRight,
  ShieldCheck,
  AlertCircle,
  Smartphone,
  Play
} from 'lucide-react';
import { ConversionResult, BrowserInfo } from '../types';
import { formatBytes, calculateSavings } from '../utils/formatters';

interface ResultViewProps {
  result: ConversionResult;
  browserInfo: BrowserInfo;
  onReset: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({
  result,
  browserInfo,
  onReset,
}) => {
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    // Launch celebratory confetti burst on completion
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.65 },
        colors: ['#25D366', '#128C7E', '#00A884', '#FFFFFF'],
      });
    } catch {
      // Ignore if confetti fails
    }
  }, []);

  const savings = calculateSavings(result.originalSize, result.optimizedSize);
  const isUnder16MB = result.optimizedSize < 16 * 1024 * 1024;

  /**
   * ZERO-GALLERY DIRECT SHARE FLOW
   * Directly triggers native iOS Share Sheet via Web Share API
   * Passing the new File([blob], 'story-wa.mp4', { type: 'video/mp4' })
   */
  const handleShareToWhatsApp = async () => {
    setShareError(null);
    setIsSharing(true);

    try {
      // Re-instantiate or ensure File object is valid
      const outputFile = result.file || new File([result.blob], 'story-wa.mp4', {
        type: 'video/mp4',
      });

      // Check if navigator.canShare supports this file
      if (navigator.canShare && navigator.canShare({ files: [outputFile] })) {
        await navigator.share({
          files: [outputFile],
          title: 'WhatsApp Story',
          text: 'Video siap diposting ke Status WhatsApp tanpa buram!',
        });
        setShareStatus('Berhasil membuka lembar berbagi (Share Sheet) iOS!');
      } else if (navigator.share) {
        // Fallback share without files if file sharing isn't permitted in this context
        await navigator.share({
          title: 'WhatsApp Story',
          url: result.url,
        });
      } else {
        throw new Error('Web Share API tidak didukung pada browser ini.');
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        // User closed the share sheet
        console.log('Pengguna membatalkan pembagian.');
      } else {
        console.error('Gagal membagikan langsung:', err);
        setShareError(
          'Gagal membuka lembar berbagi iOS. Silakan gunakan tombol simpan cadangan di bawah.'
        );
      }
    } finally {
      setIsSharing(false);
    }
  };

  /**
   * Fallback Manual Download for desktop or unsupported environments
   */
  const handleManualDownload = () => {
    const a = document.createElement('a');
    a.href = result.url;
    a.download = 'story-wa.mp4';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="w-full space-y-5 animate-in fade-in duration-400">
      {/* Success Notification Pill */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1F2C34] border border-[#25D366]/40 text-xs font-semibold text-[#25D366] shadow-md shadow-[#25D366]/10">
          <CheckCircle className="w-4 h-4" />
          <span>Optimalisasi Berhasil &amp; Siap Dibagikan!</span>
        </div>
      </div>

      {/* Video Preview Card */}
      <div className="rounded-3xl bg-[#111B21] border border-[#2A3942] p-4 sm:p-5 shadow-2xl space-y-4">
        <div className="relative rounded-2xl overflow-hidden bg-black aspect-[9/16] max-h-72 sm:max-h-80 mx-auto flex items-center justify-center border border-[#222E35] shadow-inner">
          <video
            src={result.url}
            controls
            playsInline
            className="w-full h-full object-contain"
          />
          <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-[#25D366] border border-[#25D366]/30 flex items-center gap-1 pointer-events-none">
            <Sparkles className="w-3 h-3" />
            <span>
              {result.isStaticImage
                ? 'Foto to HD Story (5s)'
                : result.livePhotoMode === 'boomerang'
                ? 'Boomerang Live Photo'
                : result.livePhotoMode === 'loop3x'
                ? 'Loop 3x Live Photo'
                : `${result.resolution ? result.resolution.toUpperCase() : '1080P'} SDR Anti-Buram`}
            </span>
          </div>
        </div>

        {/* File Size Comparison Cards */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          {/* Original File */}
          <div className="p-3.5 rounded-2xl bg-[#1F2C34]/60 border border-[#2A3942] text-left">
            <span className="text-[11px] font-medium text-slate-400 block mb-0.5">
              Ukuran Asli iPhone
            </span>
            <div className="text-base sm:text-lg font-bold font-mono text-slate-300">
              {formatBytes(result.originalSize)}
            </div>
            <span className="text-[10px] text-slate-500 font-mono">
              .MOV / 4K / HDR
            </span>
          </div>

          {/* Optimized Output */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#128C7E]/20 to-[#25D366]/10 border border-[#25D366]/40 text-left relative overflow-hidden">
            <div className="absolute top-2 right-2 bg-[#25D366] text-black text-[10px] font-extrabold px-1.5 py-0.5 rounded-md flex items-center">
              <ArrowDownRight className="w-3 h-3" />
              <span>{savings.percent}%</span>
            </div>
            <span className="text-[11px] font-semibold text-[#25D366] block mb-0.5">
              Hasil Kompresi WA
            </span>
            <div className="text-base sm:text-lg font-extrabold font-mono text-white">
              {formatBytes(result.optimizedSize)}
            </div>
            <span className="text-[10px] text-slate-300 font-mono">
              {result.resolution ? result.resolution.toUpperCase() : '1080P'} 30fps MP4
            </span>
          </div>
        </div>

        {/* 16MB WhatsApp Safe Limit Indicator */}
        {isUnder16MB ? (
          <div className="p-3 bg-[#1F2C34] rounded-2xl border border-[#25D366]/30 flex items-center gap-2.5 text-xs text-slate-300">
            <ShieldCheck className="w-4 h-4 text-[#25D366] shrink-0" />
            <span>
              <strong>Aman!</strong> Ukuran file di bawah <span className="text-[#25D366] font-bold">16MB</span>, video menggunakan filter Lanczos + Unsharp Mask anti-buram.
            </span>
          </div>
        ) : (
          <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/30 flex items-center gap-2.5 text-xs text-amber-200">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Ukuran video di atas 16MB karena durasi penuh dipertahankan. Gunakan <strong>Cara 1 (Forward dari Chat Sendiri + HD)</strong> di bawah agar kualitas tetap bening maksimal!
            </span>
          </div>
        )}

        {/* 2 METODE BERBAGI ANTI-BURAM */}
        <div className="p-3.5 bg-gradient-to-br from-emerald-950/40 via-[#1F2C34] to-teal-950/40 rounded-2xl border border-[#25D366]/40 text-left space-y-2.5 shadow-lg">
          <div className="flex items-center gap-2">
            <span className="bg-[#25D366] text-black px-2 py-0.5 rounded font-black text-[10px]">PANDUAN ANTI-BURAM</span>
            <span className="text-xs font-bold text-white">2 Cara Kirim Agar Tidak Dipecahkan WA:</span>
          </div>

          <div className="space-y-2 text-xs">
            {/* Trik 1: Forward dari Chat Sendiri (100% Paling Ampuh) */}
            <div className="p-2.5 rounded-xl bg-black/40 border border-[#25D366]/40 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#25D366] text-[11px]">
                <span>🔥 Cara 1 (Trik Rahasia Creator - 100% Jernih Bening):</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                1. Ketuk tombol hijau di bawah &rarr; kirim ke <strong>"Chat Diri Sendiri" (Message Yourself)</strong> &rarr; pastikan tombol <strong>[ HD ]</strong> diaktifkan.<br />
                2. Di dalam chat, ketuk tombol <strong>Teruskan (Forward / Panah)</strong> &rarr; pilih <strong>"Status Saya"</strong>.<br />
                <span className="text-[#25D366] font-medium font-mono text-[10px]">*Server WhatsApp tidak akan mengompres ulang video yang diteruskan dari chat HD!</span>
              </p>
            </div>

            {/* Trik 2: Langsung ke Status */}
            <div className="p-2.5 rounded-xl bg-black/30 border border-[#2A3942] space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-300 text-[11px]">
                <span>⚡ Cara 2 (Langsung ke Status):</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Ketuk tombol hijau &rarr; pilih <strong>Status Saya</strong> &rarr; <strong className="text-white">WAJIB KETUK IKON [ HD ] DI ATAS LAYAR</strong> &rarr; pilih Kualitas HD &rarr; baru tekan tombol Kirim.
              </p>
            </div>
          </div>
        </div>

        {/* PRIMARY ACTION: THE BIG WHATSAPP GREEN DIRECT SHARE BUTTON */}
        <div className="pt-2 space-y-3">
          <button
            onClick={handleShareToWhatsApp}
            disabled={isSharing}
            className="w-full relative group overflow-hidden py-4 sm:py-5 px-6 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] active:scale-[0.98] text-[#0B141A] font-black text-base sm:text-lg shadow-2xl shadow-[#25D366]/40 flex items-center justify-center gap-3 transition-all duration-200 cursor-pointer"
          >
            {/* Glowing animated halo */}
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>

            {/* WhatsApp Icon */}
            <svg
              className="w-7 h-7 fill-current shrink-0"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.978-.275-.1-.475-.15-.675.15-.2.301-.775.978-.95 1.178-.175.201-.35.226-.651.076-.301-.15-1.27-.468-2.42-1.493-.894-.798-1.498-1.784-1.674-2.085-.175-.301-.019-.464.131-.614.136-.135.301-.35.452-.525.15-.175.2-.3.301-.5.1-.201.05-.376-.025-.526-.075-.15-.676-1.63-.926-2.233-.244-.588-.492-.508-.676-.517-.175-.01-.376-.01-.576-.01-.2 0-.526.075-.802.375-.275.3-1.052 1.028-1.052 2.508 0 1.48 1.077 2.908 1.228 3.109.15.2 2.12 3.238 5.136 4.542.717.31 1.277.495 1.713.633.72.228 1.375.196 1.893.118.578-.087 1.78-.727 2.03-1.429.25-.701.25-1.303.175-1.429-.075-.126-.275-.201-.576-.351zM12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.99.59 3.84 1.61 5.4L2 22l4.87-1.69c1.51.93 3.29 1.48 5.17 1.48 5.46 0 9.91-4.45 9.91-9.91 0-5.46-4.45-9.91-9.91-9.91z" />
            </svg>

            <span className="tracking-wide">Bagikan Langsung ke WhatsApp</span>
          </button>

          {/* Opsi Tambahan: Simpan ke Galeri / Foto */}
          <button
            onClick={handleManualDownload}
            className="w-full py-2.5 px-4 rounded-xl bg-[#1F2C34] hover:bg-[#2A3942] text-xs font-semibold text-slate-300 hover:text-white border border-[#2A3942] flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4 text-[#25D366]" />
            <span>Opsi Tambahan: Simpan Video ke Galeri / Foto iPhone</span>
          </button>

          <p className="text-[11px] text-center text-slate-400">
            Share Sheet iOS akan terbuka &rarr; ketuk WhatsApp &rarr; pilih <strong>Chat Sendiri</strong> atau <strong>Status Saya</strong>.
          </p>
        </div>

        {shareError && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-200">
            {shareError}
          </div>
        )}

        {shareStatus && (
          <div className="p-3 bg-[#25D366]/10 border border-[#25D366]/30 rounded-xl text-xs text-[#25D366]">
            {shareStatus}
          </div>
        )}

        {/* ANDROID APP RECOMMENDATION */}
        <div className="p-3 bg-gradient-to-r from-emerald-950/40 via-[#1F2C34] to-teal-950/40 rounded-2xl border border-[#25D366]/30 flex items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[#25D366] shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-white block">Pakai HP Android?</span>
              <span className="text-[10px] text-slate-300">Gunakan aplikasi native untuk kirim otomatis ke status.</span>
            </div>
          </div>
          <a
            href="/IPStory-WA-release.apk"
            download="IPStory-WA-v1.0.4-release.apk"
            className="px-3 py-1.5 rounded-xl bg-[#25D366] text-black font-extrabold text-[11px] shrink-0 hover:bg-[#20bd5a] transition-all flex items-center gap-1 shadow-md"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download APK</span>
          </a>
        </div>

        {/* SECONDARY / RESET BUTTON */}
        <div className="pt-2 flex items-center justify-between border-t border-[#2A3942]/60 mt-3">
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-3 py-2 rounded-xl hover:bg-[#1F2C34] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Optimalkan Video Lain</span>
          </button>

          {/* Subtle Fallback Download Link (Not prominent as per requirement) */}
          <button
            onClick={handleManualDownload}
            className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-300 px-2 py-1 underline decoration-dotted transition-colors"
            title="Gunakan hanya jika perangkat Anda tidak mendukung Web Share Sheet"
          >
            <Download className="w-3 h-3" />
            <span>Simpan manual (Fallback)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
