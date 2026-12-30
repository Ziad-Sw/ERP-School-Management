'use client';

import { ClipboardList, Pencil, Percent, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { toEnrollmentEditValues, toUpdateEnrollmentInput } from '../api';
import { EditCard } from '../components/EditCard';
import { EnrollmentInput } from '../components/EnrollmentCard';
import { useEnrollment } from '../hooks/useEnrollment';
import { useUpdateEnrollment } from '../hooks/useUpdateEnrollment';
import type { EnrollmentCardKey, EnrollmentEditValues } from '../types';

/**
 * Frame تعديل قيد الطالب (node 3-21224): the same enrollment record as a form.
 * Four cards - سجل القيد, ملخص القيد, الاستثناءات والقرارات الإدارية and
 * المسار الدراسي الزمني - and each card saves on its own.
 */
export function StudentEnrollmentEditPage({ studentId }: { studentId: string }) {
  const t = useTranslations('Students.enrollmentEdit');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const enrollment = useEnrollment(studentId);
  const update = useUpdateEnrollment(studentId);

  const [values, setValues] = useState<EnrollmentEditValues | null>(null);
  const [baseline, setBaseline] = useState<EnrollmentEditValues | null>(null);
  const [savingCard, setSavingCard] = useState<EnrollmentCardKey | null>(null);
  const [savedCard, setSavedCard] = useState<EnrollmentCardKey | null>(null);
  const [errorCard, setErrorCard] = useState<{ card: EnrollmentCardKey; message: string } | null>(null);

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  useEffect(() => {
    if (!enrollment.data) return;
    const next = toEnrollmentEditValues(enrollment.data);
    setValues(next);
    setBaseline(next);
  }, [enrollment.data]);

  if (enrollment.isLoading || !values) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('loading')}</p>
      </div>
    );
  }

  const record = enrollment.data;
  if (!record) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('notFound')}</p>
      </div>
    );
  }

  const setField = (key: keyof EnrollmentEditValues, value: string) =>
    setValues((current) => (current ? { ...current, [key]: value } : current));

  function save(card: EnrollmentCardKey) {
    if (!values) return;
    setSavingCard(card);
    setSavedCard(null);
    setErrorCard(null);
    update.mutate(toUpdateEnrollmentInput(card, values), {
      onSuccess: (next) => {
        const refreshed = toEnrollmentEditValues(next);
        setValues(refreshed);
        setBaseline(refreshed);
        setSavedCard(card);
      },
      onError: () => setErrorCard({ card, message: t('failed') }),
      onSettled: () => setSavingCard(null),
    });
  }

  function cancel(card: EnrollmentCardKey) {
    if (!baseline) return;
    setValues((current) => (current ? { ...current, ...pickCard(card, baseline) } : current));
    setSavedCard(null);
    setErrorCard(null);
  }

  const cardProps = (card: EnrollmentCardKey) => ({
    saveLabel: t('save'),
    cancelLabel: t('cancel'),
    savedLabel: t('saved'),
    onSave: () => save(card),
    onCancel: () => cancel(card),
    saving: savingCard === card,
    saved: savedCard === card,
    error: errorCard?.card === card ? errorCard.message : null,
  });

  return (
    <div className="flex-1 space-y-6 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <header className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-alpha-brand-16 text-brand-500">
          <ClipboardList size={22} aria-hidden="true" />
        </span>
        <div className="text-start">
          <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
          <p className="mt-1 text-sm text-gray">
            {record.studentName} - {record.grade}
          </p>
        </div>
      </header>

      <EditCard title={t('cards.record')} columns={2} {...cardProps('record')}>
        <EnrollmentInput label={t('fields.grade')} value={values.grade} onChange={(v) => setField('grade', v)} />
        <EnrollmentInput label={t('fields.year')} value={values.year} onChange={(v) => setField('year', v)} />
      </EditCard>

      <EditCard title={t('cards.summary')} columns={2} {...cardProps('summary')}>
        <EnrollmentInput
          label={t('fields.number')}
          value={values.enrollmentNumber}
          onChange={(v) => setField('enrollmentNumber', v)}
        />
        <EnrollmentInput
          label={t('fields.date')}
          value={values.enrollmentDate}
          onChange={(v) => setField('enrollmentDate', v)}
        />
        <EnrollmentInput label={t('fields.type')} value={values.type} onChange={(v) => setField('type', v)} />
        <EnrollmentInput label={t('fields.officer')} value={values.officer} onChange={(v) => setField('officer', v)} />
      </EditCard>

      <EditCard title={t('cards.exceptions')} columns={2} {...cardProps('exceptions')}>
        <div className="space-y-4 rounded-md border border-form-box-border p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-text-color">
            <Percent size={16} aria-hidden="true" className="text-brand-500" />
            {t('groups.discounts')}
          </p>
          <EnrollmentInput
            label={t('fields.deviceDiscount')}
            value={values.deviceDiscount}
            onChange={(v) => setField('deviceDiscount', v)}
          />
          <EnrollmentInput
            label={t('fields.excellenceDiscount')}
            value={values.excellenceDiscount}
            onChange={(v) => setField('excellenceDiscount', v)}
          />
        </div>
        <div className="space-y-4 rounded-md border border-form-box-border p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-text-color">
            <ShieldCheck size={16} aria-hidden="true" className="text-brand-500" />
            {t('groups.exemptions')}
          </p>
          <EnrollmentInput
            label={t('fields.exemptions')}
            value={values.exemptions}
            onChange={(v) => setField('exemptions', v)}
          />
        </div>
        <div className="space-y-4 rounded-md border border-form-box-border p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-text-color">
            <Pencil size={16} aria-hidden="true" className="text-brand-500" />
            {t('groups.notes')}
          </p>
          <EnrollmentInput
            label={t('fields.notes')}
            value={values.notes}
            onChange={(v) => setField('notes', v)}
            multiline
            rows={4}
          />
        </div>
      </EditCard>

      <EditCard title={t('cards.track')} columns={3} {...cardProps('track')}>
        <EnrollmentInput label={t('fields.joinYear')} value={values.joinYear} onChange={(v) => setField('joinYear', v)} />
        <EnrollmentInput
          label={t('fields.currentGrade')}
          value={values.currentGrade}
          onChange={(v) => setField('currentGrade', v)}
        />
        <EnrollmentInput
          label={t('fields.remainingYears')}
          value={values.remainingYears}
          onChange={(v) => setField('remainingYears', v)}
        />
        <EnrollmentInput
          label={t('fields.currentYear')}
          value={values.currentYear}
          onChange={(v) => setField('currentYear', v)}
        />
        <EnrollmentInput
          label={t('fields.graduationYear')}
          value={values.graduationYear}
          onChange={(v) => setField('graduationYear', v)}
        />
      </EditCard>
    </div>
  );
}

function pickCard(card: EnrollmentCardKey, values: EnrollmentEditValues): Partial<EnrollmentEditValues> {
  switch (card) {
    case 'record':
      return { grade: values.grade, year: values.year };
    case 'summary':
      return {
        enrollmentNumber: values.enrollmentNumber,
        enrollmentDate: values.enrollmentDate,
        type: values.type,
        officer: values.officer,
      };
    case 'exceptions':
      return {
        deviceDiscount: values.deviceDiscount,
        excellenceDiscount: values.excellenceDiscount,
        exemptions: values.exemptions,
        notes: values.notes,
      };
    case 'track':
      return {
        joinYear: values.joinYear,
        currentGrade: values.currentGrade,
        remainingYears: values.remainingYears,
        currentYear: values.currentYear,
        graduationYear: values.graduationYear,
      };
  }
}
