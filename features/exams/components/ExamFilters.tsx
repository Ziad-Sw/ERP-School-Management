'use client';

import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import type { ExamFilters as FilterOptions, ExamKind } from '../types';

export type ExamDraftField = keyof ExamDraft;

export type FormStatus = { type: 'success' | 'error'; message: string } | null;

function FieldError({ children }: { children: ReactNode }) {
  return <span className="mt-1 block text-xs text-error-500">{children}</span>;
}

export type ExamDraft = {
  kind: ExamKind;
  stage: string;
  grade: string;
  className: string;
  subject: string;
  invigilator: string;
  startsAt: string;
  endsAt: string;
};

/** The create block: المرحلة/الصف, the class and subject combos, the من/الى window, the invigilator. */
export function ExamFilters({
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
  filters: FilterOptions;
  value: ExamDraft;
  errors: Partial<Record<ExamDraftField, string>>;
  status: FormStatus;
  onChange: (field: ExamDraftField, next: string) => void;
  onBlur: (field: ExamDraftField) => void;
  onConfirm: () => void;
  /** Present while an existing exam is open for editing. */
  onDelete?: () => void;
  /** Leaves edit mode without saving. */
  onCancelEdit?: () => void;
  disabled?: boolean;
  /** True when nothing is picked in the grid yet. */
  needsSlot?: boolean;
}) {
  const t = useTranslations('Exams.filters');
  const isRevision = value.kind === 'revision';

  return (
    <section className="rounded-lg-2 border border-form-box-border bg-white p-4">
      {/* One switch for the two kinds: the form below is the form of the kind picked. */}
      <div className="mb-3 flex gap-1 rounded-full bg-otp-error-fill p-1">
        {(['exam', 'revision'] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            aria-pressed={value.kind === kind}
            onClick={() => onChange('kind', kind)}
            className={`flex-1 cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
              value.kind === kind
                ? 'bg-secondary-500 text-text-color-a-button'
                : 'bg-transparent text-text-color'
            }`}
          >
            {kind === 'exam' ? t('modeExam') : t('modeRevision')}
          </button>
        ))}
      </div>

      {title ? <h2 className="mb-2 text-start text-sm font-bold text-text-color">{title}</h2> : null}
      <div className="mb-3 flex flex-col gap-2">
        <label className="block">
          <span className="mb-1 block text-xs text-text-color">{t('grade')}</span>
          <select
            value={value.grade}
            onChange={(event) => onChange('grade', event.target.value)}
            onBlur={() => onBlur('grade')}
            aria-invalid={errors.grade ? true : undefined}
            className="w-full cursor-pointer rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
          >
            <option value="">{t('grade')}</option>
            {(filters.gradesByStage[value.stage] ?? filters.grades).map((grade) => (
              <option key={grade} value={grade}>
                {grade}
              </option>
            ))}
          </select>
          {errors.grade ? <FieldError>{errors.grade}</FieldError> : null}
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-text-color">{t('stage')}</span>
          <select
            value={value.stage}
            onChange={(event) => onChange('stage', event.target.value)}
            onBlur={() => onBlur('stage')}
            aria-invalid={errors.stage ? true : undefined}
            className="w-full cursor-pointer rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
          >
            <option value="">{t('stage')}</option>
            {filters.stages.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
          {errors.stage ? <FieldError>{errors.stage}</FieldError> : null}
        </label>
      </div>

      <label className="mb-3 block">
        <span className="mb-1 block text-xs text-text-color">{t('classLabel')}</span>
        <select
          value={value.className}
          onChange={(event) => onChange('className', event.target.value)}
          onBlur={() => onBlur('className')}
          aria-invalid={errors.className ? true : undefined}
          className="w-full cursor-pointer rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
        >
          <option value="">{t('classLabel')}</option>
          {filters.classes.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.className ? <FieldError>{errors.className}</FieldError> : null}
      </label>

      <label className="mb-3 block">
        <span className="mb-1 block text-xs text-text-color">{t('subjectLabel')}</span>
        <select
          value={value.subject}
          onChange={(event) => onChange('subject', event.target.value)}
          onBlur={() => onBlur('subject')}
          aria-invalid={errors.subject ? true : undefined}
          className="w-full cursor-pointer rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
        >
          <option value="">{t('subjectLabel')}</option>
          {filters.subjects.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.subject ? <FieldError>{errors.subject}</FieldError> : null}
      </label>

      <div className="mb-3 flex flex-col gap-2">
        <label className="block">
          <span className="mb-1 block text-xs text-text-color">{t('from')}</span>
          <input
            type="time"
            value={value.startsAt}
            onChange={(event) => onChange('startsAt', event.target.value)}
            onBlur={() => onBlur('startsAt')}
            aria-invalid={errors.startsAt ? true : undefined}
            className="w-full rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
          />
          {errors.startsAt ? <FieldError>{errors.startsAt}</FieldError> : null}
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-text-color">{t('to')}</span>
          <input
            type="time"
            value={value.endsAt}
            onChange={(event) => onChange('endsAt', event.target.value)}
            onBlur={() => onBlur('endsAt')}
            aria-invalid={errors.endsAt ? true : undefined}
            className="w-full rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
          />
          {errors.endsAt ? <FieldError>{errors.endsAt}</FieldError> : null}
        </label>
      </div>

      <label className="mb-4 block">
        <span className="mb-1 block text-xs text-text-color">
          {isRevision ? t('teacherLabel') : t('invigilatorLabel')}
        </span>
        <select
          value={value.invigilator}
          onChange={(event) => onChange('invigilator', event.target.value)}
          onBlur={() => onBlur('invigilator')}
          aria-invalid={errors.invigilator ? true : undefined}
          className="w-full cursor-pointer rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
        >
          <option value="">{isRevision ? t('teacherLabel') : t('invigilatorLabel')}</option>
          {filters.teachers.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.invigilator ? <FieldError>{errors.invigilator}</FieldError> : null}
      </label>

      {status ? (
        <p
          role={status.type === 'error' ? 'alert' : 'status'}
          className={`mb-2 text-xs ${status.type === 'error' ? 'text-error-500' : 'text-brand-600'}`}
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
        className="mt-4 h-10 w-full cursor-pointer rounded-md bg-secondary-500 text-sm font-bold text-text-color-a-button transition-colors hover:bg-secondary-600 disabled:cursor-not-allowed disabled:opacity-60"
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
