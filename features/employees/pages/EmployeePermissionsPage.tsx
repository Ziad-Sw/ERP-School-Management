'use client';

import { Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { EmployeePermissionsTable } from '../components/EmployeePermissionsTable';
import { useEmployeePermissions, useUpdateEmployeePermissions } from '../hooks/useEmployeePermissions';
import type { EmployeePermissionGrant, EmployeePermissionKey, EmployeePermissions } from '../types';

/**
 * Frame صلاحيات الموظف: the employee card on the inline start with its edit
 * affordance, the permission rows beside it, and a save/cancel footer.
 */
export function EmployeePermissionsPage({ employeeId }: { employeeId: string }) {
  const t = useTranslations('Employees.permissions');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const permissions = useEmployeePermissions(employeeId);
  const save = useUpdateEmployeePermissions(employeeId);

  const [grants, setGrants] = useState<EmployeePermissions['grants'] | null>(null);

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  useEffect(() => {
    if (permissions.data) setGrants(permissions.data.grants);
  }, [permissions.data]);

  function handleChange(
    key: EmployeePermissionKey,
    field: keyof EmployeePermissionGrant,
    value: boolean
  ) {
    setGrants((current) =>
      current ? { ...current, [key]: { ...current[key], [field]: value } } : current
    );
  }

  if (permissions.isLoading || !permissions.data || !grants) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('loading')}</p>
      </div>
    );
  }

  const employee = permissions.data;

  return (
    <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <h1 className="mb-6 text-start text-[1.6rem] font-bold text-text-color">{t('title')}</h1>

      <div className="rounded-lg-2 border border-stroke bg-white p-8 shadow-card">
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:justify-between lg:gap-8">
          <div className="flex w-full max-w-[16rem] flex-col items-center gap-3 rounded-lg-2 border border-stroke bg-card-background/40 p-6">
            <span className="relative flex h-28 w-28 items-center justify-center rounded-full bg-brand-100 text-3xl font-bold text-brand-600">
              {employee.employeeName.slice(0, 1)}
              <button
                type="button"
                aria-label={t('editCard')}
                onClick={() => router.push(`/employees/${employeeId}/edit`)}
                className="absolute bottom-1 end-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-brand-500 text-white"
              >
                <Pencil size={14} />
              </button>
            </span>
            <p className="text-lg font-bold text-text-color">{employee.employeeName}</p>
            <p className="text-sm text-gray">{employee.jobTitle}</p>
          </div>

          <div className="w-full min-w-0 flex-1">
            <EmployeePermissionsTable grants={grants} onChange={handleChange} disabled={save.isPending} />
          </div>
        </div>

        <div className="mt-8 flex items-center justify-end gap-3">
          <Button
            variant="outline"
            size="small"
            onClick={() => router.push(`/employees/${employeeId}`)}
            disabled={save.isPending}
          >
            {t('cancel')}
          </Button>
          <Button
            variant="primary"
            size="small"
            onClick={() => save.mutate(grants)}
            disabled={save.isPending}
          >
            {t('save')}
          </Button>
        </div>
        {save.isSuccess ? (
          <p role="status" className="mt-3 text-end text-sm text-brand-600">
            {t('saved')}
          </p>
        ) : null}
        {save.isError ? (
          <p role="alert" className="mt-3 text-end text-sm text-error-500">
            {t('saveFailed')}
          </p>
        ) : null}
      </div>
    </div>
  );
}
