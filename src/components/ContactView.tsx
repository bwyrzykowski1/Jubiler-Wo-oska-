import React, { useState } from 'react';
import { Check, Clock, Copy, MapPin, Phone } from 'lucide-react';
import { normalizeExternalUrl } from '../data/workshop';
import type { WorkshopInfo } from '../data/workshop';
import { SocialLinks } from './SocialLinks';

interface ContactViewProps {
  workshopInfo: WorkshopInfo;
  onNavigateDirections: () => void;
  onNavigatePricing: () => void;
}

export const ContactView: React.FC<ContactViewProps> = ({
  workshopInfo,
  onNavigateDirections,
  onNavigatePricing,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(workshopInfo.phoneDisplay);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback not needed when tel: link is primary
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 md:py-18">
      <div className="border-b border-white/10 pb-9 text-center">
        <p className="text-xs font-medium tracking-[0.16em] text-[#C8A97E] uppercase">
          Kontakt z pracownią
        </p>
        <h1 className="mt-3 text-[clamp(1.02rem,5.05vw,3rem)] font-medium tracking-[-0.015em] text-[#FAF9F6] leading-[1.12] whitespace-nowrap [text-wrap:nowrap]">
          Bezpośredni kontakt z jubilerem
        </h1>
        <p className="mt-3.5 mx-auto max-w-2xl text-sm md:text-base text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
          Chcesz zapytać o dostępność wzoru, modelowanie 3D, termin naprawy lub potwierdzić
          obecność w pracowni? Najszybciej skontaktujesz się telefonicznie.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 border border-[#C8A97E]/30 bg-[#18181B] p-8 flex flex-col justify-between text-center lg:text-left">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#C8A97E]">
              Szybkie połączenie telefoniczne
            </p>
            <h2 className="mt-3 text-3xl md:text-4xl font-medium text-[#FAF9F6] tabular-nums">
              {workshopInfo.phoneDisplay}
            </h2>
            <p className="mt-4 text-sm text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
              {workshopInfo.hoursNote}
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <a
              href={workshopInfo.phoneHref}
              className="flex h-12 w-full items-center justify-center gap-2.5 bg-[#C8A97E] px-6 text-sm font-semibold text-[#111113] transition-colors duration-200 hover:bg-[#D8BC95]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">Zadzwoń teraz ({workshopInfo.phoneDisplay})</span>
            </a>

            <button
              type="button"
              onClick={handleCopyPhone}
              className="flex h-11 w-full items-center justify-center gap-2 border border-white/14 bg-[#111113] px-4 text-xs font-medium text-[#FAF9F6] transition-colors hover:border-[#C8A97E] hover:text-[#C8A97E] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                  Skopiowano numer telefonu
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Skopiuj numer telefonu
                </>
              )}
            </button>

            {(normalizeExternalUrl(workshopInfo.facebookUrl) ||
              normalizeExternalUrl(workshopInfo.instagramUrl)) && (
              <div className="border-t border-white/10 pt-5 mt-5">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#A39D92] mb-3">
                  Media społecznościowe
                </p>
                <SocialLinks
                  facebookUrl={workshopInfo.facebookUrl}
                  instagramUrl={workshopInfo.instagramUrl}
                  variant="buttons"
                />
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="border border-white/10 bg-[#18181B] p-7">
            <div className="flex flex-col items-center text-center gap-3.5 sm:flex-row sm:items-start sm:text-left">
              <MapPin className="mt-0.5 h-5 w-5 text-[#C8A97E] shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-xl font-medium text-[#FAF9F6]">Adres pracowni</h3>
                <p className="mt-1.5 text-sm font-medium text-[#FAF9F6]">{workshopInfo.fullTitle}</p>
                <p className="text-sm text-[#C7C1B5]">{workshopInfo.streetAddress}</p>
                <p className="text-sm text-[#C7C1B5]">{workshopInfo.postalCity}</p>
                <p className="mt-1.5 text-xs text-[#A39D92]">{workshopInfo.landmark}</p>
                <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
                  <button
                    type="button"
                    onClick={onNavigateDirections}
                    className="h-10 border border-[#C8A97E]/60 bg-[#C8A97E]/10 px-4 text-xs font-medium text-[#FAF9F6] transition-colors hover:bg-[#C8A97E] hover:text-[#111113] cursor-pointer"
                  >
                    Sprawdź trasę dojazdu
                  </button>
                  <button
                    type="button"
                    onClick={onNavigatePricing}
                    className="h-10 border border-white/14 bg-[#111113] px-4 text-xs font-medium text-[#D4CFC5] transition-colors hover:border-white/35 hover:text-[#FAF9F6] cursor-pointer"
                  >
                    Zobacz orientacyjny cennik
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="border border-white/10 bg-[#18181B] p-7">
            <div className="flex flex-col items-center gap-3.5 sm:flex-row sm:items-start">
              <Clock className="mt-0.5 h-5 w-5 text-[#C8A97E] shrink-0" aria-hidden="true" />
              <div className="w-full">
                <h3 className="text-xl font-medium text-[#FAF9F6] text-center sm:text-left">
                  Godziny przyjęć
                </h3>
                <dl className="mt-3 divide-y divide-white/10 text-xs">
                  {workshopInfo.typicalHours.map((row, idx) => (
                    <div key={`${row.days}-${idx}`} className="flex justify-between gap-4 py-2.5">
                      <dt className="font-medium text-[#FAF9F6]">{row.days}</dt>
                      <dd className="text-[#C7C1B5] tabular-nums text-right">{row.hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
