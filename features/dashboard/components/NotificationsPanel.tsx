'use client';

import { useTranslations } from 'next-intl';

import { useMarkNotificationRead, useNotifications } from '../hooks/useDashboard';

export function NotificationsPanel({ onClose }: { onClose: () => void }) {
  const t = useTranslations('Dashboard.notifications');
  const notifications = useNotifications();
  const markRead = useMarkNotificationRead();

  return (
    <div className="absolute end-0 top-14 z-40 w-[360px] rounded-md border border-stroke bg-white p-4 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-start text-base font-bold text-text-color">{t('title')}</h2>
        <button type="button" onClick={onClose} className="text-xs text-brand-600 hover:underline">
          {t('close')}
        </button>
      </div>

      {notifications.isLoading && <p className="py-6 text-center text-sm text-gray">{t('loading')}</p>}
      {notifications.data?.length === 0 && (
        <p className="py-6 text-center text-sm text-gray">{t('empty')}</p>
      )}

      <ul className="max-h-[320px] space-y-2 overflow-y-auto">
        {notifications.data?.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => !item.isRead && markRead.mutate(item.id)}
              className={`w-full rounded-sm p-3 text-start transition-colors ${
                item.isRead ? 'bg-white' : 'bg-alpha-brand-16'
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-text-color">{item.title}</span>
                {!item.isRead && (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" aria-hidden="true" />
                )}
              </span>
              <span className="mt-1 block text-xs text-gray">{item.body}</span>
              <span className="mt-1 block font-plex-sans text-[11px] text-gray">{item.createdAt}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
