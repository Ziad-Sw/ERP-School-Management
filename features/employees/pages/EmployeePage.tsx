'use client';

import { ChevronLeft, ChevronRight, CirclePlus, FileUp, Plus, Search, Send } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { AllEmployeeNoticeDialog } from '../components/AllEmployeeNoticeDialog';
import { EmployeeTable } from '../components/EmployeeTable';
import { useEmployeesList } from '../hooks/useEmployeesList';
import type { EmployeeListItem } from '../types';

const PAGE_SIZES = [10, 25, 50, 100];

/** Frame قائمة الموظفين: title, the action row, the search row, the table and the pager. */
export function EmployeePage() {
  const t = useTranslations('Employees.list');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [noticeOpen, setNoticeOpen] = useState(false);

  const employee = useEmployeesList({ search, page, pageSize });

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  useEffect(() => {
    setPage(1);
  }, [search, pageSize]);

  const rows = employee.data?.items ?? [];
  const totalPages = employee.data?.totalPages ?? 1;

  function handleEdit(employee: EmployeeListItem) {
    router.push(`/employees/${employee.id}/edit`);
  }

  function handleView(employee: EmployeeListItem) {
    router.push(`/employees/${employee.id}`);
  }

  return (
    <div className="flex-1 px-8 pb-12">
      {/* The frame carries no visible page title; keep the heading for a11y only. */}
      <h1 className="sr-only">{t('title')}</h1>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <span className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="small"
            iconLeft={<Send size={18} />}
            onClick={() => setNoticeOpen(true)}
          >
            {t('noticeAll')}
          </Button>
          <Button
            variant="primary"
            size="small"
            iconLeft={<CirclePlus size={18} />}
            onClick={() => router.push('/employees/new')}
          >
            {t('addEmployee')}
          </Button>
        </span>

        <span className="flex items-center gap-2">
          <Button variant="outline" size="small" iconLeft={<FileUp size={18} />}>
            {t('import')}
          </Button>
          <Button
            variant="outline"
            size="small"
            iconLeft={<Plus size={18} />}
            onClick={() => router.push('/employees/new')}
          >
            {t('add')}
          </Button>
        </span>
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
            className="h-10 rounded-sm border border-stroke bg-input-field-fill px-3 text-sm text-text-color focus:border-brand-500 focus:outline-none"
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>

          <div className="relative w-full max-w-[320px]">
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-gray"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
              className="h-10 w-full rounded-sm border border-stroke bg-input-field-fill ps-10 pe-3 text-start text-sm text-text-color placeholder:text-auth-placeholder focus:border-brand-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {employee.isLoading ? (
            <p className="py-10 text-center text-sm text-gray">{t('loading')}</p>
          ) : rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray">{t('empty')}</p>
          ) : (
            <EmployeeTable rows={rows} onEdit={handleEdit} onView={handleView} />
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
            <ChevronRight size={18} aria-hidden="true" />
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
            <ChevronLeft size={18} aria-hidden="true" />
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
