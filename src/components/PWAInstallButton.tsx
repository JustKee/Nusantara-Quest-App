import { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { Language } from '../types';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({
  language,
  compact = false,
}: {
  language: Language;
  compact?: boolean;
}) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAC77A]/60 bg-[#9B2030] font-semibold text-[#F5EFE0] transition-colors hover:bg-[#B02638] whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[40px] px-3 py-1.5 text-xs' : 'min-h-[46px] px-4 py-2.5 text-sm'
        }`}
      >
        <Download className="h-4 w-4" />
        {language === 'id' ? 'Pasang Aplikasi' : 'Install App'}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4A446]/50 bg-[#142038] font-medium text-[#EAC77A] transition-colors hover:border-[#EAC77A] whitespace-nowrap shrink-0 ${
            compact ? 'min-h-[40px] px-3 py-1.5 text-xs' : 'min-h-[46px] px-4 py-2.5 text-sm'
          }`}
        >
          <Download className="h-4 w-4" />
          {language === 'id' ? 'Pasang di iOS' : 'Install on iOS'}
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#070C17]/80 p-5 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="relative w-full max-w-sm rounded-2xl border border-[#D4A446]/55 bg-[#142038] p-6 text-[#F5EFE0]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close"
                className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-lg text-[#C8BEAB] hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
              <h3 className="font-display text-lg font-semibold text-[#EAC77A]">
                {language === 'id' ? 'Pasang di iPhone / iPad' : 'Install on iPhone / iPad'}
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[#C8BEAB]">
                <li>
                  {language === 'id'
                    ? 'Ketuk tombol Bagikan (Share) di bilah Safari.'
                    : 'Tap the Share button in Safari’s toolbar.'}
                </li>
                <li>
                  {language === 'id'
                    ? 'Gulir ke bawah dan pilih Tambahkan ke Layar Utama.'
                    : 'Scroll down and tap Add to Home Screen.'}
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[44px] w-full rounded-xl bg-[#9B2030] py-2 text-sm font-semibold text-[#F5EFE0]"
              >
                {language === 'id' ? 'Tutup' : 'Close'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator({ language }: { language: Language }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 left-4 z-40 inline-flex items-center gap-2 rounded-xl border border-[#EAC77A]/60 bg-[#2A1F12]/95 px-3.5 py-2 text-xs font-semibold text-[#F6DA93] shadow-lg md:bottom-4"
    >
      <WifiOff className="h-3.5 w-3.5" />
      <span>
        {language === 'id'
          ? 'Mode Offline — Semua kuis tetap bisa dimainkan'
          : 'Offline Mode — Cached local data active'}
      </span>
    </div>
  );
}
