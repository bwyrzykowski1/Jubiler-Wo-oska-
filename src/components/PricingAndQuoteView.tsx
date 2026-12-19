import React from 'react';
import { MapPin, Phone } from 'lucide-react';
import type { PricingSectionContent, ServicePriceItem } from '../data/workshop';

interface PricingAndQuoteViewProps {
  pricingSection: PricingSectionContent;
  servicePrices: ServicePriceItem[];
  bespokePrices: ServicePriceItem[];
  phoneDisplay: string;
  phoneHref: string;
  onNavigateContact: () => void;
  onNavigateDirections: () => void;
}

export const PricingAndQuoteView: React.FC<PricingAndQuoteViewProps> = ({
  pricingSection,
  servicePrices,
  bespokePrices,
  phoneDisplay,
  phoneHref,
  onNavigateContact,
  onNavigateDirections,
}) => {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14 md:py-18">
      <div className="border-b border-white/10 pb-9">
        <p className="text-xs font-medium tracking-[0.16em] text-[#C8A97E] uppercase">
          {pricingSection.kicker}
        </p>
        <h1 className="mt-3 text-4xl md:text-5xl font-medium tracking-[-0.015em] text-[#FAF9F6]">
          {pricingSection.headline}
        </h1>
        <p className="mt-3.5 max-w-2xl text-sm md:text-base text-[#C7C1B5] leading-relaxed">
          {pricingSection.description}
        </p>
      </div>

      {/* Price Tables */}
      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section className="border border-white/10 bg-[#18181B] p-6 md:p-8">
          <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#C8A97E]">
                01 · Serwis
              </p>
              <h2 className="mt-1 text-2xl md:text-3xl font-medium text-[#FAF9F6]">
                Naprawy i serwis złotniczy
              </h2>
            </div>
            <span className="text-[11px] text-[#A39D92] shrink-0">Cena / czas</span>
          </div>
          <div className="divide-y divide-white/10">
            {servicePrices.map((row, idx) => (
              <div
                key={`${row.service}-${idx}`}
                className="py-4 flex items-start justify-between gap-4 transition-colors hover:bg-white/[0.03] -mx-2 px-2"
              >
                <div>
                  <p className="text-sm font-medium text-[#FAF9F6]">{row.service}</p>
                  <p className="mt-1 text-xs text-[#C7C1B5] leading-relaxed">{row.details}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-[#FAF9F6] tabular-nums">{row.price}</p>
                  <p className="mt-0.5 text-xs text-[#C8A97E] tabular-nums">{row.turnaround}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-white/10 bg-[#18181B] p-6 md:p-8">
          <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#C8A97E]">
                02 · Na zamówienie i 3D
              </p>
              <h2 className="mt-1 text-2xl md:text-3xl font-medium text-[#FAF9F6]">
                Realizacje indywidualne
              </h2>
            </div>
            <span className="text-[11px] text-[#A39D92] shrink-0">Cena / czas</span>
          </div>
          <div className="divide-y divide-white/10">
            {bespokePrices.map((row, idx) => (
              <div
                key={`${row.service}-${idx}`}
                className="py-4 flex items-start justify-between gap-4 transition-colors hover:bg-white/[0.03] -mx-2 px-2"
              >
                <div>
                  <p className="text-sm font-medium text-[#FAF9F6]">{row.service}</p>
                  <p className="mt-1 text-xs text-[#C7C1B5] leading-relaxed">{row.details}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-[#FAF9F6] tabular-nums">{row.price}</p>
                  <p className="mt-0.5 text-xs text-[#C8A97E] tabular-nums">{row.turnaround}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Consultation Banner */}
      <section className="mt-14 border border-[#C8A97E]/30 bg-[#18181B] p-7 md:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.14em] text-[#C8A97E] uppercase">
              {pricingSection.consultKicker}
            </p>
            <h2 className="mt-2 text-2xl md:text-3xl font-medium text-[#FAF9F6]">
              {pricingSection.consultHeadline}
            </h2>
            <p className="mt-2.5 text-sm text-[#C7C1B5] leading-relaxed">
              {pricingSection.consultDescription}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={phoneHref}
              className="inline-flex h-11 items-center gap-2 bg-[#C8A97E] px-5 text-xs font-semibold text-[#111113] transition-colors duration-200 hover:bg-[#D8BC95] whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">Zadzwoń ({phoneDisplay})</span>
            </a>
            <button
              type="button"
              onClick={onNavigateDirections}
              className="inline-flex h-11 items-center gap-2 border border-white/18 bg-[#111113] px-5 text-xs font-medium text-[#FAF9F6] transition-colors duration-200 hover:border-[#C8A97E] hover:text-[#C8A97E] cursor-pointer whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
              Dojazd do pracowni
            </button>
            <button
              type="button"
              onClick={onNavigateContact}
              className="h-11 border border-white/14 px-5 text-xs font-medium text-[#D4CFC5] transition-colors duration-200 hover:border-white/35 hover:text-[#FAF9F6] cursor-pointer whitespace-nowrap"
            >
              Dane kontaktowe
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
