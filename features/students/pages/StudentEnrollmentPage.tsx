'use client';

import {
  CalendarDays,
  CircleStop,
  ClipboardList,
  FileUp,
  Hash,
  Info,
  Layers,
  Pencil,
  Percent,
  Plus,
  Printer,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';

import { EnrollmentCard, EnrollmentStat, EnrollmentStatusPill } from '../components/EnrollmentCard';
import { EnrollmentHistoryTable } from '../components/EnrollmentHistoryTable';
import { ProfileField } from '../components/ProfileCard';
import { StopEnrollmentDialog } from '../components/StopEnrollmentDialog';
import { useEnrollment } from '../hooks/useEnrollment';
import { useStopEnrollment } from '../hooks/useStopEnrollment';
import type { PaymentStatus } from '../types';

const AMOUNT_FORMAT = new Intl.NumberFormat('en-US');

const PAYMENT_STATUS_CLASS: Record<PaymentStatus, string> = {
  paid: 'bg-finance-500/16 text-finance-500',
  partial: 'bg-finance-500/16 text-finance-500',
  unpaid: 'bg-error-500/16 text-error-500',
};

/**
 * Frame قيد الطالب (node 3-20968): the student's enrollment record - the four
 * available actions, سجل القيد, ملخص القيد, الاستثناءات والقرارات الإدارية,
 * المسار الدراسي الزمني and ملخص المصروفات الدراسية.
 */
export function StudentEnrollmentPage({ studentId }: { studentId: string }) {
  const t = useTranslations('Students.enrollment');
  const tList = useTranslations('Students.list');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const enrollment = useEnrollment(studentId);
  const stop = useStopEnrollment(studentId);

  const fileInput = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [paymentNote, setPaymentNote] = useState(false);
  const [stopOpen, setStopOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  async function handleImport(file: File) {
    setImportError(null);
    const body = new FormData();
    body.append('file', file);

    const response = await fetch('/api/students/import', { method: 'POST', body });
    if (!response.ok) {
      setImportError(tList('importError'));
      return;
    }
    await enrollment.refetch();
  }

  const record = enrollment.data;

  if (enrollment.isLoading) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('loading')}</p>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('notFound')}</p>
      </div>
    );
  }

  const isSuspended = record.status === 'suspended';
  // One grade for the page: the subtitle and the current سجل القيد row read the same value.
  const currentGrade = record.history[0]?.grade ?? record.grade;
  const historyRows = record.history.map((row, index) =>
    index === 0 ? { ...row, grade: currentGrade } : row
  );
  const amount = (value: number) => `${AMOUNT_FORMAT.format(value)} ${t('fees.currency')}`;

  return (
    <div className="flex-1 space-y-6 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-alpha-brand-16 text-brand-500">
            <ClipboardList size={22} aria-hidden="true" />
          </span>
          <div className="text-start">
            <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
            <p className="mt-1 text-sm text-gray">
              {t('subtitle', { name: record.studentName, grade: currentGrade })}
            </p>
          </div>
        </div>

        <span className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="small"
            iconLeft={<FileUp size={18} />}
            onClick={() => fileInput.current?.click()}
          >
            {t('actions.import')}
          </Button>
          <Button
            variant="outline"
            size="small"
            iconLeft={<Plus size={18} />}
            onClick={() => router.push('/students/new')}
          >
            {t('actions.add')}
          </Button>
        </span>
      </header>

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

      {importError ? <p className="text-sm text-error-500">{importError}</p> : null}

      <EnrollmentCard title={t('available')} icon={<Info size={16} aria-hidden="true" />}>
        <div className="grid gap-4 md:grid-cols-2">
          <Button
            variant="primary"
            size="medium"
            fullWidth
            iconLeft={<Pencil size={18} />}
            onClick={() => router.push(`/students/${studentId}/enrollment/edit`)}
          >
            {t('buttons.edit')}
          </Button>
          <Button
            variant="success"
            size="medium"
            fullWidth
            iconLeft={<Wallet size={18} />}
            onClick={() => setPaymentNote(true)}
          >
            {t('buttons.payment')}
          </Button>
          <Button
            variant="danger"
            size="medium"
            fullWidth
            iconLeft={<CircleStop size={18} />}
            onClick={() => setStopOpen(true)}
            disabled={isSuspended}
          >
            {t('buttons.stop')}
          </Button>
          <Button
            variant="info"
            size="medium"
            fullWidth
            iconLeft={<Printer size={18} />}
            onClick={() => window.print()}
          >
            {t('buttons.print')}
          </Button>
        </div>
        {paymentNote ? <p className="mt-4 text-sm text-gray">{t('paymentPending')}</p> : null}
      </EnrollmentCard>

      <EnrollmentCard title={t('history.title')} icon={<ClipboardList size={16} aria-hidden="true" />}>
        <EnrollmentHistoryTable rows={historyRows} />
      </EnrollmentCard>

      <EnrollmentCard title={t('summary.title')} icon={<Hash size={16} aria-hidden="true" />}>
        <div className="grid gap-4 md:grid-cols-2">
          <ProfileField icon={<Hash size={18} />} label={t('summary.number')} value={record.summary.enrollmentNumber} />
          <ProfileField
            icon={<ShieldCheck size={18} />}
            label={t('summary.status')}
            valueNode={
              <EnrollmentStatusPill status={record.summary.status} label={tList(`status.${record.summary.status}`)} />
            }
          />
          <ProfileField icon={<Layers size={18} />} label={t('summary.type')} value={record.summary.type} />
          <ProfileField icon={<CalendarDays size={18} />} label={t('summary.date')} value={record.summary.date} />
          <ProfileField icon={<User size={18} />} label={t('summary.officer')} value={record.summary.officer} />
        </div>
      </EnrollmentCard>

      <EnrollmentCard
        title={t('exceptions.title')}
        icon={<ShieldCheck size={16} aria-hidden="true" />}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-4 rounded-md border border-form-box-border p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-text-color">
              <Percent size={16} aria-hidden="true" className="text-brand-500" />
              {t('exceptions.discounts')}
            </p>
            <EnrollmentStat label={t('exceptions.deviceDiscount')} value={record.exceptions.deviceDiscount} />
            <EnrollmentStat
              label={t('exceptions.excellenceDiscount')}
              value={record.exceptions.excellenceDiscount}
            />
          </div>
          <div className="space-y-4 rounded-md border border-form-box-border p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-text-color">
              <ShieldCheck size={16} aria-hidden="true" className="text-brand-500" />
              {t('exceptions.exemptions')}
            </p>
            <EnrollmentStat label={t('exceptions.exemptions')} value={record.exceptions.exemptions} />
          </div>
          <div className="space-y-4 rounded-md border border-form-box-border p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-text-color">
              <Pencil size={16} aria-hidden="true" className="text-brand-500" />
              {t('exceptions.notes')}
            </p>
            <EnrollmentStat label={t('exceptions.notes')} value={record.exceptions.notes} />
          </div>
          <div className="space-y-4 rounded-md border border-form-box-border p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-text-color">
              <CircleStop size={16} aria-hidden="true" className="text-brand-500" />
              {t('exceptions.suspension')}
            </p>
            <EnrollmentStat label={t('exceptions.suspension')} value={record.exceptions.suspension} />
          </div>
        </div>
      </EnrollmentCard>

      <EnrollmentCard title={t('track.title')} icon={<CalendarDays size={16} aria-hidden="true" />}>
        <div className="grid gap-4 md:grid-cols-2">
          <ProfileField icon={<CalendarDays size={18} />} label={t('track.joinYear')} value={record.track.joinYear} />
          <ProfileField icon={<CalendarDays size={18} />} label={t('track.currentYear')} value={record.track.currentYear} />
          <ProfileField icon={<Layers size={18} />} label={t('track.currentGrade')} value={record.track.currentGrade} />
          <ProfileField
            icon={<CalendarDays size={18} />}
            label={t('track.graduationYear')}
            value={record.track.graduationYear}
          />
          <ProfileField
            icon={<CalendarDays size={18} />}
            label={t('track.remainingYears')}
            value={record.track.remainingYears}
          />
        </div>
      </EnrollmentCard>

      <EnrollmentCard title={t('fees.title')} icon={<Wallet size={16} aria-hidden="true" />}>
        <div className="grid gap-4">
          <ProfileField icon={<Wallet size={18} />} label={t('fees.total')} value={amount(record.fees.total)} />
          <ProfileField icon={<Wallet size={18} />} label={t('fees.paid')} value={amount(record.fees.paid)} />
          <ProfileField icon={<Wallet size={18} />} label={t('fees.remaining')} value={amount(record.fees.remaining)} />
          <ProfileField
            icon={<ShieldCheck size={18} />}
            label={t('fees.paymentStatus')}
            valueNode={
              <span
                className={cn(
                  'inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold',
                  PAYMENT_STATUS_CLASS[record.fees.paymentStatus]
                )}
              >
                {t(`fees.statuses.${record.fees.paymentStatus}`)}
              </span>
            }
          />
          <ProfileField
            icon={<CalendarDays size={18} />}
            label={t('fees.lastPayment')}
            value={record.fees.lastPaymentDate}
          />
          <ProfileField icon={<CalendarDays size={18} />} label={t('fees.nextDue')} value={record.fees.nextDueDate} />
        </div>
      </EnrollmentCard>

      {stopOpen ? (
        <StopEnrollmentDialog
          stopping={stop.isPending}
          error={stop.isError ? t('stopDialog.failed') : null}
          onClose={() => setStopOpen(false)}
          onConfirm={() =>
            stop.mutate(undefined, { onSuccess: () => setStopOpen(false) })
          }
        />
      ) : null}
    </div>
  );
}
