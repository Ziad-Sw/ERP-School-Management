'use client';

import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { ScheduleFilters as ScheduleFiltersData } from '../types';

export type LessonDraft = {
  stage: string;
  grade: string;
  className: string;
  subject: string;
  period: string;
  teacher: string;
};

/** The اضف حصة block: two selects, four combo fields and the confirm button. */
export function ScheduleFilters({
  filters,
  value,
  onChange,
  onConfirm,
  disabled,
}: {
  filters: ScheduleFiltersData;
  value: LessonDraft;
  onChange: (field: keyof LessonDraft, next: string) => void;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const t = useTranslations('Schedule.filters');

  const textFields: { field: keyof LessonDraft; label: string; placeholder: string }[] = [
    { field: 'className', label: t('classLabel'), placeholder: t('classPlaceholder') },
    { field: 'subject', label: t('subjectLabel'), placeholder: t('subjectPlaceholder') },
    { field: 'period', label: t('periodLabel'), placeholder: t('periodPlaceholder') },
    { field: 'teacher', label: t('teacherLabel'), placeholder: t('teacherPlaceholder') },
  ];

  return (
    <section className="rounded-lg-2 border border-form-box-border bg-white p-4">
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="mb-1 block text-xs text-gray">{t('stage')}</span>
          <span className="relative block">
            <select
              value={value.stage}
              onChange={(event) => onChange('stage', event.target.value)}
              className="h-10 w-full cursor-pointer appearance-none rounded-md border border-form-box-border bg-input-field-fill px-3 pe-8 text-start text-sm text-text-color focus:border-brand-500 focus:outline-none"
            >
              <option value="">{t('stage')}</option>
              {filters.stages.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 text-gray"
            />
          </span>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs text-gray">{t('grade')}</span>
          <span className="relative block">
            <select
              value={value.grade}
              onChange={(event) => onChange('grade', event.target.value)}
              className="h-10 w-full cursor-pointer appearance-none rounded-md border border-form-box-border bg-input-field-fill px-3 pe-8 text-start text-sm text-text-color focus:border-brand-500 focus:outline-none"
            >
              <option value="">{t('grade')}</option>
              {filters.grades.map((grade) => (
                <option key={grade} value={grade}>
                  {grade}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 text-gray"
            />
          </span>
        </label>
      </div>

      <div className="mt-3 space-y-3">
        {textFields.map(({ field, label, placeholder }) => (
          <label key={field} className="block">
            <span className="mb-1 block text-xs text-gray">{label}</span>
            <span className="relative block">
              <input
                type="text"
                value={value[field]}
                placeholder={placeholder}
                onChange={(event) => onChange(field, event.target.value)}
                className="h-10 w-full rounded-md border border-form-box-border bg-input-field-fill px-3 pe-8 text-start text-sm text-text-color placeholder:text-auth-placeholder focus:border-brand-500 focus:outline-none"
              />
              <ChevronDown
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 text-gray"
              />
            </span>
          </label>
        ))}
      </div>

      <button
        type="button"
        onClick={onConfirm}
        disabled={disabled}
        className="mt-4 h-10 w-full cursor-pointer rounded-md bg-secondary-500 text-sm font-bold text-text-color-a-button transition-colors hover:bg-secondary-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {t('confirm')}
      </button>
    </section>
  );
}
