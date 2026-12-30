'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { EmployeeCardFieldsEditable } from '../components/EmployeeCardFields';
import { EmployeeFormCard } from '../components/EmployeeFormCard';
import { useCreateEmployee } from '../hooks/useEmployeesList';
import type { EmployeeCardKey, EmployeeFormValues } from '../types';

const CARDS: EmployeeCardKey[] = ['personal', 'job', 'academic'];

const EMPTY_VALUES: EmployeeFormValues = {
  fullName: '',
  birthDate: '',
  gender: 'male',
  department: '',
  nationalId: '',
  employeeCode: '',
  nationality: '',
  religion: '',
  bloodType: '',
  password: '',
  email: '',
  phone: '',
  hireDate: '',
  academicRank: '',
  monthlyLeaves: '',
  extraHour: '',
  classes: '',
  baseDay: '',
  salary: '',
  bonus: '',
  workHours: '',
  deduction: '',
  contractEndDate: '',
  qualification: '',
  university: '',
  languages: '',
  gpa: '',
  certificates: '',
  experienceYears: '',
  certificatesFile: '',
  qualificationFile: '',
};

/**
 * Frame إضافة مُوظف جديد: the three cards empty and editable, each with its own
 * تأكيد. The first confirmed card creates the employee, then the page moves to
 * the edit frame so the other cards keep saving one at a time.
 */
export function AddEmployeePage() {
  const t = useTranslations('Employees.add');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const create = useCreateEmployee();

  const [values, setValues] = useState<EmployeeFormValues>(EMPTY_VALUES);
  const [error, setError] = useState<{ card: EmployeeCardKey; message: string } | null>(null);

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  function handleChange(field: keyof EmployeeFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setError(null);
  }

  function handleConfirm(card: EmployeeCardKey) {
    if (!values.fullName.trim() || !values.email.trim()) {
      setError({ card, message: t('errors.required') });
      return;
    }

    setError(null);
    create.mutate(values, {
      onSuccess: (profile) => router.replace(`/employees/${profile.id}/edit`),
      onError: () => setError({ card, message: t('errors.saveFailed') }),
    });
  }

  return (
    <div className="flex-1 space-y-6 px-8 pb-12">
      <header className="flex items-start justify-between gap-4">
        <h1 className="text-[32px] font-bold text-text-color">{t('title')}</h1>
        <button
          type="button"
          onClick={() => router.push('/employees')}
          aria-label={t('close')}
          className="mt-2 flex h-8 w-8 items-center justify-center rounded-sm text-gray transition-colors hover:text-text-color"
        >
          <X size={22} aria-hidden="true" />
        </button>
      </header>

      {CARDS.map((card) => (
        <EmployeeFormCard
          key={card}
          title={t(`cards.${card}`)}
          confirmLabel={t('confirm')}
          cancelLabel={t('cancel')}
          savedLabel={t('saved')}
          saving={create.isPending}
          error={error?.card === card ? error.message : null}
          onConfirm={() => handleConfirm(card)}
          onCancel={() => router.push('/employees')}
        >
          <EmployeeCardFieldsEditable card={card} values={values} onChange={handleChange} />
        </EmployeeFormCard>
      ))}
    </div>
  );
}
