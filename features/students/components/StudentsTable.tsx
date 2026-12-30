'use client';

import { Eye, Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

import type { EnrollmentStatus, StudentListItem } from '../types';

/**
 * Table from the students list artboard (قائمة الطلاب, node 3-20488).
 * Column order is the artboard's, inline start to inline end: name, student id,
 * grade, class, email, gender, actions, enrollment status.
 */
export function StudentsTable({
  rows,
  onEdit,
  onView,
}: {
  rows: StudentListItem[];
  onEdit: (student: StudentListItem) => void;
  onView: (student: StudentListItem) => void;
}) {
  const t = useTranslations('Students.list');
  const tStudents = useTranslations('Students');

  const columns = [
    t('columns.name'),
    t('columns.studentCode'),
    t('columns.grade'),
    t('columns.classRoom'),
    t('columns.email'),
    t('columns.gender'),
    t('columns.actions'),
    t('columns.status'),
  ];

  const statusLabel: Record<EnrollmentStatus, string> = {
    active: t('status.active'),
    suspended: t('status.suspended'),
  };

  const statusClass: Record<EnrollmentStatus, string> = {
    active: 'bg-finance-500/16 text-finance-500',
    suspended: 'bg-error-500/16 text-error-500',
  };

  const statusDot: Record<EnrollmentStatus, string> = {
    active: 'bg-finance-500',
    suspended: 'bg-error-500',
  };

  return (
    <table className="w-full min-w-[52rem] border-separate border-spacing-0 text-start">
      <thead>
        <tr className="bg-card-background">
          {columns.map((column) => (
            <th
              key={column}
              scope="col"
              className="whitespace-nowrap bg-card-background px-3 py-3 text-start text-sm font-bold text-brand-500 first:sticky first:start-0 first:z-10 first:rounded-s-sm first:ps-4 first:ltr:shadow-[inset_-1px_0_0_#E3E1EA] first:rtl:shadow-[inset_1px_0_0_#E3E1EA] last:rounded-e-sm"
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((student, index) => (
          <tr
            key={student.id}
            className={cn(index % 2 === 1 && 'bg-row-alt')}
          >
            <td
              className={cn(
                'sticky start-0 z-10 px-3 py-3 first:ps-4 ltr:shadow-[inset_-1px_0_0_#E3E1EA] rtl:shadow-[inset_1px_0_0_#E3E1EA]',
                index % 2 === 1 ? 'bg-row-alt' : 'bg-white',
              )}
            >
              <span className="flex items-center gap-3">
                <input
                  type="checkbox"
                  aria-label={student.name}
                  className="h-4 w-4 shrink-0 rounded-xs border border-stroke accent-brand-500"
                />
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-600">
                  {student.name.slice(0, 1)}
                </span>
                <span className="whitespace-nowrap text-sm text-text-color">
                  {student.name}
                </span>
              </span>
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color">
              {student.studentCode}
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color">
              {student.grade}
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color">
              {student.classRoom}
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color">
              {student.email}
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color">
              {tStudents(`genders.${student.gender}`)}
            </td>
            <td className="px-3 py-3">
              <span className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onEdit(student)}
                  className="flex flex-col items-center gap-0.5 text-brand-500 transition-colors hover:text-brand-600"
                >
                  <Pencil size={16} aria-hidden="true" />
                  <span className="text-[0.5rem]">{t('actions.edit')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onView(student)}
                  className="flex flex-col items-center gap-0.5 text-gray transition-colors hover:text-text-color"
                >
                  <Eye size={16} aria-hidden="true" />
                  <span className="text-[0.5rem]">{t('actions.view')}</span>
                </button>
              </span>
            </td>
            <td className="px-3 py-3 last:pe-4">
              <span
                className={cn(
                  'inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold',
                  statusClass[student.enrollmentStatus]
                )}
              >
                {statusLabel[student.enrollmentStatus]}
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-2 w-2 rounded-full',
                    statusDot[student.enrollmentStatus]
                  )}
                />
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
