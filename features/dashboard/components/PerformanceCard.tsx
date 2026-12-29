'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLocale } from 'next-intl';

type PerformanceCardProps = {
  title: string;
  description: string;
  count: number;
  percent: number;
};

/**
 * 597x177 performance card (design-system.md §5.5): photo background with a
 * dark overlay, title top inline-start, description below, the big count and
 * a small percentage donut. The photo is a brand gradient because the repo
 * has no dashboard imagery yet.
 */
export function PerformanceCard({ title, description, count, percent }: PerformanceCardProps) {
  const locale = useLocale();
  const Arrow = locale === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <article className="relative min-h-[177px] w-full overflow-hidden rounded-md bg-brand-600 p-6 text-text-color-a-button">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(135deg,#0B7A70_0%,#096259_60%,#074A43_100%)]"
      />

      <div className="relative flex h-full flex-col justify-between gap-4">
        <div className="flex items-start justify-between">
          <div className="text-start">
            <h3 className="text-[32px] font-medium leading-tight">{title}</h3>
            <p className="mt-1 text-xl font-normal text-white/85">{description}</p>
          </div>
          <Arrow size={24} aria-hidden="true" />
        </div>

        <div className="flex items-end justify-between">
          <p className="font-plex-sans text-[40px] font-medium leading-none">{count}</p>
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
        </div>
      </div>
    </article>
  );
}
