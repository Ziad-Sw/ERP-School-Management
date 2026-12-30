'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocale } from 'next-intl';

import { Link } from '@/lib/i18n/navigation';

type PerformanceCardProps = {
  title: string;
  description: string;
  count: number;
  percent: number;
  /** The page this card opens; the whole card is the link. */
  href: string;
};

/**
 * 597x177 performance card (design-system.md §5.5): photo background with a
 * dark overlay, title top inline-start, the chevron at the inline end, the
 * description bottom inline-start and the count with its percentage donut
 * bottom inline-end. The photo is a brand gradient because the repo has no
 * dashboard imagery yet.
 */
export function PerformanceCard({
  title,
  description,
  count,
  percent,
  href,
}: PerformanceCardProps) {
  const locale = useLocale();
  const Chevron = locale === 'ar' ? ChevronLeft : ChevronRight;

  return (
    <Link
      href={href}
      className="group relative block min-h-[8.85rem] w-full overflow-hidden rounded-md bg-brand-600 p-6 text-text-color-a-button transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(135deg,#0B7A70_0%,#096259_60%,#074A43_100%)]"
      />

      <div className="relative flex h-full flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-start text-[1.6rem] font-medium leading-tight">{title}</h3>
          <Chevron
            size={24}
            aria-hidden="true"
            className="shrink-0 transition-transform duration-200 group-hover:scale-110"
          />
        </div>

        <div className="flex items-end justify-between gap-4">
          <p className="text-start text-xl font-normal text-white/85">{description}</p>

          <span className="flex items-center gap-3">
            <p className="font-plex-sans text-[2rem] font-medium leading-none">{count}</p>
            <span
              className="flex h-14 w-14 items-center justify-center rounded-full font-plex-sans text-sm font-semibold"
              style={{
                background: `conic-gradient(#FFFFFF ${percent}%, rgba(255,255,255,0.25) ${percent}% 100%)`,
              }}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-700">
                {percent}%
              </span>
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
