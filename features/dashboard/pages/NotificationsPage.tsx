'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { MeetingRequestCard } from '../components/MeetingRequestCard';
import { useMeetingRequests } from '../hooks/useDashboard';
import type { MeetingRequestStatus } from '../types';

type Filter = 'all' | MeetingRequestStatus;

export function NotificationsPage() {
  const t = useTranslations('Dashboard.notificationsPage');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const requests = useMeetingRequests();
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: t('filters.all') },
    { key: 'pending', label: t('filters.new') },
    { key: 'accepted', label: t('filters.accepted') },
    { key: 'rejected', label: t('filters.rejected') },
  ];

  const visible =
    requests.data?.filter((request) => filter === 'all' || request.status === filter) ?? [];

  return (
    <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <header className="mb-6 text-start">
        <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
      </header>

      <div className="mb-6 flex justify-center gap-2 rounded-lg-2 bg-input-field-fill p-2">
        {filters.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`flex-1 rounded-lg-2 px-6 py-2 text-sm transition-colors ${
              filter === item.key
                ? 'bg-brand-500 font-bold text-text-color-a-button'
                : 'text-text-color hover:bg-alpha-brand-16'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {requests.isLoading && <div className="h-[14.6rem] animate-pulse rounded-md bg-input-field-fill" />}
      {!requests.isLoading && visible.length === 0 && (
        <p className="py-12 text-center text-sm text-gray">{t('empty')}</p>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((request) => (
          <MeetingRequestCard key={request.id} request={request} />
        ))}
      </div>
    </div>
  );
}
