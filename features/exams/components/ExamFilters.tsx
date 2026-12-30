'use client';

import { useTranslations } from 'next-intl';

import type { ExamFilters as FilterOptions, ExamKind } from '../types';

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
  filters,
  value,
  onChange,
  onConfirm,
  disabled,
}: {
  filters: FilterOptions;
  value: ExamDraft;
  onChange: (field: keyof ExamDraft, next: string) => void;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const t = useTranslations('Exams.filters');

  return (
    <section className="rounded-lg-2 border border-form-box-border bg-white p-4">
      <div className="mb-3 grid grid-cols-2 gap-2">
        <label className="block">
          <span className="mb-1 block text-xs text-text-color">{t('grade')}</span>
          <select
            value={value.grade}
            onChange={(event) => onChange('grade', event.target.value)}
            className="w-full cursor-pointer rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
          >
            <option value="">{t('grade')}</option>
            {filters.grades.map((grade) => (
              <option key={grade} value={grade}>
                {grade}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-text-color">{t('stage')}</span>
          <select
            value={value.stage}
            onChange={(event) => onChange('stage', event.target.value)}
            className="w-full cursor-pointer rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
          >
            <option value="">{t('stage')}</option>
            {filters.stages.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="mb-3 block">
        <span className="mb-1 block text-xs text-text-color">{t('classLabel')}</span>
        <input
          value={value.className}
          onChange={(event) => onChange('className', event.target.value)}
          placeholder={t('classPlaceholder')}
          className="w-full rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
        />
      </label>

      <label className="mb-3 block">
        <span className="mb-1 block text-xs text-text-color">{t('subjectLabel')}</span>
        <input
          value={value.subject}
          onChange={(event) => onChange('subject', event.target.value)}
          placeholder={t('subjectPlaceholder')}
          className="w-full rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
        />
      </label>

      <div className="mb-3 grid grid-cols-2 gap-2">
        <label className="block">
          <span className="mb-1 block text-xs text-text-color">{t('from')}</span>
          <input
            type="time"
            value={value.startsAt}
            onChange={(event) => onChange('startsAt', event.target.value)}
            className="w-full rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-text-color">{t('to')}</span>
          <input
            type="time"
            value={value.endsAt}
            onChange={(event) => onChange('endsAt', event.target.value)}
            className="w-full rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
          />
        </label>
      </div>

      <label className="mb-4 block">
        <span className="mb-1 block text-xs text-text-color">{t('invigilatorLabel')}</span>
        <input
          value={value.invigilator}
          onChange={(event) => onChange('invigilator', event.target.value)}
          placeholder={t('invigilatorPlaceholder')}
          className="w-full rounded-md border border-form-box-border bg-white px-2 py-1.5 text-xs text-text-color"
        />
      </label>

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
