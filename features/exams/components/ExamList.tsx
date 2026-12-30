'use client';

import { ListFilter } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

import type { DayExam } from '../types';

/** امتحانات اليوم: the day's exams and revisions with their window. */
export function ExamList({ exams, className }: { exams: DayExam[]; className?: string }) {
  const t = useTranslations('Exams.dayExams');

  return (
    <section className={cn('rounded-lg-2 border border-form-box-border bg-white p-4', className)}>
      <header className="mb-3 flex items-center justify-between">
        <ListFilter size={18} aria-hidden="true" className="text-text-color" />
        <h2 className="text-sm font-bold text-text-color">{t('title')}</h2>
      </header>

      {exams.length === 0 ? (
        <p className="py-4 text-center text-xs text-gray">{t('empty')}</p>
      ) : (
        <ul className="space-y-2">
          {exams.map((exam) => (
            <li key={exam.id} className="flex items-center justify-between gap-2 text-xs">
              <span className="flex min-w-0 items-center gap-1.5 text-start text-text-color">
                <span
                  className={cn(
                    'rounded px-1 py-0.5 text-[0.5rem]',
                    exam.kind === 'exam'
                      ? 'bg-alpha-brand-16 text-text-color'
                      : 'bg-otp-error-fill text-text-color'
                  )}
                >
                  {exam.kind === 'exam' ? t('exam') : t('revision')}
                </span>
                <span className="truncate" title={`${exam.subject} ${exam.className}`}>
                  {exam.subject}
                </span>
              </span>
              <span dir="ltr" className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-gray">
                <span className="h-2 w-2 rounded-full bg-error-500" aria-hidden="true" />
                {exam.time}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
