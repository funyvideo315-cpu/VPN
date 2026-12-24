import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Language } from '../types/vpn';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'inline' | 'subtle';
}

export function PWAInstallButton({ lang, variant = 'inline' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const label = lang === 'ur' ? 'فون پر انسٹال کریں' : 'Install App';

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'subtle'
            ? 'cursor-pointer inline-flex items-center gap-1.5 text-slate-300 transition-colors hover:text-emerald-400 whitespace-nowrap shrink-0'
            : 'cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/50 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60'
        }
      >
        <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-700/90 bg-[#111827] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="RelayShift VPN app icon"
                  className="h-11 w-11 rounded-xl border border-slate-700/80 object-cover"
                />
                <div>
                  <h2 id="pwa-install-title" className="text-base font-semibold text-slate-50">
                    {lang === 'ur' ? 'RelayShift کو فون پر انسٹال کریں' : 'Install RelayShift on Phone'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {lang === 'ur'
                      ? 'ہوم اسکرین پر فل اسکرین ایپ کے طور پر چلائیں'
                      : 'Runs full-screen on your home screen like a native app'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm text-slate-300">
              {!isIOS && (
                <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                    <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Android (Chrome)</span>
                  </div>
                  <ol className="mt-2 list-decimal list-inside space-y-1 text-xs leading-relaxed text-slate-300">
                    <li>Open the published app link in Chrome on your phone.</li>
                    <li>
                      Tap the <strong className="text-slate-100">⋮</strong> menu in the top-right corner.
                    </li>
                    <li>
                      Tap <strong className="text-slate-100">Install app</strong> or{' '}
                      <strong className="text-slate-100">Add to Home screen</strong>.
                    </li>
                  </ol>
                </div>
              )}

              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>iPhone / iPad (Safari)</span>
                </div>
                <ol className="mt-2 list-decimal list-inside space-y-1 text-xs leading-relaxed text-slate-300">
                  <li>Open the published app link in Safari.</li>
                  <li>
                    Tap the <strong className="text-slate-100">Share</strong> button at the bottom.
                  </li>
                  <li>
                    Scroll down and tap <strong className="text-slate-100">Add to Home Screen</strong>.
                  </li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full cursor-pointer rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              {lang === 'ur' ? 'سمجھ گیا' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
