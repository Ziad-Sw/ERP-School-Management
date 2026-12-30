'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useState } from 'react';

import { cn } from '@/lib/utils';

const WEEK_START = 0; // Sunday
const LATIN_WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

type CalendarCell = {
  key: string;
  day: number;
  date: Date;
  inMonth: boolean;
  isToday: boolean;
};

function buildMonth(year: number, month: number): CalendarCell[] {
  const firstOfMonth = new Date(year, month, 1);
  const offset = (firstOfMonth.getDay() - WEEK_START + 7) % 7;
  const start = new Date(year, month, 1 - offset);
  const today = new Date();
  const cells: CalendarCell[] = [];

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    cells.push({
      key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
      day: date.getDate(),
      date,
      inMonth: date.getMonth() === month,
      isToday:
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth() &&
        date.getDate() === today.getDate(),
    });
  }

  return cells;
}

/** The month card both الجدول الدراسي and الامتحانات show: header, weekday row, day grid. */
export function MonthCalendar({
  caption,
  previousLabel,
  nextLabel,
  selectedDay,
  onSelectDay,
}: {
  /** The block's own heading, printed above the calendar when a page still wants it here. */
  caption?: string;
  previousLabel: string;
  nextLabel: string;
  /** The picked day, as yyyy-mm-dd in local time. */
  selectedDay?: string;
  onSelectDay?: (date: Date) => void;
}) {
  const locale = useLocale();
  // «Next month» sits at the inline-end and «previous» at the inline-start; the glyph
  // follows the reading direction so each arrow points the way the month moves.
  const NextIcon = locale === 'ar' ? ChevronLeft : ChevronRight;
  const PreviousIcon = locale === 'ar' ? ChevronRight : ChevronLeft;
  const today = new Date();
  const [visible, setVisible] = useState({ year: today.getFullYear(), month: today.getMonth() });

  const cells = buildMonth(visible.year, visible.month);
  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(visible.year, visible.month, 1));

  function shift(delta: number) {
    setVisible((current) => {
      const next = new Date(current.year, current.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  return (
    <section className="rounded-lg-2 border border-form-box-border bg-white p-4">
      <header className="mb-3 flex items-center justify-between">
        <button
          type="button"
          aria-label={nextLabel}
          onClick={() => shift(1)}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-text-color hover:bg-alpha-brand-16"
        >
          <NextIcon aria-hidden="true" />
        </button>
        <p className="text-base font-bold text-text-color">{monthLabel}</p>
        <button
          type="button"
          aria-label={previousLabel}
          onClick={() => shift(-1)}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-text-color hover:bg-alpha-brand-16"
        >
          <PreviousIcon aria-hidden="true" />
        </button>
      </header>

      <div dir="ltr" className="grid grid-cols-7 gap-y-1 text-center">
        {LATIN_WEEKDAYS.map((weekday) => (
          <span key={weekday} className="py-1 text-xs font-bold text-text-color">
            {weekday}
          </span>
        ))}
        {cells.map((cell) => {
          const cellKey = cell.key;
          const isSelected = selectedDay === cellKey;
          const className = cn(
            'mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs',
            isSelected
              ? 'bg-brand-500 font-bold text-white'
              : cell.isToday
                ? 'border-2 border-brand-500 font-bold text-brand-600'
                : cell.inMonth
                  ? 'text-text-color'
                  : 'text-gray/60'
          );

          if (!onSelectDay) {
            return (
              <span key={cellKey} className={className}>
                {cell.day}
              </span>
            );
          }

          return (
            <button
              key={cellKey}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectDay(cell.date)}
              className={cn(className, 'cursor-pointer hover:bg-alpha-brand-16')}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      {caption ? (
        <p className="mt-4 text-start text-sm font-bold text-text-color">{caption}</p>
      ) : null}
    </section>
  );
}
