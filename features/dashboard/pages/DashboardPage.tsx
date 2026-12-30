'use client';

import { CalendarClock, GraduationCap, Wallet } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { AddStudentDialog } from '@/features/students/components/AddStudentDialog';

import { AppPasswordModal } from '../components/AppPasswordModal';
import { KpiCard } from '../components/KpiCard';
import { PerformanceCard } from '../components/PerformanceCard';
import { QuickActions } from '../components/QuickActions';
import { SendNotificationModal } from '../components/SendNotificationModal';
import { WeeklyActivityChart } from '../components/WeeklyActivityChart';
import { useDashboardStats } from '../hooks/useDashboard';
import type { DashboardStats } from '../types';

export function DashboardPage() {
  const t = useTranslations('Dashboard');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const stats = useDashboardStats();
  const [modal, setModal] = useState<'appPassword' | 'sendNotification' | 'addStudent' | null>(null);
  const [importedStats, setImportedStats] = useState<DashboardStats | null>(null);
  const data = importedStats ?? stats.data;

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  const number = new Intl.NumberFormat('en-US');

  return (
    <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <header className="mb-6 text-start">
        <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
        <p className="mt-1 text-base text-gray">{t('subtitle')}</p>
      </header>

      <QuickActions
        stats={data}
        onImported={setImportedStats}
        onAction={(key) => {
          if (key === 'appPassword') setModal('appPassword');
          if (key === 'sendNotification') setModal('sendNotification');
          if (key === 'addStudent') setModal('addStudent');
        }}
      />

      {!data && stats.isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-[8.3rem] animate-pulse rounded-md bg-input-field-fill" />
          ))}
        </div>
      )}

      {!data && stats.isError && (
        <p role="alert" className="rounded-md bg-error-500/10 p-4 text-start text-sm text-error-500">
          {t('loadError')}
        </p>
      )}

      {data && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <KpiCard
              label={t('kpi.earnings')}
              value={number.format(data.earnings.amount)}
              changePercent={data.earnings.changePercent}
              changeLabel={t('kpi.sinceLastMonth')}
              icon={<Wallet className="icon-xl" />}
            />
            <KpiCard
              label={t('kpi.students')}
              value={number.format(data.totalStudents)}
              icon={<GraduationCap className="icon-xl" />}
            />
            <KpiCard
              label={t('kpi.meetings')}
              value={number.format(data.meetingRequests)}
              icon={<CalendarClock className="icon-xl" />}
            />
          </section>

          <section className="mt-6">
            <WeeklyActivityChart data={data.weeklyActivity} />
          </section>

          <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <PerformanceCard
              title={t('performance.staff.title')}
              description={t('performance.staff.description')}
              count={data.staffPerformance.count}
              percent={data.staffPerformance.percent}
              href="/employees"
            />
            <PerformanceCard
              title={t('performance.teachers.title')}
              description={t('performance.teachers.description')}
              count={data.teacherEngagement.count}
              percent={data.teacherEngagement.percent}
              href="/teachers"
            />
          </section>
        </>
      )}

      {modal === 'appPassword' && <AppPasswordModal onClose={() => setModal(null)} />}
      {modal === 'sendNotification' && <SendNotificationModal onClose={() => setModal(null)} />}
      {modal === 'addStudent' && <AddStudentDialog onClose={() => setModal(null)} />}
    </div>
  );
}
