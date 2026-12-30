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
import { validateEmployeeCard, validateEmployeeField } from '../validation';
import type { FieldErrors } from '../validation';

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
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const messages = {
    required: t('errors.required'),
    email: t('errors.email'),
    phone: t('errors.phone'),
    nationalId: t('errors.nationalId'),
  };

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  function handleChange(field: keyof EmployeeFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setError(null);
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleBlur(field: keyof EmployeeFormValues) {
    setFieldErrors((current) => ({
      ...current,
      [field]: validateEmployeeField(field, values[field], messages),
    }));
  }

  function handleConfirm(card: EmployeeCardKey) {
    const cardErrors = validateEmployeeCard(card, values, messages);
    setFieldErrors((current) => ({ ...current, ...cardErrors }));

    if (Object.keys(cardErrors).length > 0) {
      setError({ card, message: t('errors.summary') });
      return;
    }

    setError(null);
    create.mutate(values, {
      onSuccess: (profile) => router.replace(`/employees/${profile.id}/edit`),
      onError: () => setError({ card, message: t('errors.saveFailed') }),
    });
  }

  return (
    <div className="flex-1 space-y-6 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <header className="flex items-start justify-between gap-4">
        <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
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
          <EmployeeCardFieldsEditable
            card={card}
            values={values}
            errors={fieldErrors}
            onChange={handleChange}
            onBlur={handleBlur}
          />
        </EmployeeFormCard>
      ))}
    </div>
  );
}
