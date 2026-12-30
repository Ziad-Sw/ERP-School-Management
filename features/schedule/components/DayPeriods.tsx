'use client';

import { ListFilter } from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { DayLesson } from '../types';

/** حصص اليوم: the day's lessons with their time and marker. */
export function DayPeriods({ lessons }: { lessons: DayLesson[] }) {
  const t = useTranslations('Schedule.dayPeriods');

  return (
    <section className="rounded-lg-2 border border-form-box-border bg-white p-4">
      <header className="mb-3 flex items-center justify-between">
        <ListFilter size={18} aria-hidden="true" className="text-text-color" />
        <h2 className="text-sm font-bold text-text-color">{t('title')}</h2>
      </header>

      {lessons.length === 0 ? (
        <p className="py-4 text-center text-xs text-gray">{t('empty')}</p>
      ) : (
        <ul className="space-y-2">
          {lessons.map((lesson) => (
            <li key={lesson.id} className="flex items-center justify-between gap-2 text-xs">
              <span className="text-start text-text-color">
                {lesson.subject} {lesson.period}
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-gray">
                <span className="h-2 w-2 rounded-full bg-error-500" aria-hidden="true" />
                {lesson.time}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
