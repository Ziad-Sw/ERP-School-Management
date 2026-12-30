'use client';

import { ChevronDown, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';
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

export type LessonDraftField = keyof LessonDraft;

/** What the block shows after a submit: a success line or a failure line. */
export type FormStatus = { type: 'success' | 'error'; message: string } | null;

/** A field's message, in the field's own language and next to it. */
function FieldError({ children }: { children: ReactNode }) {
  return <span className="mt-1 block text-xs text-error-500">{children}</span>;
}

/** The اضف حصة block: two selects, four combo fields and the confirm button. */
export function ScheduleFilters({
  title,
  isEditing = false,
  filters,
  value,
  errors,
  status,
  onChange,
  onBlur,
  onConfirm,
  onDelete,
  onCancelEdit,
  disabled,
  needsSlot = false,
}: {
  /** The block's heading, which the calendar used to carry at its foot. */
  title?: string;
  /** True while an existing entry is open, which turns the confirm into a save. */
  isEditing?: boolean;
  filters: ScheduleFiltersData;
  value: LessonDraft;
  errors: Partial<Record<LessonDraftField, string>>;
  status: FormStatus;
  onChange: (field: LessonDraftField, next: string) => void;
  onBlur: (field: LessonDraftField) => void;
  onConfirm: () => void;
  /** Present while an existing lesson is open for editing. */
  onDelete?: () => void;
  /** Leaves edit mode without saving. */
  onCancelEdit?: () => void;
  disabled?: boolean;
  /** True when nothing is picked in the grid yet. */
  needsSlot?: boolean;
}) {
  const t = useTranslations('Schedule.filters');

  // Every one of these is a pick from the project's own lists, never free text.
  const pickFields: { field: keyof LessonDraft; label: string; options: string[] }[] = [
    { field: 'className', label: t('classLabel'), options: filters.classes },
    { field: 'subject', label: t('subjectLabel'), options: filters.subjects },
    { field: 'period', label: t('periodLabel'), options: filters.periods },
    { field: 'teacher', label: t('teacherLabel'), options: filters.teachers },
  ];

  return (
    <section className="rounded-lg-2 border border-form-box-border bg-white p-4">
      {title ? <h2 className="mb-2 text-start text-sm font-bold text-text-color">{title}</h2> : null}
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="mb-1 block text-xs text-gray">{t('stage')}</span>
          <span className="relative block">
            <select
              value={value.stage}
              aria-invalid={errors.stage ? true : undefined}
              onChange={(event) => onChange('stage', event.target.value)}
              onBlur={() => onBlur('stage')}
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
          {errors.stage ? <FieldError>{errors.stage}</FieldError> : null}
        </label>

        <label className="block">
          <span className="mb-1 block text-xs text-gray">{t('grade')}</span>
          <span className="relative block">
            <select
              value={value.grade}
              aria-invalid={errors.grade ? true : undefined}
              onChange={(event) => onChange('grade', event.target.value)}
              onBlur={() => onBlur('grade')}
              className="h-10 w-full cursor-pointer appearance-none rounded-md border border-form-box-border bg-input-field-fill px-3 pe-8 text-start text-sm text-text-color focus:border-brand-500 focus:outline-none"
            >
              <option value="">{t('grade')}</option>
              {(filters.gradesByStage[value.stage] ?? filters.grades).map((grade) => (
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
          {errors.grade ? <FieldError>{errors.grade}</FieldError> : null}
        </label>
      </div>

      <div className="mt-3 space-y-3">
        {pickFields.map(({ field, label, options }) => (
          <label key={field} className="block">
            <span className="mb-1 block text-xs text-gray">{label}</span>
            <span className="relative block">
              <select
                value={value[field]}
                aria-invalid={errors[field] ? true : undefined}
                onChange={(event) => onChange(field, event.target.value)}
                onBlur={() => onBlur(field)}
                className="h-10 w-full cursor-pointer appearance-none rounded-md border border-form-box-border bg-input-field-fill px-3 pe-8 text-start text-sm text-text-color focus:border-brand-500 focus:outline-none"
              >
                <option value="">{label}</option>
                {options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 text-gray"
              />
            </span>
            {errors[field] ? <FieldError>{errors[field]}</FieldError> : null}
          </label>
        ))}
      </div>

      {status ? (
        <p
          role={status.type === 'error' ? 'alert' : 'status'}
          className={`mt-3 text-xs ${status.type === 'error' ? 'text-error-500' : 'text-brand-600'}`}
        >
          {status.message}
        </p>
      ) : null}

      {needsSlot ? (
        <p className="mb-2 text-start text-xs text-gray">{t('selectSlot')}</p>
      ) : null}

      <button
        type="button"
        onClick={onConfirm}
        disabled={disabled || needsSlot}
        className="mt-4 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-secondary-500 text-sm font-bold text-text-color-a-button transition-colors hover:bg-secondary-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {disabled ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
        {disabled ? t('saving') : isEditing ? t('saveEdit') : t('confirm')}
      </button>

      {onCancelEdit ? (
        <button
          type="button"
          onClick={onCancelEdit}
          className="mt-2 flex h-10 w-full cursor-pointer items-center justify-center rounded-md border border-form-box-border text-sm font-bold text-text-color transition-colors hover:bg-alpha-brand-16"
        >
          {t('cancelEdit')}
        </button>
      ) : null}

      {onDelete ? (
        <button
          type="button"
          onClick={onDelete}
          className="mt-2 flex h-10 w-full cursor-pointer items-center justify-center rounded-md border border-error-500 text-sm font-bold text-error-500 transition-colors hover:bg-otp-error-fill"
        >
          {t('delete')}
        </button>
      ) : null}
    </section>
  );
}
