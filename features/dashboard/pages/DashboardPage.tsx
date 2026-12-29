'use client';

import { CalendarClock, GraduationCap, Wallet } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { AppPasswordModal } from '../components/AppPasswordModal';
import { KpiCard } from '../components/KpiCard';
import { PerformanceCard } from '../components/PerformanceCard';
import { QuickActions } from '../components/QuickActions';
import { SendNotificationModal } from '../components/SendNotificationModal';
import { WeeklyActivityChart } from '../components/WeeklyActivityChart';
import { useDashboardStats } from '../hooks/useDashboard';

export function DashboardPage() {
  const t = useTranslations('Dashboard');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const stats = useDashboardStats();
  const [modal, setModal] = useState<'appPassword' | 'sendNotification' | null>(null);

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  const number = new Intl.NumberFormat('en-US');

  return (
    <div className="flex-1 px-8 pb-12">
      <header className="mb-6 text-start">
        <h1 className="text-[32px] font-bold text-text-color">{t('title')}</h1>
        <p className="mt-1 text-base text-gray">{t('subtitle')}</p>
      </header>

      <QuickActions
        onAction={(key) => {
          if (key === 'appPassword') setModal('appPassword');
          if (key === 'sendNotification') setModal('sendNotification');
          if (key === 'addStudent' || key === 'add') router.push('/students/new');
          if (key === 'importData') router.push('/students/import');
        }}
      />

      {stats.isLoading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-[166px] animate-pulse rounded-md bg-input-field-fill" />
          ))}
        </div>
      )}

      {stats.isError && (
        <p role="alert" className="rounded-md bg-error-500/10 p-4 text-start text-sm text-error-500">
          {t('loadError')}
        </p>
      )}

      {stats.data && (
        <>
          <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <KpiCard
              label={t('kpi.meetings')}
              value={number.format(stats.data.meetingRequests)}
              icon={<CalendarClock size={22} />}
            />
            <KpiCard
              label={t('kpi.students')}
              value={number.format(stats.data.totalStudents)}
              icon={<GraduationCap size={22} />}
            />
            <KpiCard
              label={t('kpi.earnings')}
              value={number.format(stats.data.earnings.amount)}
              changePercent={stats.data.earnings.changePercent}
              changeLabel={t('kpi.sinceLastMonth')}
              icon={<Wallet size={22} />}
            />
          </section>

          <section className="mt-6">
            <WeeklyActivityChart data={stats.data.weeklyActivity} />
          </section>

          <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <PerformanceCard
              title={t('performance.staff.title')}
              description={t('performance.staff.description')}
              count={stats.data.staffPerformance.count}
              percent={stats.data.staffPerformance.percent}
            />
            <PerformanceCard
              title={t('performance.teachers.title')}
              description={t('performance.teachers.description')}
              count={stats.data.teacherEngagement.count}
              percent={stats.data.teacherEngagement.percent}
            />
          </section>
        </>
      )}

      {modal === 'appPassword' && <AppPasswordModal onClose={() => setModal(null)} />}
      {modal === 'sendNotification' && <SendNotificationModal onClose={() => setModal(null)} />}
    </div>
  );
}
