import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { normalizeExternalUrl } from '../data/workshop';

interface SocialLinksProps {
  facebookUrl?: string;
  instagramUrl?: string;
  variant?: 'compact' | 'buttons';
}

const FacebookIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M13.5 21v-7.5h2.55l.45-3H13.5V8.6c0-.87.28-1.6 1.56-1.6h1.54V4.32c-.27-.04-1.19-.12-2.26-.12-2.24 0-3.84 1.37-3.84 3.88V10.5H8v3h2.5V21h3z" />
  </svg>
);

const InstagramIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5" />
    <circle cx="12" cy="12" r="4.25" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const SocialLinks: React.FC<SocialLinksProps> = ({
  facebookUrl,
  instagramUrl,
  variant = 'buttons',
}) => {
  const fbHref = normalizeExternalUrl(facebookUrl);
  const igHref = normalizeExternalUrl(instagramUrl);

  if (!fbHref && !igHref) return null;

  if (variant === 'compact') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {fbHref && (
          <a
            href={fbHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Odwiedź profil Jubiler Wołoska na Facebooku"
            className="inline-flex h-9 items-center gap-2 border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#18181B] hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#735830]"
          >
            <FacebookIcon className="h-3.5 w-3.5" />
            <span>Facebook</span>
          </a>
        )}
        {igHref && (
          <a
            href={igHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Odwiedź profil Jubiler Wołoska na Instagramie"
            className="inline-flex h-9 items-center gap-2 border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#18181B] hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#735830]"
          >
            <InstagramIcon className="h-3.5 w-3.5" />
            <span>Instagram</span>
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {fbHref && (
        <a
          href={fbHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Przejdź na stronę Jubiler Wołoska na Facebooku"
          className="group flex h-12 items-center justify-between gap-3 border border-[#E6E2D8] bg-[#FAF9F6] px-4 text-xs font-medium text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#18181B] hover:text-white whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#735830]"
        >
          <span className="inline-flex items-center gap-2.5">
            <FacebookIcon className="h-4 w-4 text-[#735830] transition-colors group-hover:text-[#C8A97E]" />
            <span>Facebook</span>
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" aria-hidden="true" />
        </a>
      )}
      {igHref && (
        <a
          href={igHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Przejdź na profil Jubiler Wołoska na Instagramie"
          className="group flex h-12 items-center justify-between gap-3 border border-[#E6E2D8] bg-[#FAF9F6] px-4 text-xs font-medium text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#18181B] hover:text-white whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#735830]"
        >
          <span className="inline-flex items-center gap-2.5">
            <InstagramIcon className="h-4 w-4 text-[#735830] transition-colors group-hover:text-[#C8A97E]" />
            <span>Instagram</span>
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" aria-hidden="true" />
        </a>
      )}
    </div>
  );
};
