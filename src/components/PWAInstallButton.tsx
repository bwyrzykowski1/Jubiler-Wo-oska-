import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const buttonClass =
    'inline-flex h-10 items-center gap-2 border border-white/18 bg-white/5 px-4 text-xs font-medium text-[#FAF9F6] transition-colors duration-200 hover:border-[#C8A97E] hover:bg-[#C8A97E] hover:text-[#111113] whitespace-nowrap shrink-0 cursor-pointer';

  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={buttonClass}>
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        Zainstaluj aplikację
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button type="button" onClick={() => setShowIOSGuide(true)} className={buttonClass}>
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Dodaj do ekranu (iOS)
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 text-left backdrop-blur-xs">
            <div className="w-full max-w-sm bg-[#18181B] p-6 border border-white/15 shadow-2xl text-[#FAF9F6]">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-xl font-medium text-[#FAF9F6]">
                  Dodaj Jubiler Wołoska do ekranu
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Zamknij instrukcję"
                  className="p-1 text-[#A8A297] hover:text-[#FAF9F6] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2 text-sm text-[#D4CFC5] leading-relaxed">
                <li>1. Stuknij ikonę Udostępnij na pasku przeglądarki Safari.</li>
                <li>2. Wybierz opcję „Do ekranu początkowego”.</li>
                <li>3. Zatwierdź nazwę skrótu i stuknij „Dodaj”.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full bg-[#C8A97E] py-2.5 text-xs font-semibold text-[#111113] transition-colors hover:bg-[#D8BC95] cursor-pointer"
              >
                Rozumiem
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
