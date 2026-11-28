import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Sun, Flame, CheckCircle, Camera, Smartphone, Sparkles } from 'lucide-react';

export const TipsCard: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="w-full rounded-2xl bg-[#111B21]/80 border border-[#222E35] overflow-hidden text-left shadow-lg">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center justify-between text-left hover:bg-[#1F2C34]/40 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-4 h-4 text-[#25D366] shrink-0" />
          <span className="text-xs sm:text-sm font-semibold text-slate-200">
            Panduan Lengkap: Video, Live Photo Boomerang, &amp; Foto Anti-Pecah
          </span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
        )}
      </button>

      {isOpen && (
        <div className="p-4 pt-0 space-y-3.5 text-xs text-slate-300 border-t border-[#222E35]/60 bg-black/20">
          {/* Live Photo Tip */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-amber-300">
              <Camera className="w-3.5 h-3.5" />
              <span>1. Cara Pakai Live Photo iPhone Jadi Boomerang di WhatsApp</span>
            </div>
            <p className="text-slate-400 leading-relaxed pl-5">
              Di iPhone, foto bergerak (Live Photo) berdurasi 1.5 - 3 detik. Saat Anda mengunggah klip Live Photo atau video pendek, sistem otomatis menawarkan mode <strong>🪃 Boomerang (Maju-Mundur)</strong> atau <strong>🔁 Loop 3x</strong> agar durasinya pas (6-9 detik) dan bergerak mulus di Status WhatsApp.
            </p>
          </div>

          {/* HDR Tone Mapping Tip */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-yellow-300">
              <Sun className="w-3.5 h-3.5" />
              <span>2. Masalah HDR / Dolby Vision iPhone (Warna Putih Silau)</span>
            </div>
            <p className="text-slate-400 leading-relaxed pl-5">
              Kamera iPhone secara default merekam video dalam format 10-bit HDR. Server WhatsApp tidak mendukung konversi HDR dengan baik, sehingga status Anda tampak terlalu terang (overexposed) dan silau. IPStory otomatis mengubahnya ke ruang warna standar <strong>SDR BT.709 (yuv420p)</strong>.
            </p>
          </div>

          {/* Foto ke Video Story HD Tip */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-cyan-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>3. Mengapa Foto WhatsApp Selalu Pecah? (Solusi: Foto ke Video HD)</span>
            </div>
            <p className="text-slate-400 leading-relaxed pl-5">
              WhatsApp mengompres foto diam secara agresif hingga resolusi rendah. Dengan mengonversi foto Anda menjadi <strong>Video Story HD 5 detik (1080p H.264)</strong>, foto Anda diproses sebagai video high-definition sehingga ketajaman aslinya tetap terjaga sempurna!
            </p>
          </div>

          {/* Anti Compress Tip */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-rose-300">
              <Flame className="w-3.5 h-3.5" />
              <span>4. Mengatasi Kompresi Brutal Server WhatsApp</span>
            </div>
            <p className="text-slate-400 leading-relaxed pl-5">
              Dengan mengunci profil video ke <strong>H.264 High 4.1</strong>, keyframe interval 2 detik, serta bitrate terkontrol, video lolos seleksi passthrough WhatsApp tanpa dikompres ulang lagi oleh server.
            </p>
          </div>

          {/* Native Android App Tip */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#25D366]">
              <Smartphone className="w-3.5 h-3.5" />
              <span>5. Pengguna Android? Gunakan Aplikasi Native (APK)</span>
            </div>
            <p className="text-slate-400 leading-relaxed pl-5">
              Jika Anda memakai HP Android, Anda bisa mengunduh <strong>Aplikasi IPStory WA (APK v1.0.4)</strong> untuk pemrosesan offline super instan dengan tombol langsung kirim ke WhatsApp Status tanpa membuka browser.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
