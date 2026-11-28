import React from 'react';
import { Sparkles, ShieldCheck, Download, Smartphone, Camera } from 'lucide-react';

interface HeaderProps {
  isIOS: boolean;
  canShare: boolean;
}

export const Header: React.FC<HeaderProps> = ({ isIOS, canShare }) => {
  return (
    <header className="w-full pt-3 pb-2 text-center space-y-3">
      {/* Top Banner: Download Android App APK v1.0.4 */}
      <div className="w-full">
        <a
          href="/IPStory-WA-release.apk"
          download="IPStory-WA-v1.0.4-release.apk"
          className="inline-flex items-center justify-between gap-2.5 w-full max-w-sm px-3.5 py-2 rounded-2xl bg-gradient-to-r from-emerald-950/70 via-[#1F2C34] to-teal-950/70 border border-[#25D366]/40 hover:border-[#25D366] text-xs text-white shadow-lg transition-all duration-200 group"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#25D366] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#25D366]"></span>
            </span>
            <div className="text-left">
              <span className="font-extrabold text-[#25D366] block leading-tight">
                Tersedia Versi Aplikasi Android!
              </span>
              <span className="text-[10px] text-slate-300">
                Offline Super Cepat + Share Otomatis (APK v1.0.4)
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 bg-[#25D366] text-black font-black text-[11px] px-2.5 py-1 rounded-xl shrink-0 group-hover:scale-105 transition-transform shadow-md">
            <Download className="w-3.5 h-3.5" />
            <span>Download APK</span>
          </span>
        </a>
      </div>

      {/* Main Logo & Title */}
      <div className="flex flex-col items-center justify-center gap-2">
        <div className="relative group">
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#25D366] to-[#128C7E] opacity-75 blur-md group-hover:opacity-100 transition-opacity"></div>
          <img
            src="/logo.png"
            alt="IPStory WA Logo"
            className="relative w-16 h-16 rounded-2xl object-cover shadow-2xl border border-white/20"
          />
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center justify-center gap-2">
            <span>IPStory</span>
            <span className="text-[#25D366]">WA</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto px-4 mt-1 leading-relaxed">
            Optimalkan Video iPhone (<span className="text-slate-300 font-mono">.MOV</span> / 4K / HDR) &amp; <span className="text-[#25D366] font-semibold">Live Photo Boomerang</span> jernih anti-buram di WhatsApp Story.
          </p>
        </div>
      </div>

      {/* Feature Badges */}
      <div className="flex flex-wrap items-center justify-center gap-2 px-2 text-[11px] text-slate-300">
        <span className="inline-flex items-center gap-1 bg-[#111B21] px-2.5 py-1 rounded-lg border border-[#222E35]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#25D366]" /> 100% RAM Lokal Browser
        </span>
        <span className="inline-flex items-center gap-1 bg-[#111B21] px-2.5 py-1 rounded-lg border border-[#222E35]">
          <Camera className="w-3.5 h-3.5 text-amber-400" /> Live Photo &amp; Boomerang
        </span>
        <span className="inline-flex items-center gap-1 bg-[#111B21] px-2.5 py-1 rounded-lg border border-[#222E35]">
          <Sparkles className="w-3.5 h-3.5 text-[#25D366]" /> Tone-mapping HDR to SDR
        </span>
        <span className="inline-flex items-center gap-1 bg-[#111B21] px-2.5 py-1 rounded-lg border border-[#222E35]">
          <span className="text-[#25D366]">★</span> Anti-Buram 1080p / 720p
        </span>
      </div>
    </header>
  );
};
