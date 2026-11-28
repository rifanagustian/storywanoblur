import React, { useState } from 'react';
import { AlertTriangle, ExternalLink, X, Compass } from 'lucide-react';
import { BrowserInfo } from '../types';

interface InAppBrowserBannerProps {
  browserInfo: BrowserInfo;
}

export const InAppBrowserBanner: React.FC<InAppBrowserBannerProps> = ({ browserInfo }) => {
  const [dismissed, setDismissed] = useState(false);

  if (!browserInfo.isInAppBrowser || dismissed) {
    return null;
  }

  const appName = browserInfo.inAppName || 'Aplikasi';

  return (
    <div className="w-full mb-4">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-950/80 to-amber-900/60 border border-amber-600/40 p-4 shadow-xl backdrop-blur-md">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0 mt-0.5">
            <AlertTriangle className="w-5 h-5" />
          </div>

          <div className="flex-1 text-left">
            <div className="flex items-center gap-1.5 font-bold text-amber-200 text-sm">
              <span>Buka di Safari untuk Direct Share</span>
            </div>

            <p className="text-xs text-amber-100/80 mt-1 leading-relaxed">
              Anda sedang membuka web ini di dalam browser aplikasi <strong className="text-white">{appName}</strong>. In-App browser membatasi fitur Web Share sheet asli iOS.
            </p>

            <div className="mt-2.5 p-2.5 bg-black/30 rounded-xl border border-amber-500/20 text-xs text-amber-200 flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Ketuk ikon <strong>tiga titik (•••)</strong> atau <strong>ikon kompas</strong> di pojok layar, lalu pilih <strong>"Buka di Browser Eksternal / Safari"</strong>.
              </span>
            </div>
          </div>

          <button
            onClick={() => setDismissed(true)}
            className="p-1 rounded-lg text-amber-400/70 hover:text-amber-200 hover:bg-amber-800/40 transition-colors"
            aria-label="Tutup pemberitahuan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
