import React from 'react';
import {
  ArrowUpRight,
  ExternalLink,
  MapPin,
  MessageSquarePlus,
  Quote,
  Star,
} from 'lucide-react';
import { normalizeExternalUrl } from '../data/workshop';
import type { ReviewsSectionContent, WorkshopInfo } from '../data/workshop';

interface ReviewsViewProps {
  sectionContent: ReviewsSectionContent;
  workshopInfo: WorkshopInfo;
  onNavigateDirections: () => void;
  onNavigateContact: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'K';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

function parseNumericRating(value?: string): number | null {
  if (!value) return null;
  const parsed = Number(value.replace(',', '.').trim());
  if (Number.isNaN(parsed) || parsed <= 0) return null;
  return Math.min(5, Math.max(1, parsed));
}

function renderStars(rating: number, sizeClass = 'h-4 w-4') {
  const rounded = Math.round(rating);
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`Ocena ${rating} na 5`}>
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const filled = starIndex <= rounded;
        return (
          <Star
            key={starIndex}
            className={`${sizeClass} ${
              filled ? 'fill-[#C8A97E] text-[#C8A97E]' : 'text-white/20'
            }`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

export const ReviewsView: React.FC<ReviewsViewProps> = ({
  sectionContent,
  workshopInfo,
  onNavigateDirections,
  onNavigateContact,
}) => {
  const googleMapsUrl =
    normalizeExternalUrl(workshopInfo.mapsShortUrl) ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      workshopInfo.mapsDestinationQuery
    )}`;
  const googleMapsReviewsUrl =
    normalizeExternalUrl(sectionContent.viewReviewsUrl) || googleMapsUrl;
  const writeReviewUrl = normalizeExternalUrl(sectionContent.writeReviewUrl) || googleMapsReviewsUrl;

  const reviews = Array.isArray(sectionContent.reviews) ? sectionContent.reviews : [];
  const parsedSummaryRating = parseNumericRating(sectionContent.ratingValue);
  const hasSummaryNumbers = Boolean(
    (sectionContent.ratingValue && sectionContent.ratingValue.trim()) ||
      (sectionContent.reviewsCountLabel && sectionContent.reviewsCountLabel.trim())
  );

  return (
    <section className="py-12 md:py-20">
      <div className="mx-auto max-w-6xl px-6">
        {/* Editorial Header */}
        <header className="text-center">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#C8A97E]">
            {sectionContent.kicker}
          </p>
          <h1 className="mt-3 font-display text-[clamp(1.02rem,5.05vw,3rem)] font-medium tracking-[-0.015em] text-[#FAF9F6] leading-[1.12] whitespace-nowrap [text-wrap:nowrap]">
            {sectionContent.headline}
          </h1>
          <p className="mt-4 mx-auto max-w-2xl text-sm sm:text-base text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
            {sectionContent.description}
          </p>
        </header>

        {/* Official Google Maps Listing Summary Card (100% Free Direct Links) */}
        <div className="mt-10 border border-[#C8A97E]/25 bg-[#18181B] p-7 sm:p-9">
          <div className="flex flex-col items-center text-center gap-8 lg:flex-row lg:items-center lg:justify-between lg:text-left">
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-8">
              {hasSummaryNumbers && (
                <>
                  <div className="shrink-0">
                    <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#C8A97E]">
                      Ocena w Google Maps
                    </p>
                    {sectionContent.ratingValue?.trim() && (
                      <div className="mt-2 flex items-baseline justify-center gap-2.5 sm:justify-start">
                        <span className="font-display text-5xl sm:text-6xl font-medium text-[#FAF9F6] tabular-nums leading-none">
                          {sectionContent.ratingValue.trim()}
                        </span>
                        <span className="text-sm text-[#A39D92] tabular-nums">/ 5,0</span>
                      </div>
                    )}
                    <div className="mt-3 flex items-center justify-center gap-2.5 sm:justify-start">
                      {renderStars(parsedSummaryRating ?? 5, 'h-4 w-4')}
                      {sectionContent.reviewsCountLabel?.trim() && (
                        <span className="text-xs text-[#C7C1B5]">
                          {sectionContent.reviewsCountLabel.trim()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="hidden sm:block h-20 w-px bg-white/10" aria-hidden="true" />
                </>
              )}

              <div className="min-w-0 space-y-2">
                {!hasSummaryNumbers && (
                  <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#C8A97E]">
                    Oficjalna wizytówka Google Maps
                  </p>
                )}
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-display text-2xl sm:text-3xl font-medium text-[#FAF9F6] transition-colors hover:text-[#C8A97E]"
                >
                  <span>{workshopInfo.brandName}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#C8A97E]" aria-hidden="true" />
                </a>
                <p className="flex items-start justify-center gap-2 text-xs sm:text-sm text-[#C7C1B5] sm:justify-start">
                  <MapPin
                    className="h-4 w-4 text-[#C8A97E] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    {workshopInfo.streetAddress}, {workshopInfo.postalCity}
                  </span>
                </p>
                <p className="text-xs text-[#A39D92] text-justify hyphens-auto">
                  Wszystkie zweryfikowane opinie klientów znajdziesz bezpośrednio na naszej
                  wizytówce w Google Maps.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0 lg:justify-end">
              <a
                href={googleMapsReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 bg-[#C8A97E] px-5 text-xs font-semibold tracking-[0.03em] text-[#111113] transition-colors hover:bg-[#D8BC95] whitespace-nowrap"
              >
                <span>Zobacz opinie w Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={writeReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 border border-white/15 bg-white/5 px-5 text-xs font-medium text-[#FAF9F6] transition-colors hover:border-[#C8A97E] hover:text-[#C8A97E] whitespace-nowrap"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                <span>Dodaj opinię</span>
              </a>
            </div>
          </div>
        </div>

        {/* Highlighted Client Reviews (Managed Free in Owner Panel) */}
        {reviews.length > 0 ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between border border-white/10 bg-[#18181B] p-6 sm:p-7 transition-colors hover:border-[#C8A97E]/35"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        aria-hidden="true"
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C8A97E]/35 bg-[#0B0B0D] text-xs font-semibold tracking-[0.06em] text-[#C8A97E] shrink-0"
                      >
                        {getInitials(review.author)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#FAF9F6]">
                          {review.author}
                        </p>
                        {review.dateLabel && (
                          <p className="mt-0.5 text-xs text-[#A39D92]">{review.dateLabel}</p>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 pt-0.5">
                      {renderStars(review.rating || 5, 'h-3.5 w-3.5')}
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-[#E4DFD6] whitespace-pre-line text-justify hyphens-auto">
                    {review.text}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/8 pt-4 text-[11px] text-[#A39D92]">
                  <span>{review.source?.trim() || 'Opinia z Google Maps'}</span>
                  <a
                    href={googleMapsReviewsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#C7C1B5] transition-colors hover:text-[#C8A97E]"
                  >
                    <span>Wizytówka Google</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-white/10 bg-[#18181B] p-8 sm:p-10">
            <div className="flex flex-col items-center text-center gap-4 sm:flex-row sm:items-start sm:text-left">
              <div className="flex h-11 w-11 items-center justify-center border border-[#C8A97E]/30 bg-[#0B0B0D] text-[#C8A97E] shrink-0">
                <Quote className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-2xl font-medium text-[#FAF9F6]">
                  Przeczytaj pełną listę opinii w Google Maps
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
                  Wszystkie aktualne oceny i recenzje naszych klientów są dostępne bezpłatnie i
                  bezpośrednio na wizytówce Google Maps pracowni {workshopInfo.brandName}. Jeśli
                  korzystałeś z naszych usług, będzie nam ogromnie miło za pozostawienie swojej
                  opinii.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
                  <a
                    href={googleMapsReviewsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 border border-[#C8A97E]/45 bg-[#C8A97E]/10 px-5 text-xs font-medium text-[#FAF9F6] transition-colors hover:border-[#C8A97E] hover:bg-[#C8A97E]/20"
                  >
                    <span>Otwórz wizytówkę w Google Maps</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Workshop CTA Band */}
        <div className="mt-14 border border-white/10 bg-[#0B0B0D] p-7 sm:p-9 flex flex-col items-center text-center gap-6 md:flex-row md:items-center md:justify-between md:text-left">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#C8A97E]">
              Odwiedź pracownię na Mokotowie
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-medium text-[#FAF9F6]">
              Chcesz omówić własny projekt lub naprawę biżuterii?
            </h2>
            <p className="mt-2 text-sm text-[#C7C1B5]">
              {workshopInfo.streetAddress}, {workshopInfo.postalCity}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 shrink-0 md:justify-end">
            <button
              type="button"
              onClick={onNavigateContact}
              className="inline-flex h-11 items-center gap-2 bg-[#C8A97E] px-6 text-xs font-semibold text-[#111113] transition-colors hover:bg-[#D8BC95] cursor-pointer"
            >
              Kontakt i telefon
            </button>
            <button
              type="button"
              onClick={onNavigateDirections}
              className="inline-flex h-11 items-center gap-2 border border-white/15 bg-white/5 px-6 text-xs font-medium text-[#FAF9F6] transition-colors hover:border-[#C8A97E] hover:text-[#C8A97E] cursor-pointer"
            >
              Jak dojechać
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
