import React from 'react';
import { ArrowRight } from 'lucide-react';
import { resolveMediaUrl } from '../data/mediaAssets';
import type { AboutContent } from '../data/workshop';

interface AboutViewProps {
  aboutContent: AboutContent;
  onNavigateContact: () => void;
  onNavigateDirections: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({
  aboutContent,
  onNavigateContact,
  onNavigateDirections,
}) => {
  return (
    <div>
      {/* Editorial Intro Split */}
      <section className="border-b border-white/10 bg-[#111113]">
        <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-medium tracking-[0.16em] text-[#C8A97E] uppercase">
                {aboutContent.kicker}
              </p>
              <h1 className="mt-3 text-4xl md:text-5xl font-medium tracking-[-0.015em] text-[#FAF9F6] leading-[1.06]">
                {aboutContent.headline}
              </h1>
              <p className="mt-5 text-[15px] md:text-base text-[#D4CFC5] leading-relaxed">
                {aboutContent.leadParagraph}
              </p>
              <p className="mt-4 text-sm text-[#C7C1B5] leading-relaxed">
                {aboutContent.secondaryParagraph}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onNavigateContact}
                  className="inline-flex h-11 items-center gap-2 bg-[#C8A97E] px-6 text-xs font-semibold text-[#111113] transition-colors duration-200 hover:bg-[#D8BC95] cursor-pointer whitespace-nowrap"
                >
                  Kontakt z pracownią
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onNavigateDirections}
                  className="h-11 border border-white/18 bg-white/5 px-5 text-xs font-medium text-[#FAF9F6] transition-colors duration-200 hover:border-[#C8A97E] hover:text-[#C8A97E] cursor-pointer whitespace-nowrap"
                >
                  Sprawdź dojazd
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full border border-[#C8A97E]/30 bg-[#18181B] p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                <div className="aspect-[4/3] lg:h-full w-full overflow-hidden bg-[#1E1E22]">
                  <img
                    src={resolveMediaUrl(aboutContent.image)}
                    alt="Mistrz złotnik przy stole warsztatowym w pracowni Jubiler Wołoska"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="mx-auto max-w-6xl px-6 py-16 border-b border-white/10">
        <p className="text-xs font-medium tracking-[0.14em] text-[#C8A97E] uppercase">
          Zakres pracowni
        </p>
        <h2 className="mt-2 text-3xl md:text-4xl font-medium text-[#FAF9F6] tracking-tight">
          Czym się zajmujemy
        </h2>
        <div className="mt-9 grid gap-6 md:grid-cols-2">
          {aboutContent.pillars.map((pillar, idx) => (
            <div
              key={`${pillar.title}-${idx}`}
              className="border border-white/10 bg-[#18181B] p-7 transition-colors hover:border-[#C8A97E]/50"
            >
              <span className="text-xs font-medium tracking-[0.08em] text-[#C8A97E] tabular-nums">
                {String(idx + 1).padStart(2, '0')}.
              </span>
              <h3 className="mt-2 text-2xl font-medium text-[#FAF9F6]">{pillar.title}</h3>
              <p className="mt-3 text-sm text-[#C7C1B5] leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Techniques */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-xs font-medium tracking-[0.14em] text-[#C8A97E] uppercase">
          Warsztat i precyzja
        </p>
        <h2 className="mt-2 text-3xl md:text-4xl font-medium text-[#FAF9F6] tracking-tight">
          Techniki pracy przy stole złotniczym
        </h2>
        <div className="mt-9 grid gap-x-10 gap-y-9 md:grid-cols-2">
          {aboutContent.techniques.map((tech, idx) => (
            <div key={`${tech.index}-${idx}`} className="border-t border-white/12 pt-6">
              <h3 className="text-2xl font-medium text-[#FAF9F6]">
                <span className="mr-2.5 font-sans text-xs font-medium tracking-[0.06em] text-[#C8A97E] tabular-nums">
                  {tech.index}
                </span>
                {tech.title}
              </h3>
              <p className="mt-3 text-sm text-[#C7C1B5] leading-relaxed">
                {tech.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Heritage Section */}
      <section className="border-t border-white/10 bg-[#18181B] py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-medium tracking-[0.14em] text-[#C8A97E] uppercase">
                {aboutContent.historyKicker}
              </p>
              <h2 className="mt-3 text-3xl md:text-4xl font-medium text-[#FAF9F6] leading-tight">
                {aboutContent.historyTitle}
              </h2>
            </div>
            <div className="lg:col-span-8 space-y-5 text-sm md:text-base text-[#D4CFC5] leading-relaxed">
              {aboutContent.historyParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
