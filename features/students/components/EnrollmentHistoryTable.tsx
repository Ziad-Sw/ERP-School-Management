'use client';

import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

import type { EnrollmentHistoryRow } from '../types';
import { EnrollmentStatusPill } from './EnrollmentCard';

/**
 * سجل القيد table (frame 3-20968): grade, study year, enrollment status and
 * absence days, one row per enrollment year.
 */
export function EnrollmentHistoryTable({ rows }: { rows: EnrollmentHistoryRow[] }) {
  const t = useTranslations('Students.enrollment.history');
  const tStatus = useTranslations('Students.list.status');

  const columns = [t('columns.grade'), t('columns.year'), t('columns.status'), t('columns.absence')];

  return (
    <table className="w-full border-separate border-spacing-0 text-start">
      <thead>
        <tr className="bg-card-background">
          {columns.map((column) => (
            <th
              key={column}
              scope="col"
              className="whitespace-nowrap px-3 py-3 text-start text-sm font-bold text-brand-500 first:rounded-s-sm first:ps-4 last:rounded-e-sm"
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={row.id} className={cn(index % 2 === 1 && 'bg-card-background/60')}>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color first:ps-4">
              {row.grade}
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color">{row.year}</td>
            <td className="whitespace-nowrap px-3 py-3">
              <EnrollmentStatusPill status={row.status} label={tStatus(row.status)} />
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color last:pe-4">
              {row.absenceDays}
            </td>
          </tr>
        ))}
        {rows.length === 0 ? (
          <tr>
            <td colSpan={columns.length} className="px-4 py-6 text-center text-sm text-gray">
              {t('empty')}
            </td>
          </tr>
        ) : null}
      </tbody>
    </table>
  );
}
