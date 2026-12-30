import React from 'react';
import { ArrowUpRight, MapPin, Phone } from 'lucide-react';
import { resolveMediaUrl } from '../data/mediaAssets';
import type { WorkshopInfo } from '../data/workshop';
import { PWAInstallButton } from './PWAInstallButton';
import { SocialLinks } from './SocialLinks';
import type { AppTab } from './TopNav';

interface FooterProps {
  workshopInfo: WorkshopInfo;
  onSelectTab: (tab: AppTab) => void;
  onOpenOwnerPanel: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  workshopInfo,
  onSelectTab,
  onOpenOwnerPanel,
}) => {
  const handleNav = (tab: AppTab) => {
    onSelectTab(tab);
  };

  return (
    <footer className="border-t border-white/10 bg-[#0B0B0D] text-[#FAF9F6] py-14 md:py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5 flex flex-col items-center text-center md:items-start md:text-left">
            <div className="flex flex-col items-center gap-4 md:flex-row md:items-start">
              {workshopInfo.logoUrl && (
                <img
                  src={resolveMediaUrl(workshopInfo.logoUrl)}
                  alt={`Logo ${workshopInfo.brandName}`}
                  className="h-20 w-20 sm:h-24 sm:w-24 object-cover bg-[#0B0B0D] border border-[#C8A97E]/25 shrink-0"
                />
              )}
              <div className="min-w-0">
                <p className="font-display text-2xl sm:text-3xl font-medium tracking-[0.01em] text-[#FAF9F6]">
                  {workshopInfo.brandName}
                </p>
                <p className="mt-2.5 text-xs text-[#C7C1B5] leading-relaxed">
                  {workshopInfo.streetAddress}
                  <br />
                  {workshopInfo.postalCity}
                </p>
                <a
                  href={workshopInfo.phoneHref}
                  className="mt-3.5 inline-flex items-center gap-2 text-sm font-medium text-[#FAF9F6] transition-colors hover:text-[#C8A97E]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                  <span className="tabular-nums">{workshopInfo.phoneDisplay}</span>
                </a>
              </div>
            </div>
            <div className="mt-5">
              <SocialLinks
                facebookUrl={workshopInfo.facebookUrl}
                instagramUrl={workshopInfo.instagramUrl}
                variant="compact"
              />
            </div>
          </div>

          <div className="md:col-span-4 text-center md:text-left">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#C8A97E]">
              Nawigacja
            </p>
            <ul className="mt-4 grid grid-cols-2 justify-items-center gap-y-2.5 gap-x-6 text-xs md:justify-items-start">
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('galeria')}
                  className="text-[#D4CFC5] transition-colors hover:text-[#C8A97E] cursor-pointer"
                >
                  Galeria wzorów
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('o-pracowni')}
                  className="text-[#D4CFC5] transition-colors hover:text-[#C8A97E] cursor-pointer"
                >
                  O pracowni
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('cennik')}
                  className="text-[#D4CFC5] transition-colors hover:text-[#C8A97E] cursor-pointer"
                >
                  Cennik usług
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('opinie')}
                  className="text-[#D4CFC5] transition-colors hover:text-[#C8A97E] cursor-pointer"
                >
                  Opinie klientów
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('dojazd')}
                  className="text-[#D4CFC5] transition-colors hover:text-[#C8A97E] cursor-pointer"
                >
                  Dojazd Google Maps
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('kontakt')}
                  className="text-[#D4CFC5] transition-colors hover:text-[#C8A97E] cursor-pointer"
                >
                  Kontakt i telefon
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 flex flex-col items-center text-center md:items-end md:text-right gap-3">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#C8A97E]">
              Pracownia na mapie
            </p>
            <a
              href={workshopInfo.mapsShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 border border-white/18 bg-white/5 px-4 text-xs font-medium text-[#FAF9F6] transition-colors hover:border-[#C8A97E] hover:text-[#C8A97E] whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
              <span>Punkt w Google Maps</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </a>
            <PWAInstallButton />
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center text-center gap-4 border-t border-white/10 pt-6 text-xs text-[#A39D92] md:flex-row md:flex-wrap md:items-center md:justify-between md:text-left">
          <p>© {new Date().getFullYear()} {workshopInfo.fullTitle}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 md:justify-end">
            <span>
              {workshopInfo.footerTagline ||
                'Mokotów · Złotnictwo, modelowanie 3D i druk 3D biżuterii'}
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-white/20">
              ·
            </span>
            <button
              type="button"
              onClick={onOpenOwnerPanel}
              className="text-[#D4CFC5] underline underline-offset-4 transition-colors hover:text-[#C8A97E] cursor-pointer"
            >
              Panel właściciela
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
