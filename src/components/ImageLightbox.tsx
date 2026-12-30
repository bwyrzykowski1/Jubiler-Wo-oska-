import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gem,
  Info,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getCatalogNumber, getPieceImages } from '../data/jewelry';
import type { JewelryPiece } from '../data/jewelry';
import { resolveMediaUrl } from '../data/mediaAssets';

interface ImageLightboxProps {
  items: JewelryPiece[];
  currentIndex: number;
  initialPhotoIndex?: number;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
  onOpenDetails?: (piece: JewelryPiece, mode?: 'photo' | '3d') => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const CLICK_ZOOM_SCALE = 2.5;
const ZOOM_STEP = 0.65;

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  items,
  currentIndex,
  initialPhotoIndex = 0,
  onChangeIndex,
  onClose,
  onOpenDetails,
}) => {
  const piece = items[currentIndex];
  const pieceImages = piece ? getPieceImages(piece) : [];
  const [photoIndex, setPhotoIndex] = useState(initialPhotoIndex);
  const pendingPhotoIndexRef = useRef<number | null>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isPinching, setIsPinching] = useState(false);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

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
    if (photoIndex > 0) {
      resetZoom();
      setPhotoIndex((prev) => Math.max(0, prev - 1));
      return;
    }
    if (items.length <= 1) return;
    resetZoom();
    const prevIdx = (currentIndex - 1 + items.length) % items.length;
    const prevPhotos = getPieceImages(items[prevIdx]);
    pendingPhotoIndexRef.current = Math.max(0, prevPhotos.length - 1);
    onChangeIndex(prevIdx);
  }, [currentIndex, items, onChangeIndex, photoIndex, resetZoom]);

  const goNext = useCallback(() => {
    if (photoIndex + 1 < pieceImages.length) {
      resetZoom();
      setPhotoIndex((prev) => prev + 1);
      return;
    }
    if (items.length <= 1) return;
    resetZoom();
    pendingPhotoIndexRef.current = 0;
    onChangeIndex((currentIndex + 1) % items.length);
  }, [currentIndex, items.length, onChangeIndex, photoIndex, pieceImages.length, resetZoom]);

  useEffect(() => {
    resetZoom();
    setFailedSrc(null);
    setCopiedCode(false);
    if (pendingPhotoIndexRef.current !== null) {
      setPhotoIndex(pendingPhotoIndexRef.current);
      pendingPhotoIndexRef.current = null;
    } else {
      setPhotoIndex(initialPhotoIndex);
    }
  }, [currentIndex, initialPhotoIndex, resetZoom]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setOffset((prev) => clampOffset(prev.x, prev.y, scale));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [clampOffset, scale]);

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

  const catalogNumber = getCatalogNumber(piece, currentIndex);
  const safePhotoIndex = Math.min(photoIndex, Math.max(0, pieceImages.length - 1));
  const resolvedImage = resolveMediaUrl(pieceImages[safePhotoIndex] || piece.image);
  const imageBroken = failedSrc === resolvedImage;
  const zoomPercent = Math.round(scale * 100);
  const canNavigate = items.length > 1 || pieceImages.length > 1;

  const handleCopyCatalogNumber = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(catalogNumber).catch(() => {});
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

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
      className="fixed inset-0 z-[60] flex flex-col bg-[radial-gradient(ellipse_at_center,rgba(200,169,126,0.11)_0%,rgba(14,14,17,0.97)_55%,#070709_100%)] text-[#FAF9F6] backdrop-blur-xl select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`Powiększenie zdjęcia: ${piece.name}`}
      onClick={onClose}
    >
      {/* Floating Top Overlay (airier, zero hard full-width slab) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-30 bg-gradient-to-b from-[#070709]/90 via-[#070709]/45 to-transparent px-4 pt-4 pb-8 sm:px-8 sm:pt-5"
      >
        <div
          className="pointer-events-auto mx-auto flex max-w-6xl items-center justify-between gap-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] tracking-[0.12em] uppercase text-[#C8A97E]">
              <span className="font-semibold tabular-nums">Nr kat. {catalogNumber}</span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span className="truncate text-[#C7C1B5] normal-case tracking-[0.02em]">
                {piece.category} · {piece.metal}
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-white/25">
                ·
              </span>
              <span className="hidden sm:inline text-[#8E887E] tabular-nums">
                {currentIndex + 1} / {items.length}
              </span>
              {pieceImages.length > 1 && (
                <>
                  <span aria-hidden="true" className="text-white/25">
                    ·
                  </span>
                  <span className="text-[#C8A97E] tabular-nums">
                    Ujęcie {safePhotoIndex + 1}/{pieceImages.length}
                  </span>
                </>
              )}
            </div>
            <h2 className="mt-1 truncate font-display text-2xl sm:text-[1.85rem] font-medium text-[#FAF9F6] leading-tight">
              {piece.name}
            </h2>
          </div>

          {/* Sleek Translucent Zoom & Close Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center rounded-full border border-white/14 bg-[#0D0D10]/75 p-1 backdrop-blur-xl shadow-lg">
              <button
                type="button"
                onClick={() => applyZoom(scale - ZOOM_STEP)}
                disabled={scale <= MIN_SCALE + 0.01}
                aria-label="Oddal zdjęcie"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#EAE5DC] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={resetZoom}
                aria-label={`Aktualne powiększenie ${zoomPercent}%. Kliknij, aby zresetować`}
                className="min-w-[54px] h-8 rounded-full px-2 text-xs font-medium text-[#FAF9F6] tabular-nums transition-colors hover:bg-white/10 cursor-pointer"
              >
                {zoomPercent}%
              </button>

              <button
                type="button"
                onClick={() => applyZoom(scale + ZOOM_STEP)}
                disabled={scale >= MAX_SCALE - 0.01}
                aria-label="Przybliż zdjęcie"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#EAE5DC] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {scale > 1.05 && (
                <button
                  type="button"
                  onClick={resetZoom}
                  aria-label="Resetuj powiększenie"
                  className="ml-0.5 flex h-8 w-8 items-center justify-center rounded-full border-l border-white/10 text-[#C8A97E] transition-colors hover:bg-white/10 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Zamknij podgląd zdjęcia"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/16 bg-[#0D0D10]/80 text-[#FAF9F6] backdrop-blur-xl shadow-lg transition-all hover:border-[#C8A97E] hover:text-[#C8A97E] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Full-Bleed Velvet Zoom Stage */}
      <div className="relative flex-1 overflow-hidden">
        {canNavigate && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Poprzedni wzór"
              className="absolute left-3 sm:left-7 top-1/2 z-20 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border border-white/14 bg-[#0D0D10]/65 text-[#FAF9F6] backdrop-blur-xl shadow-xl transition-all duration-200 hover:scale-105 hover:border-[#C8A97E]/80 hover:bg-[#141418]/90 hover:text-[#C8A97E] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E]"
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
              className="absolute right-3 sm:right-7 top-1/2 z-20 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border border-white/14 bg-[#0D0D10]/65 text-[#FAF9F6] backdrop-blur-xl shadow-xl transition-all duration-200 hover:scale-105 hover:border-[#C8A97E]/80 hover:bg-[#141418]/90 hover:text-[#C8A97E] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E]"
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
          className={`flex h-full w-full items-center justify-center px-5 pt-24 pb-44 sm:px-20 sm:pt-24 sm:pb-48 touch-none ${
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
              className={`max-h-full max-w-full rounded-[2px] object-contain ring-1 ring-[#C8A97E]/18 shadow-[0_28px_90px_rgba(0,0,0,0.8)] will-change-transform ${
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

      {/* Floating Centered Atelier Bottom Dock */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#070709]/92 via-[#070709]/50 to-transparent px-3 pb-4 pt-8 sm:px-6 sm:pb-5">
        <div
          className="pointer-events-auto mx-auto max-w-4xl border border-white/12 bg-[#121216]/88 px-4 py-3.5 sm:px-6 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.75)]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                <button
                  type="button"
                  onClick={handleCopyCatalogNumber}
                  title="Kliknij, aby skopiować numer katalogowy"
                  className="inline-flex items-center gap-1.5 border border-[#C8A97E]/35 bg-[#C8A97E]/10 px-2.5 py-1 text-xs font-semibold tracking-[0.04em] text-[#C8A97E] transition-colors hover:border-[#C8A97E] hover:bg-[#C8A97E]/20 cursor-pointer tabular-nums"
                >
                  <span>Nr kat. {catalogNumber}</span>
                  {copiedCode ? (
                    <Check className="h-3 w-3 text-[#C8A97E]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3 opacity-80" aria-hidden="true" />
                  )}
                </button>
                {copiedCode && (
                  <span className="text-[11px] text-[#C8A97E]">Skopiowano numer</span>
                )}
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
                <span className="truncate text-[#C7C1B5]">{piece.gemstoneSpecs}</span>
              </div>
              <p className="mt-1.5 text-[11px] text-[#8E887E]">
                <span className="hidden sm:inline">
                  Kliknij lub przewiń kółkiem myszy, aby przybliżyć detale · Przeciągnij, aby przesunąć
                </span>
                <span className="sm:hidden">
                  Dotknij lub rozsuń palce, aby przybliżyć ({zoomPercent}%)
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Mobile Zoom +/- */}
              <div className="flex sm:hidden items-center rounded-full border border-white/15 bg-white/5 p-0.5">
                <button
                  type="button"
                  onClick={() => applyZoom(scale - ZOOM_STEP)}
                  disabled={scale <= MIN_SCALE + 0.01}
                  aria-label="Oddal zdjęcie"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white/85 disabled:opacity-35 cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => applyZoom(scale + ZOOM_STEP)}
                  disabled={scale >= MAX_SCALE - 0.01}
                  aria-label="Przybliż zdjęcie"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white/85 disabled:opacity-35 cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {onOpenDetails && piece.model3dUrl && (
                <button
                  type="button"
                  onClick={() => onOpenDetails(piece, '3d')}
                  className="inline-flex h-10 items-center gap-1.5 bg-[#C8A97E] px-4 text-xs font-semibold text-[#111113] transition-colors hover:bg-[#D8BC95] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E]"
                >
                  <Box className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Model 3D</span>
                </button>
              )}

              {onOpenDetails && (
                <button
                  type="button"
                  onClick={() => onOpenDetails(piece, 'photo')}
                  className="inline-flex h-10 items-center gap-1.5 border border-white/18 bg-white/[0.04] px-4 text-xs font-medium text-[#FAF9F6] transition-colors hover:border-[#C8A97E] hover:text-[#C8A97E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E]"
                >
                  <Info className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                  <span>Szczegóły wzoru</span>
                </button>
              )}
            </div>
          </div>

          {/* Active Piece Multi-Photo Switcher (when piece has 2–3 photos) */}
          {pieceImages.length > 1 && (
            <div className="mt-3 flex items-center justify-center gap-2 border-t border-white/8 pt-3">
              <span className="text-[11px] uppercase tracking-[0.1em] text-[#A39D92] mr-1">
                Ujęcia wzoru
              </span>
              {pieceImages.map((imgUrl, idx) => {
                const isSelected = idx === safePhotoIndex;
                return (
                  <button
                    key={`${piece.id}-angle-${idx}`}
                    type="button"
                    onClick={() => {
                      resetZoom();
                      setPhotoIndex(idx);
                    }}
                    aria-label={`Zdjęcie ${idx + 1} z ${pieceImages.length}`}
                    className={`relative h-11 w-14 overflow-hidden border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-[#C8A97E] opacity-100 scale-105 shadow-[0_0_16px_rgba(200,169,126,0.3)]'
                        : 'border-white/15 opacity-55 hover:opacity-95 hover:border-white/35'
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

          {/* Centered Refined Thumbnail Filmstrip */}
          {items.length > 1 && (
            <div
              className="mt-3 hidden md:flex items-center justify-center gap-2 overflow-x-auto border-t border-white/8 pt-3"
              role="listbox"
              aria-label="Miniatury galerii"
            >
              {items.map((item, idx) => {
                const isActive = idx === currentIndex;
                const itemCode = getCatalogNumber(item, idx);
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    title={`${itemCode} — ${item.name}`}
                    aria-label={`Pokaż wzór ${itemCode}: ${item.name}`}
                    onClick={() => {
                      resetZoom();
                      pendingPhotoIndexRef.current = 0;
                      onChangeIndex(idx);
                    }}
                    className={`relative h-11 w-14 shrink-0 overflow-hidden border transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A97E] ${
                      isActive
                        ? 'border-[#C8A97E] opacity-100 scale-105 shadow-[0_0_16px_rgba(200,169,126,0.28)]'
                        : 'border-white/12 opacity-45 hover:opacity-85 hover:border-white/30'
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
    </div>
  );
};
