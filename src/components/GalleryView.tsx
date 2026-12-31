import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gem,
  Image as ImageIcon,
  Maximize2,
  Phone,
  RotateCcw,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  getCatalogNumber,
  getPieceImages,
  mergeGemstoneTypes,
  mergeProductCategories,
  PRECIOUS_METALS,
} from '../data/jewelry';
import type {
  GemstoneType,
  JewelryPiece,
  PreciousMetal,
  ProductCategory,
} from '../data/jewelry';
import { resolveMediaUrl } from '../data/mediaAssets';
import type {
  GallerySectionContent,
  HeroContent,
  HomeServiceItem,
  ProcessSectionContent,
} from '../data/workshop';
import { ImageLightbox } from './ImageLightbox';

interface GalleryViewProps {
  products: JewelryPiece[];
  productCategories?: string[];
  gemstoneTypes?: string[];
  heroContent: HeroContent;
  homeServices: HomeServiceItem[];
  gallerySection: GallerySectionContent;
  processSection: ProcessSectionContent;
  phoneDisplay: string;
  phoneHref: string;
  onContactAboutPiece: () => void;
  onNavigateAbout: () => void;
  onNavigatePricing: () => void;
}

type SortOrder = 'newest' | 'code-asc' | 'code-desc';

export const GalleryView: React.FC<GalleryViewProps> = ({
  products,
  productCategories,
  gemstoneTypes,
  heroContent,
  homeServices,
  gallerySection,
  processSection,
  phoneDisplay,
  phoneHref,
  onContactAboutPiece,
  onNavigateAbout,
  onNavigatePricing,
}) => {
  const availableCategories = useMemo(
    () => ['Wszystkie', ...mergeProductCategories(productCategories, products)],
    [productCategories, products]
  );

  const availableGemstones = useMemo(
    () => ['Wszystkie kamienie', ...mergeGemstoneTypes(gemstoneTypes, products)],
    [gemstoneTypes, products]
  );

  const [selectedCategory, setSelectedCategory] = useState<'Wszystkie' | ProductCategory>('Wszystkie');
  const [selectedMetal, setSelectedMetal] = useState<'Wszystkie kruszce' | PreciousMetal>('Wszystkie kruszce');
  const [selectedGemstone, setSelectedGemstone] = useState<'Wszystkie kamienie' | GemstoneType>('Wszystkie kamienie');
  const [only3dModels, setOnly3dModels] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [activePiece, setActivePiece] = useState<JewelryPiece | null>(null);
  const [modalMediaMode, setModalMediaMode] = useState<'photo' | '3d'>('photo');
  const [modalPhotoIndex, setModalPhotoIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxInitialPhotoIndex, setLightboxInitialPhotoIndex] = useState(0);
  const [modalZoomActive, setModalZoomActive] = useState(false);
  const [modalZoomOrigin, setModalZoomOrigin] = useState({ x: 50, y: 50 });
  const [copiedModalCode, setCopiedModalCode] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const isHeroSvg =
    /\.svg(\?.*)?$/i.test(heroContent.image) ||
    heroContent.image.startsWith('data:image/svg+xml');
  const isKnownSquareLogo = (imgUrl: string) =>
    imgUrl.includes('/assets/logo.jpg') ||
    imgUrl.includes('Gemini_Generated_Image_4ccfbceba7e41919_61f72329');

  const [heroIsSquare, setHeroIsSquare] = useState<boolean>(
    () => isHeroSvg || isKnownSquareLogo(heroContent.image)
  );

  useEffect(() => {
    setHeroIsSquare(isHeroSvg || isKnownSquareLogo(heroContent.image));
    setFailedImages((prev) => {
      if (!prev.hero) return prev;
      const next = { ...prev };
      delete next.hero;
      return next;
    });
  }, [heroContent.image, isHeroSvg]);

  useEffect(() => {
    if (!availableCategories.includes(selectedCategory)) {
      setSelectedCategory('Wszystkie');
    }
  }, [availableCategories, selectedCategory]);

  useEffect(() => {
    if (!availableGemstones.includes(selectedGemstone)) {
      setSelectedGemstone('Wszystkie kamienie');
    }
  }, [availableGemstones, selectedGemstone]);

  const openPieceModal = (piece: JewelryPiece, mode: 'photo' | '3d' = 'photo') => {
    setModalMediaMode(mode === '3d' && piece.model3dUrl ? '3d' : 'photo');
    setModalPhotoIndex(0);
    setModalZoomActive(false);
    setActivePiece(piece);
  };

  const closePieceModal = () => {
    setActivePiece(null);
    setModalMediaMode('photo');
    setModalPhotoIndex(0);
    setModalZoomActive(false);
  };

  const count3dModels = useMemo(
    () => products.filter((item) => Boolean(item.model3dUrl)).length,
    [products]
  );

  const featured3dPiece = useMemo(
    () => products.find((item) => Boolean(item.model3dUrl)) || null,
    [products]
  );

  const filteredItems = useMemo(() => {
    const filtered = products.filter((item) => {
      const catMatch = selectedCategory === 'Wszystkie' || item.category === selectedCategory;
      const metalMatch = selectedMetal === 'Wszystkie kruszce' || item.metal === selectedMetal;
      const gemMatch = selectedGemstone === 'Wszystkie kamienie' || item.gemstone === selectedGemstone;
      const model3dMatch = !only3dModels || Boolean(item.model3dUrl);
      return catMatch && metalMatch && gemMatch && model3dMatch;
    });

    if (sortOrder === 'code-asc') {
      return [...filtered].sort((a, b) =>
        getCatalogNumber(a).localeCompare(getCatalogNumber(b), 'pl', { numeric: true })
      );
    }
    if (sortOrder === 'code-desc') {
      return [...filtered].sort((a, b) =>
        getCatalogNumber(b).localeCompare(getCatalogNumber(a), 'pl', { numeric: true })
      );
    }
    return [...filtered].sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
  }, [products, selectedCategory, selectedMetal, selectedGemstone, only3dModels, sortOrder]);

  useEffect(() => {
    if (!activePiece || lightboxIndex !== null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActivePiece(null);
        setModalMediaMode('photo');
        setModalZoomActive(false);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        const list = filteredItems.length > 0 ? filteredItems : products;
        if (list.length <= 1) return;
        const idx = list.findIndex((item) => item.id === activePiece.id);
        if (idx === -1) return;
        const delta = event.key === 'ArrowRight' ? 1 : -1;
        const nextPiece = list[(idx + delta + list.length) % list.length];
        setActivePiece(nextPiece);
        setModalMediaMode((prev) => (prev === '3d' && nextPiece.model3dUrl ? '3d' : 'photo'));
        setModalPhotoIndex(0);
        setModalZoomActive(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activePiece, lightboxIndex, filteredItems, products]);

  const hasActiveFilters =
    selectedCategory !== 'Wszystkie' ||
    selectedMetal !== 'Wszystkie kruszce' ||
    selectedGemstone !== 'Wszystkie kamienie' ||
    only3dModels;

  const resetFilters = () => {
    setSelectedCategory('Wszystkie');
    setSelectedMetal('Wszystkie kruszce');
    setSelectedGemstone('Wszystkie kamienie');
    setOnly3dModels(false);
    setSortOrder('newest');
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openLightboxForPiece = (piece: JewelryPiece, initialPhoto = 0) => {
    const idx = filteredItems.findIndex((item) => item.id === piece.id);
    if (idx !== -1) {
      setLightboxInitialPhotoIndex(initialPhoto);
      setLightboxIndex(idx);
    }
  };

  const handleModalImagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    setModalZoomOrigin({ x, y });
    if (!modalZoomActive) {
      setModalZoomActive(true);
    }
  };

  return (
    <div>
      {/* Dark Luxury Boutique Hero Split */}
      <section className="border-b border-white/10 bg-[#111113]">
        <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="flex flex-col items-center text-center justify-center lg:col-span-6 lg:items-start lg:text-left">
              <p className="text-xs font-medium tracking-[0.16em] text-[#C8A97E] uppercase">
                {heroContent.kicker}
              </p>
              <h1 className="mt-4 text-[clamp(1.02rem,5.1vw,2.05rem)] lg:text-[clamp(1.45rem,2.25vw,2.05rem)] font-medium tracking-[-0.015em] text-[#FAF9F6] leading-[1.14] whitespace-nowrap [text-wrap:nowrap]">
                {heroContent.headline}
              </h1>
              <p className="mt-5 max-w-xl text-[15px] md:text-base text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
                {heroContent.subheadline}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
                <button
                  type="button"
                  onClick={() => scrollToSection('kolekcja-katalog')}
                  className="inline-flex h-11 items-center gap-2 bg-[#C8A97E] px-6 text-xs font-semibold tracking-[0.02em] text-[#111113] transition-colors duration-200 hover:bg-[#D8BC95] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A97E]"
                >
                  Przeglądaj kolekcję
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('proces-3d-rzemioslo')}
                  className="inline-flex h-11 items-center gap-2 border border-white/18 bg-white/5 px-5 text-xs font-medium text-[#FAF9F6] transition-colors duration-200 hover:border-[#C8A97E] hover:text-[#C8A97E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A97E]"
                >
                  <Box className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                  Proces 3D i rzemiosło
                </button>
              </div>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={onNavigateAbout}
                  className="inline-flex items-center gap-1.5 border-b border-white/25 pb-0.5 text-xs font-medium text-[#C7C1B5] transition-colors hover:border-[#C8A97E] hover:text-[#FAF9F6] whitespace-nowrap cursor-pointer"
                >
                  Poznaj pracownię przy ul. Wołoskiej
                </button>
              </div>
            </div>

            <div className="flex flex-col lg:col-span-6">
              <div
                className={`border border-[#C8A97E]/30 bg-[#0B0B0D] shadow-[0_24px_60px_rgba(0,0,0,0.55)] ${
                  heroIsSquare ? 'mx-auto w-full max-w-[500px] p-2' : 'w-full p-2.5'
                }`}
              >
                <div
                  className={`flex w-full items-center justify-center overflow-hidden bg-[#0A0A0B] ${
                    heroIsSquare ? 'aspect-square' : 'aspect-[16/10]'
                  } ${isHeroSvg ? 'p-4 sm:p-6' : ''}`}
                >
                  {!failedImages['hero'] ? (
                    <img
                      src={resolveMediaUrl(heroContent.image)}
                      alt="Logo pracowni Jubiler Wołoska"
                      referrerPolicy="no-referrer"
                      onLoad={(e) => {
                        const img = e.currentTarget;
                        if (img.naturalWidth && img.naturalHeight) {
                          setHeroIsSquare(img.naturalWidth / img.naturalHeight < 1.25);
                        }
                      }}
                      onError={() => setFailedImages((prev) => ({ ...prev, hero: true }))}
                      className={
                        heroIsSquare || isHeroSvg
                          ? 'h-full w-full object-contain'
                          : 'h-full w-full object-cover'
                      }
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center text-[#A39D92]">
                      <Gem className="h-8 w-8 text-[#C8A97E]" aria-hidden="true" />
                      <span className="mt-2 font-display text-xl text-[#FAF9F6]">
                        Jubiler Wołoska — Kolekcja Autorska
                      </span>
                    </div>
                  )}
                </div>
              </div>
              {(heroContent.captionLeft?.trim() || heroContent.captionRight?.trim()) && (
                <div
                  className={`mt-3 flex items-center gap-2 text-[10.5px] sm:text-[11px] tracking-[0.01em] text-[#A39D92] w-full ${
                    heroContent.captionLeft?.trim() && heroContent.captionRight?.trim()
                      ? 'justify-between flex-wrap'
                      : 'justify-center text-center'
                  }`}
                >
                  {heroContent.captionLeft?.trim() && (
                    <span className="sm:whitespace-nowrap">{heroContent.captionLeft}</span>
                  )}
                  {heroContent.captionRight?.trim() && (
                    <span className="sm:whitespace-nowrap">{heroContent.captionRight}</span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Editable Offered Services Strip */}
      {homeServices.length > 0 && (
        <section aria-label="Oferowane usługi pracowni" className="border-b border-white/10 bg-[#18181B]">
          <div className="mx-auto max-w-6xl px-6 py-10 md:py-12">
            <div className="flex flex-col items-center text-center gap-3 border-b border-white/10 pb-4 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:text-left">
              <p className="text-xs font-medium tracking-[0.14em] text-[#C8A97E] uppercase">
                Usługi, jakie oferujemy
              </p>
              <button
                type="button"
                onClick={onNavigatePricing}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4CFC5] transition-colors hover:text-[#C8A97E] cursor-pointer"
              >
                Zobacz orientacyjny cennik
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {homeServices.map((service, idx) => (
                <div
                  key={`${service.title}-${idx}`}
                  className="border-t border-white/10 pt-4 text-center sm:border-t-0 sm:pt-0 sm:border-l sm:border-white/10 sm:pl-5 sm:text-left first:border-t-0 first:pt-0 first:sm:border-l-0 first:sm:pl-0"
                >
                  <div className="flex items-baseline justify-center gap-2.5 sm:justify-start">
                    <span className="text-[11px] font-medium tracking-[0.08em] text-[#C8A97E] tabular-nums">
                      {service.index || String(idx + 1).padStart(2, '0')}
                    </span>
                    <h2 className="font-sans text-sm font-semibold text-[#FAF9F6]">
                      {service.title}
                    </h2>
                  </div>
                  <p className="mt-2 text-xs text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
                    {service.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gallery & Interactive Filters */}
      <section id="kolekcja-katalog" className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="flex flex-col items-center text-center gap-4 border-b border-white/10 pb-7 md:flex-row md:items-end md:justify-between md:text-left">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#C8A97E] uppercase">
              {gallerySection.kicker}
            </p>
            <h2 className="mt-2 text-3xl md:text-4xl font-medium text-[#FAF9F6] tracking-tight">
              {gallerySection.headline}
            </h2>
            <p className="mt-2 mx-auto max-w-2xl text-sm text-[#C7C1B5] leading-relaxed text-justify hyphens-auto md:mx-0">
              {gallerySection.description}
            </p>
          </div>
          <p className="text-xs font-medium text-[#A39D92] tabular-nums whitespace-nowrap">
            Wyświetlono {filteredItems.length} z {products.length} wzorów
          </p>
        </div>

        {/* Category Tabs + 3D Filter Toggle */}
        <div className="mt-7 space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-3 md:justify-between">
            <div
              className="flex flex-wrap items-center justify-center gap-2 md:justify-start"
              role="tablist"
              aria-label="Kategorie produktów"
            >
              {availableCategories.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`h-10 border px-4 text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A97E] ${
                      active
                        ? 'border-[#C8A97E] bg-[#C8A97E] text-[#111113] font-semibold'
                        : 'border-white/14 bg-[#18181B] text-[#D4CFC5] hover:border-[#C8A97E] hover:text-[#FAF9F6]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {count3dModels > 0 && (
              <button
                type="button"
                aria-pressed={only3dModels}
                onClick={() => setOnly3dModels((prev) => !prev)}
                className={`inline-flex h-10 items-center gap-2 border px-4 text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A97E] ${
                  only3dModels
                    ? 'border-[#C8A97E] bg-[#C8A97E] text-[#111113] font-semibold'
                    : 'border-[#C8A97E]/60 bg-[#C8A97E]/10 text-[#E6CFAF] hover:bg-[#C8A97E] hover:text-[#111113]'
                }`}
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tylko z widokiem 3D</span>
                <span className="tabular-nums opacity-85">({count3dModels})</span>
              </button>
            )}
          </div>

          <div className="grid gap-3 border border-white/10 bg-[#18181B] p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="filter-metal" className="block text-xs font-medium text-[#C7C1B5] mb-1.5">
                Kruszec
              </label>
              <select
                id="filter-metal"
                value={selectedMetal}
                onChange={(e) => setSelectedMetal(e.target.value as 'Wszystkie kruszce' | PreciousMetal)}
                className="h-11 w-full border border-white/14 bg-[#111113] px-3 text-sm text-[#FAF9F6] focus:border-[#C8A97E] focus:outline-none"
              >
                {PRECIOUS_METALS.map((metal) => (
                  <option key={metal} value={metal}>
                    {metal}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-gemstone" className="block text-xs font-medium text-[#C7C1B5] mb-1.5">
                Kamień szlachetny
              </label>
              <select
                id="filter-gemstone"
                value={selectedGemstone}
                onChange={(e) => setSelectedGemstone(e.target.value as 'Wszystkie kamienie' | GemstoneType)}
                className="h-11 w-full border border-white/14 bg-[#111113] px-3 text-sm text-[#FAF9F6] focus:border-[#C8A97E] focus:outline-none"
              >
                {availableGemstones.map((gem) => (
                  <option key={gem} value={gem}>
                    {gem}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sort-order" className="block text-xs font-medium text-[#C7C1B5] mb-1.5">
                Sortowanie
              </label>
              <select
                id="sort-order"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                className="h-11 w-full border border-white/14 bg-[#111113] px-3 text-sm text-[#FAF9F6] focus:border-[#C8A97E] focus:outline-none"
              >
                <option value="newest">Najnowsze wzory</option>
                <option value="code-asc">Nr katalogowy: rosnąco</option>
                <option value="code-desc">Nr katalogowy: malejąco</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={resetFilters}
                disabled={!hasActiveFilters && sortOrder === 'newest'}
                className="inline-flex h-11 w-full items-center justify-center gap-2 border border-white/14 bg-[#111113] px-4 text-xs font-medium text-[#FAF9F6] transition-colors hover:border-[#C8A97E] hover:text-[#C8A97E] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Resetuj filtry
              </button>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-10 border border-white/10 bg-[#18181B] p-12 text-center">
            <p className="font-display text-2xl text-[#FAF9F6]">
              Brak wzorów spełniających wybrane kryteria
            </p>
            <p className="mt-2 text-sm text-[#C7C1B5]">
              Każde połączenie kruszcu i kamienia możemy zaprojektować w 3D i wykonać na
              indywidualne zamówienie w naszej pracowni.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="bg-[#C8A97E] px-5 py-2.5 text-xs font-semibold text-[#111113] transition-colors hover:bg-[#D8BC95] cursor-pointer"
              >
                Pokaż wszystkie wzory
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-9 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((piece, idx) => {
              const has3d = Boolean(piece.model3dUrl);
              const piecePhotos = getPieceImages(piece);
              return (
                <article
                  key={piece.id}
                  className={`group relative flex flex-col border bg-[#18181B] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(0,0,0,0.45)] ${
                    has3d
                      ? 'border-[#C8A97E]/75 hover:border-[#C8A97E]'
                      : 'border-white/10 hover:border-white/25'
                  }`}
                >
                  {/* Direct 3D Viewer Trigger for 3D-Enabled Pieces */}
                  {has3d && (
                    <button
                      type="button"
                      onClick={() => openPieceModal(piece, '3d')}
                      aria-label={`Otwórz interaktywny model 3D: ${piece.name}`}
                      title="Otwórz wizualizację 3D"
                      className="absolute left-3.5 top-3.5 z-10 inline-flex h-9 items-center gap-1.5 border border-[#C8A97E]/80 bg-[#111113]/92 px-3 text-[11px] font-medium tracking-[0.04em] text-[#FAF9F6] backdrop-blur-xs transition-colors duration-200 hover:bg-[#C8A97E] hover:text-[#111113] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A97E]"
                    >
                      <Box className="h-3.5 w-3.5 text-[#C8A97E] group-hover:text-current" aria-hidden="true" />
                      <span>Widok 3D</span>
                    </button>
                  )}

                  {/* Quick Fullscreen Lightbox Trigger */}
                  {!failedImages[piece.id] && (
                    <button
                      type="button"
                      onClick={() => {
                        setLightboxInitialPhotoIndex(0);
                        setLightboxIndex(idx);
                      }}
                      aria-label={`Powiększ zdjęcie: ${piece.name}`}
                      title="Powiększ zdjęcie"
                      className="absolute right-3.5 top-3.5 z-10 flex h-10 w-10 items-center justify-center border border-white/20 bg-[#111113]/85 text-[#FAF9F6] backdrop-blur-xs transition-all duration-200 hover:border-[#C8A97E] hover:bg-[#C8A97E] hover:text-[#111113] sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A97E]"
                    >
                      <ZoomIn className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openPieceModal(piece, 'photo')}
                    className="flex flex-1 flex-col w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A97E]"
                  >
                    <div className="p-2 pb-0">
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#111113] border border-white/8">
                        {!failedImages[piece.id] ? (
                          <img
                            src={resolveMediaUrl(piecePhotos[0] || piece.image)}
                            alt={`${piece.name} — ${piece.metal}, ${piece.gemstone}`}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={() => setFailedImages((prev) => ({ ...prev, [piece.id]: true }))}
                            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.035]"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#A39D92]">
                            <Gem className="h-6 w-6 text-[#C8A97E]" aria-hidden="true" />
                            <span className="mt-2 text-xs font-medium text-[#FAF9F6]">{piece.name}</span>
                          </div>
                        )}
                        {piecePhotos.length > 1 && !failedImages[piece.id] && (
                          <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 border border-white/15 bg-[#111113]/82 px-2 py-0.5 text-[10.5px] font-medium text-[#EAE5DC] backdrop-blur-xs tabular-nums">
                            <ImageIcon className="h-3 w-3 text-[#C8A97E]" aria-hidden="true" />
                            {piecePhotos.length} zdjęcia
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-5 text-center sm:text-left">
                      <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#A39D92] sm:flex-nowrap sm:justify-between">
                        <span className="truncate">
                          {piece.category} · {piece.metal}
                        </span>
                        {piece.isNew && (
                          <span className="text-[11px] font-medium text-[#C8A97E] shrink-0">
                            Nowość
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2 text-xl font-medium text-[#FAF9F6] leading-snug">
                        {piece.name}
                      </h3>

                      <p className="mt-1 text-xs text-[#C7C1B5]">{piece.gemstone}</p>

                      <div className="mt-auto pt-5">
                        <div className="flex items-baseline justify-between border-t border-white/10 pt-3.5">
                          <span className="text-[13px] font-semibold tracking-[0.04em] text-[#FAF9F6] tabular-nums">
                            Nr kat. {getCatalogNumber(piece, idx)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C8A97E] group-hover:underline">
                            {has3d && <Box className="h-3.5 w-3.5" aria-hidden="true" />}
                            {has3d ? 'Model 3D i szczegóły' : 'Szczegóły wzoru'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Deep Obsidian Section: Editable 3D CAD, 3D Printing & Craft Process */}
      <section
        id="proces-3d-rzemioslo"
        aria-labelledby="process-heading"
        className="border-t border-white/10 bg-[#0B0B0D] text-[#FAF9F6] py-16 md:py-22"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col items-center text-center gap-6 lg:flex-row lg:items-end lg:justify-between lg:text-left">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.16em] text-[#C8A97E] uppercase">
                {processSection.kicker}
              </p>
              <h2
                id="process-heading"
                className="mt-3 text-3xl md:text-5xl font-medium tracking-[-0.015em] text-[#FAF9F6] leading-[1.08]"
              >
                {processSection.headline}
              </h2>
              <p className="mt-4 text-sm md:text-base text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
                {processSection.description}
              </p>
            </div>

            {featured3dPiece && (
              <button
                type="button"
                onClick={() => openPieceModal(featured3dPiece, '3d')}
                className="group inline-flex h-11 items-center gap-2 border border-[#C8A97E] bg-[#C8A97E]/12 px-5 text-xs font-medium text-[#FAF9F6] transition-colors duration-200 hover:bg-[#C8A97E] hover:text-[#111113] whitespace-nowrap shrink-0 self-center lg:self-auto cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A97E]"
              >
                <Box className="h-4 w-4 text-[#C8A97E] transition-colors group-hover:text-[#111113]" aria-hidden="true" />
                Zobacz przykładowy model 3D
              </button>
            )}
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {processSection.steps.map((item, idx) => (
              <div key={`${item.step}-${idx}`} className="border-t border-white/14 pt-6 text-center sm:text-left">
                <p className="text-xs font-medium tracking-[0.08em] text-[#C8A97E] tabular-nums">
                  {item.step || `${String(idx + 1).padStart(2, '0')}.`}
                </p>
                <h3 className="mt-2.5 text-xl font-medium text-[#FAF9F6] leading-snug">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-xs md:text-[13px] text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-3.5 border-t border-white/10 pt-8 lg:justify-start">
            <button
              type="button"
              onClick={onNavigateAbout}
              className="inline-flex h-11 items-center gap-2 bg-[#C8A97E] px-6 text-xs font-semibold text-[#111113] transition-colors duration-200 hover:bg-[#D8BC95] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A97E]"
            >
              Poznaj pełną ofertę pracowni
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <a
              href={phoneHref}
              className="inline-flex h-11 items-center gap-2 border border-white/18 bg-white/5 px-5 text-xs font-medium text-[#FAF9F6] transition-colors duration-200 hover:border-[#C8A97E] hover:text-[#C8A97E] whitespace-nowrap shrink-0"
            >
              <Phone className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
              <span className="tabular-nums">Porozmawiaj ze złotnikiem ({phoneDisplay})</span>
            </a>
          </div>
        </div>
      </section>

      {/* Local SEO & Visible FAQ Section (Synced with Schema.org FAQPage) */}
      <section
        aria-labelledby="mokotow-faq-heading"
        className="border-t border-white/10 bg-[#111113] py-16 md:py-20"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <p className="text-xs font-medium tracking-[0.16em] text-[#C8A97E] uppercase">
              Jubiler i złotnik · Warszawa Mokotów
            </p>
            <h2
              id="mokotow-faq-heading"
              className="mt-3 text-3xl md:text-4xl font-medium tracking-[-0.015em] text-[#FAF9F6] leading-tight"
            >
              Pracownia jubilerska na Mokotowie — najczęstsze pytania
            </h2>
            <p className="mt-3.5 mx-auto max-w-2xl text-sm md:text-base text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
              Szukasz sprawdzonego jubilera w Warszawie lub złotnika na Mokotowie? W naszej
              pracowni przy ul. Wołoskiej i Odyńca (pawilon 7) wykonujemy naprawy biżuterii na
              miejscu, przeróbki złota oraz autorskie pierścionki i obrączki bez pośredników — dla
              klientów z Górnego i Starego Mokotowa, Wierzbna, Służewca oraz całej Warszawy.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <article className="border border-white/10 bg-[#18181B] p-6 md:p-7">
              <h3 className="text-xl font-medium text-[#FAF9F6] text-center md:text-left">
                Gdzie znajduje się pracownia Jubiler Wołoska na Mokotowie w Warszawie?
              </h3>
              <p className="mt-3 text-sm text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
                Nasza pracownia złotnicza mieści się w Warszawie na Mokotowie przy zbiegu ul.
                Wołoskiej i ul. Antoniego Edwarda Odyńca (Bazarek Wołoska, pawilon 7, 02-507
                Warszawa) — w odległości krótkiego spaceru od stacji metra M1 Racławicka i M1
                Wierzbno oraz przystanków tramwajowych przy ul. Wołoskiej.
              </p>
            </article>

            <article className="border border-white/10 bg-[#18181B] p-6 md:p-7">
              <h3 className="text-xl font-medium text-[#FAF9F6] text-center md:text-left">
                Jakie naprawy biżuterii wykonujecie na miejscu w pracowni na Mokotowie?
              </h3>
              <p className="mt-3 text-sm text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
                Na miejscu wykonujemy większość napraw biżuterii złotej i srebrnej: lutowanie
                zerwanych łańcuszków i bransoletek (od 40 zł srebro, od 80 zł złoto), zmianę
                rozmiaru pierścionków i obrączek (od 60 zł srebro, od 120 zł złoto), oprawę i
                wymianę kamieni szlachetnych, czyszczenie ultradźwiękowe, polerowanie oraz
                rodowanie białego złota i srebra.
              </p>
            </article>

            <article className="border border-white/10 bg-[#18181B] p-6 md:p-7">
              <h3 className="text-xl font-medium text-[#FAF9F6] text-center md:text-left">
                Czy wykonujecie biżuterię na zamówienie i przeróbki z powierzonego złota?
              </h3>
              <p className="mt-3 text-sm text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
                Tak. Jako kameralny złotnik w Warszawie projektujemy autorskie pierścionki
                zaręczynowe, obrączki ślubne, zawieszki i naszyjniki bez pośredników — zarówno z
                naszego kruszcu, jak i ze złota powierzonego przez klienta. Przed odlaniem możemy
                przygotować cyfrowy model 3D (CAD) oraz wydruk prototypu w wosku odlewniczym.
              </p>
            </article>

            <article className="border border-white/10 bg-[#18181B] p-6 md:p-7">
              <h3 className="text-xl font-medium text-[#FAF9F6] text-center md:text-left">
                W jakich godzinach otwarty jest Jubiler Wołoska i czy trzeba się umawiać?
              </h3>
              <p className="mt-3 text-sm text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
                Pracownia jest otwarta od poniedziałku do piątku w godzinach 11:00–18:00 oraz w
                soboty od 10:00 do 13:00 (w niedziele nieczynne). Nie trzeba rezerwować wizyty z
                dużym wyprzedzeniem, jednak przed przyjazdem warto krótko zadzwonić pod numer{' '}
                <a href={phoneHref} className="text-[#C8A97E] hover:underline tabular-nums">
                  {phoneDisplay}
                </a>
                , aby potwierdzić obecność złotnika.
              </p>
            </article>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onNavigatePricing}
              className="inline-flex h-10 items-center gap-2 border border-[#C8A97E]/60 bg-[#C8A97E]/10 px-5 text-xs font-medium text-[#FAF9F6] transition-colors hover:bg-[#C8A97E] hover:text-[#111113] cursor-pointer"
            >
              Sprawdź cennik napraw
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onContactAboutPiece}
              className="inline-flex h-10 items-center gap-2 border border-white/16 bg-[#18181B] px-5 text-xs font-medium text-[#D4CFC5] transition-colors hover:border-[#C8A97E] hover:text-[#FAF9F6] cursor-pointer"
            >
              Kontakt i godziny otwarcia
            </button>
          </div>
        </div>
      </section>

      {/* Dark Boutique Product Detail Modal (Compact Preferred Layout + Prev/Next Switching) */}
      {activePiece && (() => {
        const browseList = filteredItems.length > 0 ? filteredItems : products;
        const currentModalIdx = browseList.findIndex((item) => item.id === activePiece.id);
        const canBrowse = browseList.length > 1 && currentModalIdx !== -1;
        const activeCatalogNumber = getCatalogNumber(
          activePiece,
          currentModalIdx >= 0 ? currentModalIdx : 0
        );

        const activeImages = getPieceImages(activePiece);
        const safePhotoIdx = Math.min(modalPhotoIndex, Math.max(0, activeImages.length - 1));
        const activePhotoSrc = activeImages[safePhotoIdx] || activePiece.image;

        const stepPiece = (delta: number) => {
          if (!canBrowse) return;
          const next = browseList[(currentModalIdx + delta + browseList.length) % browseList.length];
          setActivePiece(next);
          setModalMediaMode((prev) => (prev === '3d' && next.model3dUrl ? '3d' : 'photo'));
          setModalPhotoIndex(0);
          setModalZoomActive(false);
          setCopiedModalCode(false);
        };

        const copyActiveCode = () => {
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(activeCatalogNumber).catch(() => {});
          }
          setCopiedModalCode(true);
          window.setTimeout(() => setCopiedModalCode(false), 2000);
        };

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-piece-title"
            onClick={closePieceModal}
          >
            <div
              className={`max-h-[92vh] w-full overflow-y-auto bg-[#18181B] border border-white/15 shadow-2xl transition-all ${
                activePiece.model3dUrl && modalMediaMode === '3d' ? 'max-w-5xl' : 'max-w-3xl'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="grid md:grid-cols-12">
                <div
                  className={`flex flex-col bg-[#111113] ${
                    activePiece.model3dUrl && modalMediaMode === '3d'
                      ? 'md:col-span-7'
                      : 'md:col-span-6'
                  }`}
                >
                  {activePiece.model3dUrl && (
                    <div
                      className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#141416] px-3 py-2"
                      role="tablist"
                      aria-label="Tryb podglądu biżuterii"
                    >
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          role="tab"
                          aria-selected={modalMediaMode === 'photo'}
                          onClick={() => {
                            setModalMediaMode('photo');
                            setModalZoomActive(false);
                          }}
                          className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            modalMediaMode === 'photo'
                              ? 'border-[#C8A97E] bg-[#C8A97E] text-[#111113] font-semibold'
                              : 'border-white/14 bg-[#18181B] text-[#C7C1B5] hover:text-[#FAF9F6]'
                          }`}
                        >
                          <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          Zdjęcie
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={modalMediaMode === '3d'}
                          onClick={() => {
                            setModalMediaMode('3d');
                            setModalZoomActive(false);
                          }}
                          className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            modalMediaMode === '3d'
                              ? 'border-[#C8A97E] bg-[#C8A97E] text-[#111113] font-semibold'
                              : 'border-white/14 bg-[#18181B] text-[#C7C1B5] hover:text-[#FAF9F6]'
                          }`}
                        >
                          <Box className="h-3.5 w-3.5" aria-hidden="true" />
                          Wizualizacja 3D
                        </button>
                      </div>
                      {modalMediaMode === '3d' && (
                        <span className="hidden sm:inline text-[11px] text-[#A39D92]">
                          Obracaj i przybliżaj model
                        </span>
                      )}
                    </div>
                  )}

                  {activePiece.model3dUrl && modalMediaMode === '3d' ? (
                    <div className="aspect-[4/3] min-h-[320px] md:min-h-[460px] w-full flex-1 bg-[#0B0B0D]">
                      <iframe
                        src={activePiece.model3dUrl}
                        title={`${activePiece.name} — wizualizacja 3D`}
                        allow="camera; autoplay; clipboard-write; fullscreen; xr-spatial-tracking; web-share"
                        allowFullScreen
                        loading="lazy"
                        className="h-full w-full border-0"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-1 flex-col">
                      <div
                        onPointerMove={handleModalImagePointerMove}
                        onPointerLeave={() => setModalZoomActive(false)}
                        onClick={() => openLightboxForPiece(activePiece, safePhotoIdx)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openLightboxForPiece(activePiece, safePhotoIdx);
                          }
                        }}
                        aria-label={`Otwórz powiększenie zdjęcia: ${activePiece.name}`}
                        className="group/zoom relative aspect-[4/3] md:h-full w-full flex-1 overflow-hidden bg-[#111113] cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C8A97E]"
                      >
                        <img
                          src={resolveMediaUrl(activePhotoSrc)}
                          alt={`${activePiece.name} — ujęcie ${safePhotoIdx + 1}`}
                          referrerPolicy="no-referrer"
                          style={{
                            transformOrigin: `${modalZoomOrigin.x}% ${modalZoomOrigin.y}%`,
                            transform: modalZoomActive ? 'scale(2.15)' : 'scale(1)',
                          }}
                          className="h-full w-full object-cover transition-transform duration-200 ease-out will-change-transform"
                        />

                        {activeImages.length > 1 && (
                          <>
                            <span className="pointer-events-none absolute right-3 top-3 border border-white/15 bg-[#111113]/80 px-2 py-0.5 text-[11px] font-medium text-[#EAE5DC] backdrop-blur-xs tabular-nums">
                              {safePhotoIdx + 1} / {activeImages.length}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setModalZoomActive(false);
                                setModalPhotoIndex(
                                  (safePhotoIdx - 1 + activeImages.length) % activeImages.length
                                );
                              }}
                              aria-label="Poprzednie zdjęcie tego wyrobu"
                              className="absolute left-2.5 top-1/2 z-10 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-white/18 bg-[#111113]/75 text-[#FAF9F6] backdrop-blur-xs transition-colors hover:border-[#C8A97E] hover:text-[#C8A97E] cursor-pointer"
                            >
                              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setModalZoomActive(false);
                                setModalPhotoIndex((safePhotoIdx + 1) % activeImages.length);
                              }}
                              aria-label="Następne zdjęcie tego wyrobu"
                              className="absolute right-2.5 top-1/2 z-10 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-white/18 bg-[#111113]/75 text-[#FAF9F6] backdrop-blur-xs transition-colors hover:border-[#C8A97E] hover:text-[#C8A97E] cursor-pointer"
                            >
                              <ChevronRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </>
                        )}

                        <div
                          className={`pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 pb-3 pt-10 transition-opacity duration-200 ${
                            modalZoomActive ? 'opacity-0' : 'opacity-100'
                          }`}
                        >
                          <span className="hidden md:inline text-[11px] font-medium text-white/90">
                            Najedź, aby obejrzeć detale · Kliknij na pełny ekran
                          </span>
                          <span className="md:hidden text-[11px] font-medium text-white/90">
                            Dotknij, aby powiększyć
                          </span>
                          <span className="inline-flex items-center gap-1.5 border border-[#C8A97E]/50 bg-[#111113]/75 px-2.5 py-1 text-[11px] font-medium text-[#FAF9F6] whitespace-nowrap shrink-0">
                            <Maximize2 className="h-3 w-3 text-[#C8A97E]" aria-hidden="true" />
                            Powiększ
                          </span>
                        </div>
                      </div>

                      {activeImages.length > 1 && (
                        <div className="flex items-center gap-2 border-t border-white/10 bg-[#141416] px-3 py-2.5">
                          {activeImages.map((imgUrl, photoIdx) => {
                            const selected = photoIdx === safePhotoIdx;
                            return (
                              <button
                                key={`${activePiece.id}-thumb-${photoIdx}`}
                                type="button"
                                onClick={() => {
                                  setModalZoomActive(false);
                                  setModalPhotoIndex(photoIdx);
                                }}
                                aria-label={`Zdjęcie ${photoIdx + 1} z ${activeImages.length}`}
                                className={`relative h-14 w-18 overflow-hidden border transition-all cursor-pointer ${
                                  selected
                                    ? 'border-[#C8A97E] opacity-100 ring-1 ring-[#C8A97E]/50'
                                    : 'border-white/12 opacity-60 hover:opacity-95 hover:border-white/30'
                                }`}
                              >
                                <img
                                  src={resolveMediaUrl(imgUrl)}
                                  alt=""
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div
                  className={`p-6 md:p-8 flex flex-col justify-between ${
                    activePiece.model3dUrl && modalMediaMode === '3d'
                      ? 'md:col-span-5'
                      : 'md:col-span-6'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs text-[#C8A97E] font-medium truncate">
                        {activePiece.category} · {activePiece.availability}
                      </p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {canBrowse && (
                          <div className="flex items-center border border-white/12 bg-[#111113]">
                            <button
                              type="button"
                              onClick={() => stepPiece(-1)}
                              aria-label="Poprzedni wyrób"
                              title="Poprzedni wyrób"
                              className="flex h-7 w-7 items-center justify-center text-[#C7C1B5] transition-colors hover:bg-white/10 hover:text-[#FAF9F6] cursor-pointer"
                            >
                              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span className="px-1.5 text-[11px] text-[#A39D92] tabular-nums">
                              {currentModalIdx + 1}/{browseList.length}
                            </span>
                            <button
                              type="button"
                              onClick={() => stepPiece(1)}
                              aria-label="Następny wyrób"
                              title="Następny wyrób"
                              className="flex h-7 w-7 items-center justify-center text-[#C7C1B5] transition-colors hover:bg-white/10 hover:text-[#FAF9F6] cursor-pointer"
                            >
                              <ChevronRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={closePieceModal}
                          aria-label="Zamknij podgląd wzoru"
                          className="p-1 text-[#A39D92] hover:text-[#FAF9F6] cursor-pointer"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                    </div>

                    <h3
                      id="modal-piece-title"
                      className="mt-2.5 text-2xl md:text-3xl font-medium text-[#FAF9F6]"
                    >
                      {activePiece.name}
                    </h3>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                      <span className="text-sm font-semibold tracking-[0.04em] text-[#C8A97E] tabular-nums">
                        Nr katalogowy: {activeCatalogNumber}
                      </span>
                      <button
                        type="button"
                        onClick={copyActiveCode}
                        className="inline-flex items-center gap-1 border border-white/14 bg-[#111113] px-2 py-0.5 text-[11px] text-[#C7C1B5] transition-colors hover:border-[#C8A97E] hover:text-[#FAF9F6] cursor-pointer"
                      >
                        {copiedModalCode ? (
                          <>
                            <Check className="h-3 w-3 text-[#C8A97E]" aria-hidden="true" />
                            <span>Skopiowano</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Kopiuj nr</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="mt-4 text-sm text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
                      {activePiece.craftDetails}
                    </p>

                    <dl className="mt-6 divide-y divide-white/10 border-y border-white/10 text-xs">
                      <div className="flex justify-between py-2.5 gap-4">
                        <dt className="text-[#A39D92]">Nr katalogowy</dt>
                        <dd className="font-semibold text-[#C8A97E] tabular-nums">
                          {activeCatalogNumber}
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5 gap-4">
                        <dt className="text-[#A39D92]">Kruszec</dt>
                        <dd className="font-medium text-[#FAF9F6] text-right">{activePiece.metal}</dd>
                      </div>
                      <div className="flex justify-between py-2.5 gap-4">
                        <dt className="text-[#A39D92]">Kamień</dt>
                        <dd className="font-medium text-[#FAF9F6] text-right">
                          {activePiece.gemstoneSpecs}
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5 gap-4">
                        <dt className="text-[#A39D92]">Masa wyrobu</dt>
                        <dd className="font-medium text-[#FAF9F6] tabular-nums">
                          {activePiece.weightGrams}
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5 gap-4">
                        <dt className="text-[#A39D92]">Czas wykonania</dt>
                        <dd className="font-medium text-[#FAF9F6] tabular-nums">
                          {activePiece.leadTime}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        closePieceModal();
                        onContactAboutPiece();
                      }}
                      className="w-full bg-[#C8A97E] py-3 text-xs font-semibold text-[#111113] transition-colors duration-200 hover:bg-[#D8BC95] cursor-pointer"
                    >
                      Zapytaj o wycenę (podaj nr {activeCatalogNumber})
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Fullscreen Image Lightbox */}
      {lightboxIndex !== null && filteredItems[lightboxIndex] && (
        <ImageLightbox
          items={filteredItems}
          currentIndex={lightboxIndex}
          initialPhotoIndex={lightboxInitialPhotoIndex}
          onChangeIndex={(nextIdx) => {
            setLightboxInitialPhotoIndex(0);
            setLightboxIndex(nextIdx);
          }}
          onClose={() => setLightboxIndex(null)}
          onOpenDetails={(piece, mode = 'photo') => {
            setLightboxIndex(null);
            openPieceModal(piece, mode);
          }}
        />
      )}
    </div>
  );
};
