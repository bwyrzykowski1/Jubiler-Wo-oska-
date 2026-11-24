import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Gem,
  Info,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { JewelryPiece } from '../data/jewelry';
import { resolveMediaUrl } from '../data/mediaAssets';

interface ImageLightboxProps {
  items: JewelryPiece[];
  currentIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
  onOpenDetails?: (piece: JewelryPiece, mode?: 'photo' | '3d') => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const CLICK_ZOOM_SCALE = 2.5;
const ZOOM_STEP = 0.65;

const formatPrice = (price: number) =>
  new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
    maximumFractionDigits: 0,
  }).format(price);

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  items,
  currentIndex,
  onChangeIndex,
  onClose,
  onOpenDetails,
}) => {
  const piece = items[currentIndex];
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isPinching, setIsPinching] = useState(false);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(
    null,
  );
  const pinchStartRef = useRef<{
    distance: number;
    scale: number;
    offsetX: number;
    offsetY: number;
    midX: number;
    midY: number;
  } | null>(null);
  const didDragRef = useRef(false);

  const clampOffset = useCallback((x: number, y: number, targetScale: number) => {
    if (targetScale <= 1.01) {
      return { x: 0, y: 0 };
    }
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img) {
      return { x, y };
    }

    const stageRect = stage.getBoundingClientRect();
    const baseW = img.offsetWidth;
    const baseH = img.offsetHeight;

    const maxX = Math.max(0, (baseW * targetScale - stageRect.width) / 2);
    const maxY = Math.max(0, (baseH * targetScale - stageRect.height) / 2);

    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  }, []);

  const resetZoom = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const applyZoom = useCallback(
    (nextScaleRaw: number, clientX?: number, clientY?: number) => {
      const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, nextScaleRaw));
      if (nextScale <= 1.01) {
        setScale(1);
        setOffset({ x: 0, y: 0 });
        return;
      }

      setScale((prevScale) => {
        setOffset((prevOffset) => {
          const stage = stageRef.current;
          if (!stage || clientX === undefined || clientY === undefined) {
            const ratio = nextScale / prevScale;
            return clampOffset(prevOffset.x * ratio, prevOffset.y * ratio, nextScale);
          }

          const rect = stage.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const px = clientX - cx;
          const py = clientY - cy;

          const ix = (px - prevOffset.x) / prevScale;
          const iy = (py - prevOffset.y) / prevScale;

          return clampOffset(px - ix * nextScale, py - iy * nextScale, nextScale);
        });
        return nextScale;
      });
    },
    [clampOffset],
  );

  const goPrev = useCallback(() => {
    if (items.length <= 1) return;
    resetZoom();
    onChangeIndex((currentIndex - 1 + items.length) % items.length);
  }, [currentIndex, items.length, onChangeIndex, resetZoom]);

  const goNext = useCallback(() => {
    if (items.length <= 1) return;
    resetZoom();
    onChangeIndex((currentIndex + 1) % items.length);
  }, [currentIndex, items.length, onChangeIndex, resetZoom]);

  // Reset zoom whenever active item changes
  useEffect(() => {
    resetZoom();
    setFailedSrc(null);
  }, [currentIndex, resetZoom]);

  // Lock page scroll while lightbox is mounted
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Re-clamp offset on viewport resize
  useEffect(() => {
    const handleResize = () => {
      setOffset((prev) => clampOffset(prev.x, prev.y, scale));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [clampOffset, scale]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        applyZoom(scale + ZOOM_STEP);
      } else if (event.key === '-' || event.key === '_') {
        event.preventDefault();
        applyZoom(scale - ZOOM_STEP);
      } else if (event.key === '0') {
        event.preventDefault();
        resetZoom();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [applyZoom, goNext, goPrev, onClose, resetZoom, scale]);

  // Non-passive wheel zoom on the stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const zoomFactor = event.deltaY < 0 ? 1.18 : 1 / 1.18;
      setScale((prevScale) => {
        const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, prevScale * zoomFactor));
        if (nextScale <= 1.01) {
          setOffset({ x: 0, y: 0 });
          return 1;
        }

        setOffset((prevOffset) => {
          const rect = stage.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const px = event.clientX - cx;
          const py = event.clientY - cy;
          const ix = (px - prevOffset.x) / prevScale;
          const iy = (py - prevOffset.y) / prevScale;
          return clampOffset(px - ix * nextScale, py - iy * nextScale, nextScale);
        });

        return nextScale;
      });
    };

    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => stage.removeEventListener('wheel', handleWheel);
  }, [clampOffset]);

  if (!piece) return null;

  const resolvedImage = resolveMediaUrl(piece.image);
  const imageBroken = failedSrc === resolvedImage;
  const zoomPercent = Math.round(scale * 100);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    event.currentTarget.setPointerCapture(event.pointerId);
    activePointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = {
        distance: Math.max(1, dist),
        scale,
        offsetX: offset.x,
        offsetY: offset.y,
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
      };
      dragStartRef.current = null;
      setIsDragging(false);
      setIsPinching(true);
      didDragRef.current = true;
      return;
    }

    didDragRef.current = false;
    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
    if (scale > 1.01) {
      setIsDragging(true);
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(event.pointerId)) return;
    activePointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const start = pinchStartRef.current;

      const nextScale = Math.max(
        MIN_SCALE,
        Math.min(MAX_SCALE, start.scale * (dist / start.distance)),
      );
      setScale(nextScale);

      if (nextScale <= 1.01) {
        setOffset({ x: 0, y: 0 });
      } else {
        const stage = stageRef.current;
        if (stage) {
          const rect = stage.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const startPx = start.midX - cx;
          const startPy = start.midY - cy;
          const ix = (startPx - start.offsetX) / start.scale;
          const iy = (startPy - start.offsetY) / start.scale;
          const currPx = midX - cx;
          const currPy = midY - cy;
          setOffset(clampOffset(currPx - ix * nextScale, currPy - iy * nextScale, nextScale));
        }
      }
      return;
    }

    if (dragStartRef.current && scale > 1.01) {
      const dx = event.clientX - dragStartRef.current.x;
      const dy = event.clientY - dragStartRef.current.y;
      if (Math.hypot(dx, dy) > 5) {
        didDragRef.current = true;
      }
      setOffset(
        clampOffset(dragStartRef.current.offsetX + dx, dragStartRef.current.offsetY + dy, scale),
      );
    }
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    activePointersRef.current.delete(event.pointerId);

    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
      setIsPinching(false);
    }

    if (activePointersRef.current.size === 0) {
      dragStartRef.current = null;
      setIsDragging(false);
    }
  };

  const handleImageClick = (event: React.MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (scale > 1.05) {
      resetZoom();
    } else {
      applyZoom(CLICK_ZOOM_SCALE, event.clientX, event.clientY);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-[#111113]/96 text-[#FAF9F6] backdrop-blur-sm select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`Powiększenie zdjęcia: ${piece.name}`}
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-4 border-b border-white/12 px-4 py-3 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-white/60">
            <span className="tabular-nums">
              {currentIndex + 1} / {items.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">
              {piece.category} · {piece.metal}
            </span>
          </div>
          <h2 className="truncate font-display text-xl sm:text-2xl font-medium text-[#FAF9F6] leading-tight">
            {piece.name}
          </h2>
        </div>

        {/* Zoom Controls & Close */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden sm:flex items-center border border-white/15 bg-white/5">
            <button
              type="button"
              onClick={() => applyZoom(scale - ZOOM_STEP)}
              disabled={scale <= MIN_SCALE + 0.01}
              aria-label="Oddal zdjęcie"
              className="flex h-10 w-10 items-center justify-center text-white/85 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C8A97E]"
            >
              <ZoomOut className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={resetZoom}
              aria-label={`Aktualne powiększenie ${zoomPercent}%. Kliknij, aby zresetować`}
              className="min-w-[60px] h-10 border-x border-white/15 px-2.5 text-xs font-medium text-white/90 tabular-nums transition-colors hover:bg-white/10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C8A97E]"
            >
              {zoomPercent}%
            </button>

            <button
              type="button"
              onClick={() => applyZoom(scale + ZOOM_STEP)}
              disabled={scale >= MAX_SCALE - 0.01}
              aria-label="Przybliż zdjęcie"
              className="flex h-10 w-10 items-center justify-center text-white/85 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C8A97E]"
            >
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {scale > 1.05 && (
            <button
              type="button"
              onClick={resetZoom}
              aria-label="Resetuj powiększenie"
              className="flex h-10 w-10 items-center justify-center border border-white/15 bg-white/5 text-white/85 transition-colors hover:bg-white/10 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij podgląd zdjęcia"
            className="flex h-10 w-10 items-center justify-center border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Zoom Stage */}
      <div className="relative flex-1 overflow-hidden">
        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Poprzedni wzór"
              className="absolute left-3 sm:left-5 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center border border-white/15 bg-[#111113]/80 text-white/90 transition-colors hover:border-white/40 hover:bg-[#18181B] hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Następny wzór"
              className="absolute right-3 sm:right-5 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center border border-white/15 bg-[#111113]/80 text-white/90 transition-colors hover:border-white/40 hover:bg-[#18181B] hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}

        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onClick={handleImageClick}
          className={`flex h-full w-full items-center justify-center p-4 sm:p-10 touch-none ${
            scale > 1.01
              ? isDragging
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-zoom-in'
          }`}
        >
          {!imageBroken ? (
            <img
              ref={imgRef}
              src={resolvedImage}
              alt={`${piece.name} — ${piece.metal}, ${piece.gemstone}`}
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setFailedSrc(resolvedImage)}
              style={{
                transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
              }}
              className={`max-h-full max-w-full object-contain will-change-transform ${
                isDragging || isPinching
                  ? 'transition-none'
                  : 'transition-transform duration-200 ease-out'
              }`}
            />
          ) : (
            <div className="flex flex-col items-center justify-center border border-white/15 bg-white/5 px-10 py-12 text-center">
              <Gem className="h-8 w-8 text-[#C8A97E]" aria-hidden="true" />
              <p className="mt-3 font-display text-xl text-white">{piece.name}</p>
              <p className="mt-1 text-xs text-white/60">Nie udało się wczytać zdjęcia</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Inspection Bar & Filmstrip */}
      <div
        className="border-t border-white/12 bg-[#111113]/95 px-4 py-3 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-white/75">
              <span className="font-semibold text-white tabular-nums">
                {formatPrice(piece.pricePLN)}
              </span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="truncate">{piece.gemstoneSpecs}</span>
            </div>
            <p className="mt-1 text-[11px] text-white/50">
              <span className="hidden sm:inline">
                Kliknij zdjęcie lub użyj kółka myszy, aby przybliżyć detale · Przeciągnij, aby przesunąć
              </span>
              <span className="sm:hidden">
                Dotknij zdjęcia lub rozsuń palce, aby przybliżyć ({zoomPercent}%)
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Mobile Zoom +/- Controls */}
            <div className="flex sm:hidden items-center border border-white/15 bg-white/5">
              <button
                type="button"
                onClick={() => applyZoom(scale - ZOOM_STEP)}
                disabled={scale <= MIN_SCALE + 0.01}
                aria-label="Oddal zdjęcie"
                className="flex h-10 w-10 items-center justify-center text-white/85 disabled:opacity-35 cursor-pointer"
              >
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => applyZoom(scale + ZOOM_STEP)}
                disabled={scale >= MAX_SCALE - 0.01}
                aria-label="Przybliż zdjęcie"
                className="flex h-10 w-10 items-center justify-center border-l border-white/15 text-white/85 disabled:opacity-35 cursor-pointer"
              >
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {onOpenDetails && piece.model3dUrl && (
              <button
                type="button"
                onClick={() => onOpenDetails(piece, '3d')}
                className="inline-flex h-10 items-center gap-1.5 border border-[#C8A97E]/60 bg-[#735830] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#86683a] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E]"
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                Widok 3D
              </button>
            )}

            {onOpenDetails && (
              <button
                type="button"
                onClick={() => onOpenDetails(piece, 'photo')}
                className="inline-flex h-10 items-center gap-1.5 border border-white/20 bg-white/10 px-3.5 text-xs font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E]"
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
                Szczegóły wzoru
              </button>
            )}
          </div>
        </div>

        {/* Subtle Thumbnail Strip for Rapid Switching */}
        {items.length > 1 && (
          <div
            className="mx-auto mt-3 hidden md:flex max-w-6xl items-center gap-2 overflow-x-auto pb-0.5"
            role="listbox"
            aria-label="Miniatury galerii"
          >
            {items.map((item, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  aria-label={`Pokaż wzór: ${item.name}`}
                  onClick={() => {
                    resetZoom();
                    onChangeIndex(idx);
                  }}
                  className={`relative h-12 w-16 shrink-0 overflow-hidden border transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E] ${
                    isActive
                      ? 'border-[#C8A97E] opacity-100'
                      : 'border-white/15 opacity-50 hover:opacity-85'
                  }`}
                >
                  <img
                    src={resolveMediaUrl(item.image)}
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
    </div>
  );
};
