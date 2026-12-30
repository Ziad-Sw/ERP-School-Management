'use client';

import { Eye, Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

import type { TeacherListItem } from '../types';

/**
 * Table from the teachers list artboard (قائمة المدرسين).
 * Column order is the artboard's, inline start to inline end: name, teacher id,
 * subjects, specialization, email, gender, actions.
 */
export function TeachersTable({
  rows,
  onEdit,
  onView,
}: {
  rows: TeacherListItem[];
  onEdit: (teacher: TeacherListItem) => void;
  onView: (teacher: TeacherListItem) => void;
}) {
  const t = useTranslations('Teachers.list');
  const tTeachers = useTranslations('Teachers');

  const columns = [
    t('columns.name'),
    t('columns.teacherCode'),
    t('columns.subjects'),
    t('columns.specialization'),
    t('columns.email'),
    t('columns.gender'),
    t('columns.actions'),
  ];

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
        {rows.map((teacher, index) => (
          <tr key={teacher.id} className={cn(index % 2 === 1 && 'bg-row-alt')}>
            <td
              className={cn(
                'sticky start-0 z-10 px-3 py-3 first:ps-4 ltr:shadow-[inset_-1px_0_0_#E3E1EA] rtl:shadow-[inset_1px_0_0_#E3E1EA]',
                index % 2 === 1 ? 'bg-row-alt' : 'bg-white',
              )}
            >
              <span className="flex items-center gap-3">
                <input
                  type="checkbox"
                  aria-label={teacher.name}
                  className="h-4 w-4 shrink-0 rounded-xs border border-stroke accent-brand-500"
                />
                <span className="whitespace-nowrap text-sm text-text-color">{teacher.name}</span>
              </span>
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color">
              {teacher.teacherCode}
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color">
              {teacher.subjects}
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color">
              {teacher.specialization}
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color">
              {teacher.email}
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-sm text-text-color">
              {tTeachers(`genders.${teacher.gender}`)}
            </td>
            <td className="px-3 py-3 last:pe-4">
              <span className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onEdit(teacher)}
                  className="flex flex-col items-center gap-0.5 text-brand-500 transition-colors hover:text-brand-600"
                >
                  <Pencil size={16} aria-hidden="true" />
                  <span className="text-[0.5rem]">{t('actions.edit')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onView(teacher)}
                  className="flex flex-col items-center gap-0.5 text-gray transition-colors hover:text-text-color"
                >
                  <Eye size={16} aria-hidden="true" />
                  <span className="text-[0.5rem]">{t('actions.view')}</span>
                </button>
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
