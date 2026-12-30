'use client';

import { Bookmark, Copy } from 'lucide-react';

import { cn } from '@/lib/utils';

import { Card } from './Card';

export type StatCardProps = {
  illustration: React.ReactNode;
  label: string;
  count: number;
  isActive?: boolean;
  accentColor?: string;
  onClick?: () => void;
  className?: string;
};

/**
 * Clickable category filter card (Stats/Count card, design-system.md §5.5).
 * Built on top of `Card`. All content comes from props — no hardcoded
 * text, illustrations, or accent colors.
 *
 * RTL: the illustration sits at the inline-start (visual right in Arabic),
 * the label just next to it, the count centered, and the circular badge at
 * the inline-end bottom (visual left in Arabic). Logical properties are used
 * throughout so the layout flips correctly with `dir`.
 *
 * @example accentColor="border-b-brand-500"
 */
export function StatCard({
  illustration,
  label,
  count,
  isActive = false,
  accentColor,
  onClick,
  className,
}: StatCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={cn(
        'h-full min-h-[8.3rem] w-full cursor-pointer bg-transparent p-0 text-start transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500',
        className
      )}
    >
      <Card
        padding="none"
        className={cn(
          'relative flex h-full w-full flex-col overflow-hidden',
          isActive && 'border-b-4',
          isActive && accentColor
        )}
      >
        {isActive && (
          <Bookmark
            aria-hidden="true"
            className="absolute end-4 top-0 h-5 w-5 fill-secondary-500 text-secondary-500"
          />
        )}
        <div className="flex items-start gap-3 px-5 pt-4">
          <span aria-hidden="true" className="shrink-0">
            {illustration}
          </span>
          <h3 className="min-w-0 pt-1 font-tajawal text-2xl font-bold leading-snug text-text-color">
            {label}
          </h3>
        </div>
        <p className="flex flex-1 items-center justify-center font-plex-sans text-4xl font-medium text-text-color">
          {count}
        </p>
        <span
          aria-hidden="true"
          className="absolute bottom-3 end-3 flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-brand-600"
        >
          <Copy className="h-4 w-4" />
        </span>
      </Card>
    </button>
  );
}
