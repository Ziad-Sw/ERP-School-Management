'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { toTeacherFormValues, toUpdateTeacherInput } from '../api';
import { TeacherCardFieldsEditable } from '../components/TeacherCardFields';
import { TeacherFormCard } from '../components/TeacherFormCard';
import { useTeacher } from '../hooks/useTeacher';
import { useUpdateTeacher } from '../hooks/useUpdateTeacher';
import { applyCardValues } from '../types';
import type { TeacherCardKey, TeacherFormValues } from '../types';

const CARDS: TeacherCardKey[] = ['personal', 'job', 'academic'];

/**
 * Frame تعديل بيانات المدرس: the same three cards as the profile, each box
 * editable and each card saving on its own with إلغاء + تأكيد.
 */
export function TeacherEditPage({ teacherId }: { teacherId: string }) {
  const t = useTranslations('Teachers.edit');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const teacher = useTeacher(teacherId);
  const update = useUpdateTeacher(teacherId);

  const [values, setValues] = useState<TeacherFormValues | null>(null);
  const [savingCard, setSavingCard] = useState<TeacherCardKey | null>(null);
  const [savedCard, setSavedCard] = useState<TeacherCardKey | null>(null);
  const [error, setError] = useState<{ card: TeacherCardKey; message: string } | null>(null);

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  useEffect(() => {
    if (teacher.data && !values) setValues(toTeacherFormValues(teacher.data));
  }, [teacher.data, values]);

  if (teacher.isLoading || !values) {
    return (
      <div className="flex-1 px-8 pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('loading')}</p>
      </div>
    );
  }

  if (!teacher.data) {
    return (
      <div className="flex-1 px-8 pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('notFound')}</p>
      </div>
    );
  }

  function handleChange(field: keyof TeacherFormValues, value: string) {
    setValues((current) => (current ? { ...current, [field]: value } : current));
    setSavedCard(null);
    setError(null);
  }

  function handleCancel(card: TeacherCardKey) {
    if (teacher.data) {
      const stored = toTeacherFormValues(teacher.data);
      setValues((current) => (current ? applyCardValues(current, stored, card) : current));
    }
    setSavedCard(null);
    setError(null);
  }

  function handleConfirm(card: TeacherCardKey) {
    if (!values) return;
    if (card === 'personal') {
      if (!values.fullName.trim() || !values.email.trim()) {
        setError({ card, message: t('errors.required') });
        return;
      }
    }

    setError(null);
    setSavingCard(card);
    update.mutate(toUpdateTeacherInput(card, values), {
      onSuccess: (profile) => {
        setValues(toTeacherFormValues(profile));
        setSavingCard(null);
        setSavedCard(card);
      },
      onError: () => {
        setSavingCard(null);
        setError({ card, message: t('errors.saveFailed') });
      },
    });
  }

  return (
    <div className="flex-1 space-y-6 px-8 pb-12">
      <header className="text-start">
        <h1 className="text-[32px] font-bold text-text-color">{t('title')}</h1>
      </header>

      {CARDS.map((card) => (
        <TeacherFormCard
          key={card}
          title={t(`cards.${card}`)}
          confirmLabel={t('confirm')}
          cancelLabel={t('cancel')}
          savedLabel={t('saved')}
          saving={savingCard === card}
          saved={savedCard === card}
          error={error?.card === card ? error.message : null}
          onConfirm={() => handleConfirm(card)}
          onCancel={() => handleCancel(card)}
        >
          <TeacherCardFieldsEditable card={card} values={values} onChange={handleChange} />
        </TeacherFormCard>
      ))}
    </div>
  );
}
