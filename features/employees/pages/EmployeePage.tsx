'use client';

import {
  Building2,
  Calculator,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  FileUp,
  Plus,
  Search,
  Send,
  UserCog,
  Users,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { StatCard } from '@/components/ui/StatCard';
import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { AllEmployeeNoticeDialog } from '../components/AllEmployeeNoticeDialog';
import { EmployeeTable } from '../components/EmployeeTable';
import { useEmployeesList } from '../hooks/useEmployeesList';
import { EMPLOYEE_JOB_TYPES } from '../types';
import type { EmployeeJobType, EmployeeListItem } from '../types';

const PAGE_SIZES = [10, 25, 50, 100];

/** Illustration slot of each filter card; the artboard uses drawn people groups. */
const JOB_TYPE_ILLUSTRATIONS: Record<EmployeeJobType, React.ReactNode> = {
  manager: <Users className="icon-xl text-brand-500" />,
  hr: <UserCog className="icon-xl text-brand-500" />,
  affairs: <Building2 className="icon-xl text-brand-500" />,
  accountant: <Calculator className="icon-xl text-brand-500" />,
};

/** Frame قائمة الموظفين: title, the action row, the search row, the table and the pager. */
export function EmployeePage() {
  const t = useTranslations('Employees.list');
  const locale = useLocale();
  // The pager keeps its buttons in place and flips the glyph, so «previous» always points
  // to the start of the reading direction.
  const PreviousIcon = locale === 'ar' ? ChevronRight : ChevronLeft;
  const NextIcon = locale === 'ar' ? ChevronLeft : ChevronRight;
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [jobType, setJobType] = useState<EmployeeJobType | null>(null);

  const employee = useEmployeesList({ search, page, pageSize, jobType: jobType ?? undefined });

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  useEffect(() => {
    setPage(1);
  }, [search, pageSize, jobType]);

  const rows = employee.data?.items ?? [];
  const totalPages = employee.data?.totalPages ?? 1;

  function handleEdit(employee: EmployeeListItem) {
    router.push(`/employees/${employee.id}/edit`);
  }

  function handleView(employee: EmployeeListItem) {
    router.push(`/employees/${employee.id}`);
  }

  function handlePermissions(employee: EmployeeListItem) {
    router.push(`/employees/${employee.id}/permissions`);
  }

  return (
    <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      {/* The frame carries no visible page title; keep the heading for a11y only. */}
      <h1 className="sr-only">{t('title')}</h1>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <span className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="small"
            iconLeft={<Send />}
            onClick={() => setNoticeOpen(true)}
          >
            {t('noticeAll')}
          </Button>
          <Button
            variant="primary"
            size="small"
            iconLeft={<CirclePlus />}
            onClick={() => router.push('/employees/new')}
          >
            {t('addEmployee')}
          </Button>
        </span>

        <span className="flex items-center gap-2">
          <Button variant="outline" size="small" iconLeft={<FileUp />}>
            {t('import')}
          </Button>
          <Button
            variant="outline"
            size="small"
            iconLeft={<Plus />}
            onClick={() => router.push('/employees/new')}
          >
            {t('add')}
          </Button>
        </span>
      </div>

      {/* The four filter cards of frame قائمة الموظفين, in the artboard's order. */}
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {EMPLOYEE_JOB_TYPES.map((type) => (
          <StatCard
            key={type}
            illustration={JOB_TYPE_ILLUSTRATIONS[type]}
            label={t(`jobTypes.${type}`)}
            count={employee.data?.jobTypeCounts?.[type] ?? 0}
            isActive={jobType === type}
            accentColor="border-b-brand-500"
            onClick={() => setJobType((current) => (current === type ? null : type))}
          />
        ))}
      </div>

      <section className="rounded-lg-2 border border-stroke bg-white p-6 shadow-card">
        <div className="mb-4 flex flex-wrap items-center justify-end gap-3">
          <label className="sr-only" htmlFor="employee-page-size">
            {t('rowsPerPage')}
          </label>
          <select
            id="employee-page-size"
            value={pageSize}
            onChange={(event) => setPageSize(Number(event.target.value))}
            className="h-10 rounded-input border border-stroke bg-input-field-fill px-3 text-sm text-text-color focus:border-brand-500 focus:outline-none"
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>

          <div className="relative w-full max-w-[16rem]">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-gray"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
              className="h-10 w-full rounded-input border border-stroke bg-input-field-fill ps-10 pe-3 text-start text-sm text-text-color placeholder:text-auth-placeholder focus:border-brand-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {employee.isLoading ? (
            <p className="py-10 text-center text-sm text-gray">{t('loading')}</p>
          ) : rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray">{t('empty')}</p>
          ) : (
            <div className="w-full overflow-x-auto">
              <EmployeeTable
                rows={rows}
                onEdit={handleEdit}
                onView={handleView}
                onPermissions={handlePermissions}
              />
            </div>
          )}
        </div>

        <nav aria-label={t('page')} className="mt-6 flex items-center justify-center gap-2">
          <button
            type="button"
            aria-label={t('previous')}
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-full text-text-color disabled:opacity-40"
          >
            <PreviousIcon aria-hidden="true" />
          </button>

          {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
            <button
              key={number}
              type="button"
              aria-current={number === page ? 'page' : undefined}
              onClick={() => setPage(number)}
              className={
                number === page
                  ? 'flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-text-color-a-button'
                  : 'flex h-8 w-8 items-center justify-center rounded-full text-sm text-text-color hover:bg-alpha-brand-16'
              }
            >
              {number}
            </button>
          ))}

          <button
            type="button"
            aria-label={t('next')}
            disabled={page >= totalPages}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            className="flex h-8 w-8 items-center justify-center rounded-full text-text-color disabled:opacity-40"
          >
            <NextIcon aria-hidden="true" />
          </button>
        </nav>
      </section>
      {noticeOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <AllEmployeeNoticeDialog onClose={() => setNoticeOpen(false)} />
        </div>
      ) : null}
    </div>
  );
}
