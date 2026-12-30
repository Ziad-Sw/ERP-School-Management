'use client';

import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

type KpiCardProps = {
  label: string;
  value: string;
  changePercent?: number;
  changeLabel?: string;
  icon: React.ReactNode;
};

/**
 * KPI card for the dashboard row: 286x166 stats card language from
 * design-system.md §5.5 — card-background fill, stroke border, radius 16,
 * label in Tajawal bold and the number in IBM Plex Sans.
 */
export function KpiCard({ label, value, changePercent, changeLabel, icon }: KpiCardProps) {
  const isPositive = (changePercent ?? 0) >= 0;

  return (
    <Card padding="none" className="flex min-h-[8.3rem] w-full flex-col gap-3 p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg text-brand-600">
          {icon}
        </span>
        <h3 className="text-start text-2xl font-bold text-text-color">{label}</h3>
      </div>

      <p className="font-plex-sans text-4xl font-medium text-text-color">{value}</p>

      {changePercent !== undefined && (
        <p className="flex items-center justify-between gap-2 text-sm">
          {changeLabel && <span className="text-gray">{changeLabel}</span>}
          <span
            className={cn(
              'flex items-center gap-1 font-plex-sans font-semibold',
              isPositive ? 'text-finance-500' : 'text-error-500'
            )}
          >
            {isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
            {Math.abs(changePercent)}%
          </span>
        </p>
      )}
    </Card>
  );
}
