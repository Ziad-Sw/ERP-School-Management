'use client';

import { Bell, FileUp, Pencil, Plus, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { EmployeeCard } from '../components/EmployeeCard';
import { EmployeeCardFieldsReadOnly } from '../components/EmployeeCardFields';
import { EmployeeNoticeDialog } from '../components/EmployeeNoticeDialog';
import { useEmployee } from '../hooks/useEmployee';

/**
 * Frame بيانات الموظف: the page title, one action row above the cards, then the
 * three read-only cards - البيانات الشخصية, البيانات الوظيفية, البيانات العلمية -
 * each with its own تعديل button at the bottom inline end.
 */
export function EmployeeProfilePage({ employeeId }: { employeeId: string }) {
  const t = useTranslations('Employees.profile');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const employee = useEmployee(employeeId);
  const [noticeOpen, setNoticeOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  const profile = employee.data;

  if (employee.isLoading) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('loading')}</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('notFound')}</p>
      </div>
    );
  }

  const editHref = () => router.push(`/employees/${profile.id}/edit`);

  return (
    <div className="flex-1 space-y-6 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <header className="text-start">
        <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="primary"
          size="small"
          iconLeft={<Bell size={18} />}
          onClick={() => setNoticeOpen(true)}
        >
          {t('actions.notify')}
        </Button>

        <span className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="small" iconLeft={<Pencil size={18} />} onClick={editHref}>
            {t('actions.edit')}
          </Button>
          <Button
            variant="outline"
            size="small"
            iconLeft={<ShieldCheck size={18} />}
            onClick={() => router.push(`/employees/${profile.id}/permissions`)}
          >
            {t('actions.permissions')}
          </Button>
          <Button
            variant="outline"
            size="small"
            iconLeft={<FileUp size={18} />}
            onClick={() => router.push('/employees')}
          >
            {t('actions.import')}
          </Button>
          <Button
            variant="outline"
            size="small"
            iconLeft={<Plus size={18} />}
            onClick={() => router.push('/employees/new')}
          >
            {t('actions.add')}
          </Button>
        </span>
      </div>

      <EmployeeCard title={t('cards.personal')} editLabel={t('edit')} onEdit={editHref}>
        <EmployeeCardFieldsReadOnly card="personal" profile={profile} />
      </EmployeeCard>

      <EmployeeCard title={t('cards.job')} editLabel={t('edit')} onEdit={editHref}>
        <EmployeeCardFieldsReadOnly card="job" profile={profile} />
      </EmployeeCard>

      <EmployeeCard title={t('cards.academic')} editLabel={t('edit')} onEdit={editHref}>
        <EmployeeCardFieldsReadOnly card="academic" profile={profile} />
      </EmployeeCard>

      {noticeOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <EmployeeNoticeDialog employeeId={profile.id} onClose={() => setNoticeOpen(false)} />
        </div>
      ) : null}
    </div>
  );
}
