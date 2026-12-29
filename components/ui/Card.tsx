'use client';

import { forwardRef } from 'react';

import { cn } from '@/lib/utils';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export type CardProps = {
  children: React.ReactNode;
  className?: string;
  padding?: CardPadding;
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { children, className, padding = 'md' },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        'rounded-md border border-stroke bg-card-background shadow-card',
        PADDING_CLASSES[padding],
        className
      )}
    >
      {children}
    </div>
  );
});
