import React, { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';

export type AppTab = 'galeria' | 'o-pracowni' | 'cennik' | 'opinie' | 'dojazd' | 'kontakt';

interface TopNavProps {
  brandName: string;
  logoUrl?: string;
  activeTab: AppTab;
  phoneHref: string;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'galeria', label: 'Galeria' },
  { id: 'o-pracowni', label: 'O pracowni' },
  { id: 'cennik', label: 'Cennik' },
  { id: 'opinie', label: 'Opinie' },
  { id: 'dojazd', label: 'Dojazd' },
  { id: 'kontakt', label: 'Kontakt' },
];

export const TopNav: React.FC<TopNavProps> = ({
  brandName,
  activeTab,
  phoneHref,
  onSelectTab,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSelect = (tab: AppTab) => {
    setMobileMenuOpen(false);
    onSelectTab(tab);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 backdrop-blur-md ${
        scrolled
          ? 'border-white/14 bg-[#0E0E10]/96 shadow-[0_8px_28px_rgba(0,0,0,0.45)]'
          : 'border-white/10 bg-[#111113]/92'
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-8 px-6">
        <button
          type="button"
          onClick={() => handleSelect('galeria')}
          className="font-display text-[1.65rem] font-medium tracking-[0.01em] text-[#FAF9F6] whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#C8A97E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A97E]"
        >
          {brandName}
        </button>

        <nav
          aria-label="Nawigacja główna"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-[13px] font-medium tracking-[0.02em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A97E] ${
                  isActive
                    ? 'text-[#FAF9F6]'
                    : 'text-[#A8A297] hover:text-[#FAF9F6]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute right-0 bottom-0 left-0 h-[1.5px] bg-[#C8A97E] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href={phoneHref}
            onClick={() => setMobileMenuOpen(false)}
            className="hidden sm:inline-flex h-10 items-center gap-2 bg-[#C8A97E] px-5 text-xs font-semibold tracking-[0.02em] text-[#111113] transition-colors duration-200 hover:bg-[#D8BC95] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A97E]"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            Zadzwoń
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Zamknij menu' : 'Otwórz menu'}
            className="inline-flex h-11 w-11 items-center justify-center text-[#FAF9F6] md:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#141416] px-6 py-4 md:hidden">
          <nav aria-label="Nawigacja mobilna" className="flex flex-col gap-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex h-12 items-center justify-center gap-2 border-b border-white/8 text-center text-sm font-medium whitespace-nowrap cursor-pointer ${
                    isActive ? 'text-[#C8A97E]' : 'text-[#FAF9F6]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#C8A97E]"
                    />
                  )}
                </button>
              );
            })}
            <a
              href={phoneHref}
              onClick={() => setMobileMenuOpen(false)}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 bg-[#C8A97E] text-xs font-semibold text-[#111113] transition-colors hover:bg-[#D8BC95]"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              Zadzwoń do pracowni
            </a>
          </nav>
        </div>
      )}
    </header>
  );
};
