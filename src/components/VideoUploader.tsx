import React, { useRef, useState } from 'react';
import { Film, UploadCloud, AlertCircle, ArrowRight, Camera, Sparkles, Repeat, Image as ImageIcon, Wand2 } from 'lucide-react';
import { formatBytes, formatDuration } from '../utils/formatters';
import { LivePhotoMode } from '../types';

interface VideoUploaderProps {
  onVideoSelected: (
    file: File,
    resolution: '720p' | '1080p',
    antiCompressEffect: boolean,
    speedMode: 'fast' | 'quality',
    livePhotoMode: LivePhotoMode,
    isStaticImage: boolean,
    limitStatusDuration: boolean
  ) => void;
  isProcessing: boolean;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({
  onVideoSelected,
  isProcessing,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [resolution, setResolution] = useState<'720p' | '1080p'>('720p');
  const [antiCompressEffect, setAntiCompressEffect] = useState<boolean>(true);
  const [speedMode, setSpeedMode] = useState<'fast' | 'quality'>('fast');
  const [livePhotoMode, setLivePhotoMode] = useState<LivePhotoMode>('boomerang');
  const [isStaticImage, setIsStaticImage] = useState<boolean>(false);
  const [limitStatusDuration, setLimitStatusDuration] = useState<boolean>(false);

  const checkIsImage = (file: File): boolean => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    return file.type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'heic', 'webp'].includes(ext);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const processSelectedFile = (file: File) => {
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    const isImg = checkIsImage(file);
    setIsStaticImage(isImg);

    if (isImg) {
      setDuration(5); // Static photo turns into 5s video
      setLivePhotoMode('normal');
    } else {
      // Retrieve video duration if possible
      const tempVideo = document.createElement('video');
      tempVideo.preload = 'metadata';
      tempVideo.src = url;
      tempVideo.onloadedmetadata = () => {
        const dur = tempVideo.duration;
        setDuration(dur);
        // If clip is short (<= 4.5 seconds), likely an iPhone Live Photo or Motion Photo -> default to boomerang!
        if (dur > 0 && dur <= 4.5) {
          setLivePhotoMode('boomerang');
        } else {
          setLivePhotoMode('normal');
        }
      };
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleStartProcess = () => {
    if (selectedFile) {
      onVideoSelected(
        selectedFile,
        resolution,
        antiCompressEffect,
        speedMode,
        livePhotoMode,
        isStaticImage,
        limitStatusDuration
      );
    }
  };

  const isMOV = selectedFile?.name.toLowerCase().endsWith('.mov');
  const isShortClip = duration !== null && duration <= 4.5;
  const isLarge = selectedFile && selectedFile.size > 200 * 1024 * 1024;

  return (
    <div className="w-full space-y-4">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/quicktime,video/mp4,video/*,image/*,.mov,.mp4,.heic,.jpg,.jpeg,.png"
        className="hidden"
        onChange={handleFileChange}
        disabled={isProcessing}
      />

      {!selectedFile ? (
        // Dropzone / File Picker Area
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={`relative group cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed p-7 sm:p-9 text-center transition-all duration-300 ${
            isDragOver
              ? 'border-[#25D366] bg-[#25D366]/10 scale-[0.99]'
              : 'border-[#2A3942] hover:border-[#25D366]/60 bg-[#111B21]/90 hover:bg-[#111B21]'
          } shadow-xl`}
        >
          {/* Subtle glowing background orb */}
          <div className="absolute -top-16 -left-16 w-40 h-40 bg-[#25D366]/10 rounded-full blur-3xl pointer-events-none group-hover:bg-[#25D366]/20 transition-colors"></div>
          <div className="absolute -bottom-16 -right-16 w-40 h-40 bg-[#128C7E]/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col items-center justify-center space-y-3.5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#1F2C34] border border-[#2A3942] flex items-center justify-center text-[#25D366] group-hover:scale-105 group-hover:border-[#25D366]/40 transition-transform shadow-inner">
              <UploadCloud className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold text-white tracking-wide">
                Pilih Video atau Foto iPhone
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 max-w-xs mx-auto">
                Mendukung <span className="text-[#25D366] font-semibold">Video .MOV</span>, <span className="text-[#25D366] font-semibold">Live Photo</span>, <span className="text-[#25D366] font-semibold">Foto Biasa</span>, &amp; 4K HDR.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[11px] text-slate-300 font-medium">
              <span className="inline-flex items-center gap-1 bg-[#1F2C34] px-2.5 py-1 rounded-lg border border-[#2A3942]">
                <Film className="w-3 h-3 text-[#25D366]" /> .MOV / MP4
              </span>
              <span className="inline-flex items-center gap-1 bg-[#1F2C34] px-2.5 py-1 rounded-lg border border-[#2A3942]">
                <Camera className="w-3 h-3 text-amber-400" /> Live Photo &amp; Boomerang
              </span>
              <span className="inline-flex items-center gap-1 bg-[#1F2C34] px-2.5 py-1 rounded-lg border border-[#2A3942]">
                <ImageIcon className="w-3 h-3 text-cyan-400" /> Foto ke Story HD
              </span>
            </div>
          </div>
        </div>
      ) : (
        // Selected Video / Photo Card & Action
        <div className="rounded-3xl bg-[#111B21] border border-[#2A3942] p-5 sm:p-6 shadow-2xl space-y-4 animate-in fade-in duration-300">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 overflow-hidden">
              <div className="w-12 h-12 rounded-2xl bg-[#1F2C34] border border-[#2A3942] flex items-center justify-center text-[#25D366] shrink-0">
                {isStaticImage ? (
                  <ImageIcon className="w-6 h-6 text-cyan-400" />
                ) : isShortClip ? (
                  <Camera className="w-6 h-6 text-amber-400" />
                ) : (
                  <Film className="w-6 h-6" />
                )}
              </div>
              <div className="min-w-0 text-left">
                <h4 className="text-sm sm:text-base font-bold text-white truncate max-w-[200px] sm:max-w-xs">
                  {selectedFile.name}
                </h4>
                <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-slate-400">
                  <span className="font-mono font-medium text-slate-200">
                    {formatBytes(selectedFile.size)}
                  </span>
                  {duration !== null && !isStaticImage && (
                    <>
                      <span>•</span>
                      <span>{formatDuration(duration)}</span>
                    </>
                  )}
                  {isStaticImage && (
                    <span className="bg-cyan-950/60 text-cyan-300 border border-cyan-800/60 px-1.5 py-0.5 rounded text-[10px] font-bold">
                      Foto Biasa &rarr; Video 5s
                    </span>
                  )}
                  {isMOV && (
                    <span className="bg-[#128C7E]/20 text-[#25D366] px-1.5 py-0.5 rounded text-[10px] font-bold">
                      Apple MOV
                    </span>
                  )}
                  {isShortClip && !isStaticImage && (
                    <span className="bg-amber-950/60 text-amber-300 border border-amber-800/60 px-1.5 py-0.5 rounded text-[10px] font-bold">
                      Live Photo / Klip Pendek
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="text-xs text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-[#1F2C34] transition-colors border border-transparent hover:border-[#2A3942] shrink-0"
            >
              Ganti File
            </button>
          </div>

          {/* Quick Preview: Image or Video */}
          {previewUrl && (
            <div className="relative rounded-2xl overflow-hidden bg-black/60 border border-[#222E35] aspect-video max-h-52 flex items-center justify-center">
              {isStaticImage ? (
                <img
                  src={previewUrl}
                  alt="Preview Foto"
                  className="w-full h-full object-contain"
                />
              ) : (
                <video
                  src={previewUrl}
                  controls
                  playsInline
                  className="w-full h-full object-contain"
                />
              )}
            </div>
          )}

          {/* Live Photo / Boomerang Mode Selector (Show for videos, especially short clips) */}
          {!isStaticImage && (
            <div className="space-y-1.5 text-left">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-amber-400" />
                  <span>Mode Live Photo / Pemutaran:</span>
                </span>
                <span className="text-[11px] text-[#25D366] font-bold">
                  {livePhotoMode === 'boomerang'
                    ? '🪃 Boomerang (Maju-Mundur)'
                    : livePhotoMode === 'loop3x'
                    ? '🔁 Loop 3 Kali'
                    : '⚡ Standar'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#1F2C34] rounded-2xl border border-[#2A3942]">
                <button
                  type="button"
                  onClick={() => setLivePhotoMode('boomerang')}
                  className={`py-2 px-1.5 rounded-xl text-[11px] font-bold transition-all flex flex-col items-center justify-center ${
                    livePhotoMode === 'boomerang'
                      ? 'bg-[#25D366] text-[#0B141A] shadow-lg shadow-[#25D366]/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <span>🪃 Boomerang</span>
                  </span>
                  <span className="text-[9px] opacity-80 font-normal">Maju-Mundur IG</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLivePhotoMode('loop3x')}
                  className={`py-2 px-1.5 rounded-xl text-[11px] font-bold transition-all flex flex-col items-center justify-center ${
                    livePhotoMode === 'loop3x'
                      ? 'bg-[#25D366] text-[#0B141A] shadow-lg shadow-[#25D366]/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <span>🔁 Loop 3x</span>
                  </span>
                  <span className="text-[9px] opacity-80 font-normal">Ulangi 3 Kali</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLivePhotoMode('normal')}
                  className={`py-2 px-1.5 rounded-xl text-[11px] font-bold transition-all flex flex-col items-center justify-center ${
                    livePhotoMode === 'normal'
                      ? 'bg-[#25D366] text-[#0B141A] shadow-lg shadow-[#25D366]/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span>⚡ Normal</span>
                  <span className="text-[9px] opacity-80 font-normal">Sesuai Klip Asli</span>
                </button>
              </div>
            </div>
          )}

          {/* Static Image Info Card */}
          {isStaticImage && (
            <div className="p-3 bg-cyan-950/30 border border-cyan-800/40 rounded-2xl text-left space-y-1">
              <div className="flex items-center gap-1.5 text-cyan-300 font-bold text-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Foto Biasa Dijadikan Video Story HD 5 Detik</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Foto akan dikonversi menjadi video H.264 berdurasi 5 detik dengan filter anti-buram sehingga status WhatsApp Anda tidak akan buram atau pecah.
              </p>
            </div>
          )}

          {/* Target Resolusi Selector: 1080p Full HD vs 720p HD */}
          <div className="space-y-1.5 text-left">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">Target Resolusi WhatsApp:</span>
              <span className="text-[11px] text-[#25D366] font-bold">
                {resolution === '1080p' ? '1080p Full HD (Maksimal)' : '720p HD (Ringan & Cepat)'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1.5 bg-[#1F2C34] rounded-2xl border border-[#2A3942]">
              <button
                type="button"
                onClick={() => setResolution('1080p')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center ${
                  resolution === '1080p'
                    ? 'bg-[#25D366] text-[#0B141A] shadow-lg shadow-[#25D366]/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-1 font-extrabold">
                  <span>1080p Full HD</span>
                  <span className="text-[9px] bg-black/30 px-1 py-0.5 rounded">WA HD</span>
                </span>
                <span className="text-[10px] opacity-80 font-normal">Sangat Tajam &amp; Jernih</span>
              </button>

              <button
                type="button"
                onClick={() => setResolution('720p')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center ${
                  resolution === '720p'
                    ? 'bg-[#25D366] text-[#0B141A] shadow-lg shadow-[#25D366]/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span className="font-extrabold">720p Standard</span>
                <span className="text-[10px] opacity-80 font-normal">Ukuran File Kecil &amp; Cepat</span>
              </button>
            </div>
          </div>

          {/* Anti-Compression Secret Effect Toggle */}
          <div
            onClick={() => setAntiCompressEffect(!antiCompressEffect)}
            className="cursor-pointer p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-[#1F2C34] to-teal-950/40 border border-[#25D366]/40 hover:border-[#25D366] transition-all flex items-center justify-between gap-3 text-left shadow-md"
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[#25D366] text-sm">✨</span>
                <span className="text-xs font-bold text-white">Efek Khusus Anti-Kompres WA</span>
                <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${antiCompressEffect ? 'bg-[#25D366] text-black' : 'bg-slate-700 text-slate-300'}`}>
                  {antiCompressEffect ? 'AKTIF' : 'NONAKTIF'}
                </span>
              </div>
              <p className="text-[10px] text-slate-300 leading-tight">
                Lanczos Edge Sharpening + Micro-Contrast Boost (+5%) agar tidak buram saat dikompres WhatsApp.
              </p>
            </div>

            <div className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center shrink-0 ${antiCompressEffect ? 'bg-[#25D366]' : 'bg-[#2A3942]'}`}>
              <div className={`w-5 h-5 rounded-full bg-[#0B141A] shadow-md transform transition-transform ${antiCompressEffect ? 'translate-x-5' : 'translate-x-0'}`} />
            </div>
          </div>

          {/* Optional 30s Limit Toggle (Default OFF - Full Duration) */}
          {!isStaticImage && livePhotoMode === 'normal' && (
            <div
              onClick={() => setLimitStatusDuration(!limitStatusDuration)}
              className="cursor-pointer p-3.5 rounded-2xl bg-[#1F2C34]/70 border border-[#2A3942] hover:border-[#25D366]/50 transition-all flex items-center justify-between gap-3 text-left"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-white">Potong Otomatis 30 Detik</span>
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${limitStatusDuration ? 'bg-amber-400 text-black' : 'bg-emerald-950 text-[#25D366] border border-[#25D366]/40'}`}>
                    {limitStatusDuration ? 'AKTIF (MAX 30s)' : 'NONAKTIF (DURASI PENUH)'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Default nonaktif agar video tidak terpotong 30 detik secara otomatis. Aktifkan hanya jika ingin memangkas klip.
                </p>
              </div>

              <div className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center shrink-0 ${limitStatusDuration ? 'bg-[#25D366]' : 'bg-[#2A3942]'}`}>
                <div className={`w-5 h-5 rounded-full bg-[#0B141A] shadow-md transform transition-transform ${limitStatusDuration ? 'translate-x-5' : 'translate-x-0'}`} />
              </div>
            </div>
          )}

          {/* Kecepatan Encoding Toggle */}
          <div className="space-y-1.5 text-left">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">Kecepatan Proses di Browser:</span>
              <span className="text-[11px] text-[#25D366] font-medium">
                {speedMode === 'fast' ? '⚡ Mode Kilat (Sangat Cepat)' : '🎯 Mode Detail Penuh'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 bg-[#1F2C34] rounded-xl border border-[#2A3942]">
              <button
                type="button"
                onClick={() => setSpeedMode('fast')}
                className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  speedMode === 'fast'
                    ? 'bg-[#25D366] text-black shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>⚡ Mode Kilat (~15 Detik)</span>
              </button>

              <button
                type="button"
                onClick={() => setSpeedMode('quality')}
                className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  speedMode === 'quality'
                    ? 'bg-[#25D366] text-black shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>🎯 Detail Penuh</span>
              </button>
            </div>
          </div>

          {isLarge && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-start gap-2.5 text-xs text-amber-200 text-left">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Ukuran file asli cukup besar ({formatBytes(selectedFile.size)}). Proses encoding pada browser mungkin memerlukan waktu 30-60 detik.
              </span>
            </div>
          )}

          {/* Processing Trigger Button */}
          <button
            onClick={handleStartProcess}
            disabled={isProcessing}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#128C7E] to-[#25D366] hover:from-[#00A884] hover:to-[#25D366] active:scale-[0.98] text-white font-bold text-base shadow-lg shadow-[#25D366]/25 flex items-center justify-center gap-3 transition-all duration-200 cursor-pointer"
          >
            <span>Mulai Optimalkan ({resolution.toUpperCase()})</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
