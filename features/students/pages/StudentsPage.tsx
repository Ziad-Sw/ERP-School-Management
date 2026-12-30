'use client';

import { ChevronLeft, ChevronRight, CirclePlus, FileUp, Plus, Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { AddStudentDialog } from '../components/AddStudentDialog';
import { StudentsTable } from '../components/StudentsTable';
import { useStudents } from '../hooks/useStudents';
import type { StudentListItem, StudentStage } from '../types';

const PAGE_SIZES = [10, 25, 50, 100];
const STAGES: StudentStage[] = ['primary', 'preparatory', 'secondary'];

export function StudentsPage() {
  const t = useTranslations('Students.list');
  const locale = useLocale();
  // The pager keeps its buttons in place and flips the glyph, so «previous» always points
  // to the start of the reading direction.
  const PreviousIcon = locale === 'ar' ? ChevronRight : ChevronLeft;
  const NextIcon = locale === 'ar' ? ChevronLeft : ChevronRight;
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();

  const [search, setSearch] = useState('');
  const [stage, setStage] = useState<StudentStage | ''>('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [importError, setImportError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const students = useStudents({
    search,
    stage: stage === '' ? undefined : stage,
    page,
    pageSize,
  });

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  useEffect(() => {
    setPage(1);
  }, [search, stage, pageSize]);

  const rows = students.data?.items ?? [];
  const totalPages = students.data?.totalPages ?? 1;

  async function handleImport(file: File) {
    setImportError(null);
    const body = new FormData();
    body.append('file', file);

    const response = await fetch('/api/students/import', { method: 'POST', body });
    if (!response.ok) {
      setImportError(t('importError'));
      return;
    }
    await students.refetch();
  }

  function handleEdit(student: StudentListItem) {
    router.push(`/students/${student.id}`);
  }

  function handleView(student: StudentListItem) {
    router.push(`/students/${student.id}`);
  }

  return (
    <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <header className="mb-6 text-start">
        <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
      </header>

      <div className="mb-4 flex items-center justify-between gap-4">
        <Button
          variant="primary"
          size="small"
          iconLeft={<CirclePlus />}
          onClick={() => setAddOpen(true)}
        >
          {t('addStudent')}
        </Button>

        <span className="flex items-center gap-2">
          <Button
            variant="outline"
            size="small"
            iconLeft={<FileUp />}
            onClick={() => fileInput.current?.click()}
          >
            {t('import')}
          </Button>
          <Button
            variant="outline"
            size="small"
            iconLeft={<Plus />}
            onClick={() => setAddOpen(true)}
          >
            {t('add')}
          </Button>
        </span>
      </div>

      <input
        ref={fileInput}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleImport(file);
          event.target.value = '';
        }}
      />

      <section className="rounded-input border border-stroke bg-white p-6 shadow-card">
        <div className="mb-4 flex flex-wrap items-center justify-end gap-3">
        <label className="sr-only" htmlFor="students-stage">
            {t('stage')}
        </label>
        <select
            id="students-stage"
            value={stage}
            onChange={(event) => setStage(event.target.value as StudentStage | '')}
            className="h-10 rounded-input border border-stroke bg-input-field-fill px-3 text-sm text-text-color focus:border-brand-500 focus:outline-none"
        >
            <option value="">{t('stage')}</option>
            {STAGES.map((item) => (
              <option key={item} value={item}>
                {t(`stages.${item}`)}
              </option>
            ))}
        </select>

        <label className="sr-only" htmlFor="students-page-size">
            {t('rowsPerPage')}
        </label>
        <select
            id="students-page-size"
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

        {importError && (
        <p role="alert" className="mb-3 text-start text-sm text-error-500">
            {importError}
        </p>
        )}

        <div className="overflow-x-auto">
        {students.isLoading ? (
            <p className="py-10 text-center text-sm text-gray">{t('loading')}</p>
        ) : rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray">{t('empty')}</p>
        ) : (
            <div className="w-full overflow-x-auto">
              <StudentsTable rows={rows} onEdit={handleEdit} onView={handleView} />
            </div>
        )}
        </div>

        <nav
        aria-label={t('page')}
        className="mt-6 flex items-center justify-center gap-2"
        >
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

      {addOpen ? <AddStudentDialog onClose={() => setAddOpen(false)} /> : null}
    </div>
  );
}
