import React from 'react';
import { MapPin, Phone } from 'lucide-react';
import type { PricingSectionContent, ServicePriceItem } from '../data/workshop';

interface PricingAndQuoteViewProps {
  pricingSection: PricingSectionContent;
  servicePrices: ServicePriceItem[];
  phoneDisplay: string;
  phoneHref: string;
  onNavigateContact: () => void;
  onNavigateDirections: () => void;
}

export const PricingAndQuoteView: React.FC<PricingAndQuoteViewProps> = ({
  pricingSection,
  servicePrices,
  phoneDisplay,
  phoneHref,
  onNavigateContact,
  onNavigateDirections,
}) => {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14 md:py-18">
      <div className="border-b border-white/10 pb-9 text-center">
        <p className="text-xs font-medium tracking-[0.16em] text-[#C8A97E] uppercase">
          {pricingSection.kicker}
        </p>
        <h1 className="mt-3 text-[clamp(1.02rem,5.05vw,3rem)] font-medium tracking-[-0.015em] text-[#FAF9F6] leading-[1.12] whitespace-nowrap [text-wrap:nowrap]">
          {pricingSection.headline}
        </h1>
        <p className="mt-3.5 mx-auto max-w-2xl text-sm md:text-base text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
          {pricingSection.description}
        </p>
      </div>

      {/* Main Split: Service Price List + Individual Quote Card */}
      <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start">
        <section className="lg:col-span-7 border border-white/10 bg-[#18181B] p-6 md:p-8">
          <div className="flex flex-col items-center text-center gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-baseline sm:justify-between sm:text-left">
            <div>
              <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#C8A97E]">
                Serwis złotniczy
              </p>
              <h2 className="mt-1 text-2xl md:text-3xl font-medium text-[#FAF9F6]">
                Naprawy i usługi na miejscu
              </h2>
            </div>
            <span className="text-[11px] text-[#A39D92] shrink-0">Cena / realizacja</span>
          </div>
          <div className="divide-y divide-white/10">
            {servicePrices.map((row, idx) => (
              <div
                key={`${row.service}-${idx}`}
                className="py-4 flex items-start justify-between gap-4 transition-colors hover:bg-white/[0.03] -mx-2 px-2"
              >
                <div>
                  <p className="text-sm font-medium text-[#FAF9F6]">{row.service}</p>
                  {row.details?.trim() && (
                    <p className="mt-1 text-xs text-[#C7C1B5] leading-relaxed">{row.details}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-[#FAF9F6] tabular-nums">{row.price}</p>
                  {row.turnaround?.trim() && (
                    <p className="mt-0.5 text-xs text-[#C8A97E] tabular-nums">{row.turnaround}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Individual Projects — Priced Dynamically */}
        <aside className="lg:col-span-5 border border-[#C8A97E]/30 bg-[#18181B] p-7 md:p-8 text-center lg:text-left lg:sticky lg:top-24">
          <p className="text-xs font-medium tracking-[0.14em] text-[#C8A97E] uppercase">
            {pricingSection.consultKicker}
          </p>
          <h2 className="mt-2 font-display text-2xl md:text-3xl font-medium text-[#FAF9F6] leading-snug">
            {pricingSection.consultHeadline}
          </h2>
          <p className="mt-3 text-sm text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
            {pricingSection.consultDescription}
          </p>

          <div className="mt-6 border-t border-white/10 pt-5 space-y-2.5 text-xs text-[#C7C1B5] text-left max-w-md mx-auto lg:mx-0 lg:max-w-none">
            <p className="flex items-start gap-2">
              <span className="text-[#C8A97E]" aria-hidden="true">•</span>
              <span>Wycena oparta o aktualny kurs złota i platyny w dniu zamówienia</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-[#C8A97E]" aria-hidden="true">•</span>
              <span>Możliwość wykonania biżuterii z powierzonego kruszcu klienta</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-[#C8A97E]" aria-hidden="true">•</span>
              <span>Projekt 3D (CAD) i podgląd bryły przed odlaniem wyrobu</span>
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-3">
            <a
              href={phoneHref}
              className="inline-flex h-11 w-full items-center justify-center gap-2 bg-[#C8A97E] px-5 text-xs font-semibold text-[#111113] transition-colors duration-200 hover:bg-[#D8BC95] whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">Zadzwoń ({phoneDisplay})</span>
            </a>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onNavigateDirections}
                className="inline-flex h-11 items-center justify-center gap-2 border border-white/18 bg-[#111113] px-4 text-xs font-medium text-[#FAF9F6] transition-colors duration-200 hover:border-[#C8A97E] hover:text-[#C8A97E] cursor-pointer whitespace-nowrap"
              >
                <MapPin className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                Dojazd
              </button>
              <button
                type="button"
                onClick={onNavigateContact}
                className="h-11 border border-white/14 px-4 text-xs font-medium text-[#D4CFC5] transition-colors duration-200 hover:border-white/35 hover:text-[#FAF9F6] cursor-pointer whitespace-nowrap"
              >
                Kontakt
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
