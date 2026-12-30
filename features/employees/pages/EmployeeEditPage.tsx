'use client';

import { Save, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { toEmployeeFormValues, toUpdateEmployeeInput } from '../api';
import { EmployeeCardFieldsEditable } from '../components/EmployeeCardFields';
import { EmployeeFormCard } from '../components/EmployeeFormCard';
import { useEmployee } from '../hooks/useEmployee';
import { useUpdateEmployee } from '../hooks/useUpdateEmployee';
import { applyCardValues } from '../types';
import type { EmployeeCardKey, EmployeeFormValues } from '../types';
import { validateEmployeeCard, validateEmployeeField } from '../validation';
import type { FieldErrors } from '../validation';

const CARDS: EmployeeCardKey[] = ['personal', 'job', 'academic'];

/**
 * Frame تعديل بيانات الموظف: the same three cards as the profile, each box
 * editable and each card saving on its own with إلغاء + تأكيد.
 */
export function EmployeeEditPage({ employeeId }: { employeeId: string }) {
  const t = useTranslations('Employees.edit');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const employee = useEmployee(employeeId);
  const update = useUpdateEmployee(employeeId);

  const [values, setValues] = useState<EmployeeFormValues | null>(null);
  const [savingCard, setSavingCard] = useState<EmployeeCardKey | null>(null);
  const [savedCard, setSavedCard] = useState<EmployeeCardKey | null>(null);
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

  useEffect(() => {
    if (employee.data && !values) setValues(toEmployeeFormValues(employee.data));
  }, [employee.data, values]);

  if (employee.isLoading || !values) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('loading')}</p>
      </div>
    );
  }

  if (!employee.data) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('notFound')}</p>
      </div>
    );
  }

  function handleChange(field: keyof EmployeeFormValues, value: string) {
    setValues((current) => (current ? { ...current, [field]: value } : current));
    setSavedCard(null);
    setError(null);
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleBlur(field: keyof EmployeeFormValues) {
    if (!values) return;
    setFieldErrors((current) => ({
      ...current,
      [field]: validateEmployeeField(field, values[field], messages),
    }));
  }

  function handleCancel(card: EmployeeCardKey) {
    if (employee.data) {
      const stored = toEmployeeFormValues(employee.data);
      setValues((current) => (current ? applyCardValues(current, stored, card) : current));
    }
    setSavedCard(null);
    setError(null);
  }

  /** Frame footer: one save across the three cards, then back to the profile. */
  function handleSaveAll() {
    if (!values) return;
    const allErrors: FieldErrors = {};
    for (const card of CARDS) Object.assign(allErrors, validateEmployeeCard(card, values, messages));
    setFieldErrors(allErrors);

    if (Object.keys(allErrors).length > 0) {
      setError({ card: 'personal', message: t('errors.summary') });
      return;
    }

    setError(null);
    setSavingCard('personal');
    update.mutate(
      {
        ...toUpdateEmployeeInput('personal', values),
        ...toUpdateEmployeeInput('job', values),
        ...toUpdateEmployeeInput('academic', values),
      },
      {
        onSuccess: (profile) => {
          setValues(toEmployeeFormValues(profile));
          setSavingCard(null);
          router.push(`/employees/${employeeId}`);
        },
        onError: () => {
          setSavingCard(null);
          setError({ card: 'personal', message: t('errors.saveFailed') });
        },
      }
    );
  }

  function handleConfirm(card: EmployeeCardKey) {
    if (!values) return;
    const cardErrors = validateEmployeeCard(card, values, messages);
    setFieldErrors((current) => ({ ...current, ...cardErrors }));

    if (Object.keys(cardErrors).length > 0) {
      setError({ card, message: t('errors.summary') });
      return;
    }

    setError(null);
    setSavingCard(card);
    update.mutate(toUpdateEmployeeInput(card, values), {
      onSuccess: (profile) => {
        setValues(toEmployeeFormValues(profile));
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
    <div className="flex-1 space-y-6 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <header className="text-start">
        <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
      </header>

      {CARDS.map((card) => (
        <EmployeeFormCard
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
          <EmployeeCardFieldsEditable
            card={card}
            values={values}
            errors={fieldErrors}
            onChange={handleChange}
            onBlur={handleBlur}
          />
        </EmployeeFormCard>
      ))}

      <div className="flex items-center justify-end gap-2">
        <Button
          variant="outline"
          size="small"
          iconLeft={<X size={16} />}
          onClick={() => router.push(`/employees/${employeeId}`)}
        >
          {t('cancelAll')}
        </Button>
        <Button
          variant="primary"
          size="small"
          iconLeft={<Save size={16} />}
          onClick={handleSaveAll}
          loading={savingCard === 'personal'}
        >
          {t('saveAll')}
        </Button>
      </div>
    </div>
  );
}
