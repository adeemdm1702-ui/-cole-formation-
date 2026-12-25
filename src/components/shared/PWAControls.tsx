import React, { useEffect, useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useApp } from '../../data/store';
import { translations } from '../../i18n/translations';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return { isInstallable: !!deferredPrompt, isInstalled, isIOS, install };
}

export const PWAInstallButton: React.FC<{ variant?: 'dark' | 'light' }> = ({
  variant = 'dark',
}) => {
  const { lang } = useApp();
  const t = translations[lang].pwa;
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) return null;

  const btnClasses =
    variant === 'dark'
      ? 'border-[#C9A24B]/40 text-[#DFBE6F] hover:bg-[#C9A24B]/10'
      : 'border-slate-300 text-slate-700 hover:bg-slate-100';

  return (
    <>
      <button
        type="button"
        onClick={() => (isInstallable ? void install() : setShowGuide(true))}
        className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${btnClasses}`}
      >
        <Download className="h-3.5 w-3.5" />
        <span>{t.install}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 no-print">
          <div className="w-full max-w-sm rounded-xl border border-[#C9A24B]/30 bg-[#0A1628] p-6 text-slate-100">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-base font-semibold text-[#DFBE6F]">{t.iosTitle}</h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-4 space-y-2 text-sm text-slate-300">
              <li>1. {t.iosStep1}</li>
              <li>2. {t.iosStep2}</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-md bg-[#C9A24B] py-2 text-xs font-semibold text-[#060D1A] hover:bg-[#DFBE6F] transition-colors cursor-pointer"
            >
              {translations[lang].specialties.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineBanner: React.FC = () => {
  const { isOnline, lang } = useApp();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 inset-x-4 z-50 mx-auto max-w-md rounded-lg border border-amber-500/40 bg-[#0A1628]/95 px-4 py-2.5 text-xs font-medium text-amber-200 backdrop-blur-md no-print flex items-center gap-2.5">
      <WifiOff className="h-4 w-4 shrink-0 text-amber-400" />
      <span>{translations[lang].pwa.offlineBanner}</span>
    </div>
  );
};
