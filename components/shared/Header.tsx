'use client';

import { Bell, Search, SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

/**
 * Top bar measured from the artboards (وحدة التحكم 3-21487 and قائمة الطلاب
 * 3-20488): the profile block with the bell sits at the inline start, next to
 * the sidebar in Arabic, and the global search field at the inline end. The
 * search field carries the filter icon at its inline start and the magnifier
 * at its inline end. Both bars mirror with the document direction.
 */
export function Header() {
  const t = useTranslations('Dashboard.header');
  const user = useAuthStore((state) => state.user);

  return (
    <header className="flex items-center justify-between gap-6 px-8 py-5">
      <div className="flex items-center gap-3 rounded-lg-2 bg-input-field-fill px-3 py-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-200 font-plex-sans text-sm font-semibold text-brand-700">
          {user?.name?.slice(0, 1) ?? 'A'}
        </span>
        <span className="text-start">
          <span className="block font-plex-sans text-sm font-semibold text-text-color">
            {user?.name ?? t('guest')}
          </span>
          <span className="block text-xs font-light text-gray">
            {user?.role === 'supervisor' ? t('supervisor') : t('admin')}
          </span>
        </span>

        <Link
          href="/notifications"
          aria-label={t('notifications')}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-text-color transition-colors hover:bg-alpha-brand-16"
        >
          <Bell size={20} aria-hidden="true" />
        </Link>
      </div>

      <div className="relative w-full max-w-[420px]">
        <SlidersHorizontal
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-gray"
        />
        <Search
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-gray"
        />
        <input
          type="search"
          placeholder={t('searchPlaceholder')}
          aria-label={t('searchPlaceholder')}
          className="h-12 w-full rounded-lg-2 border border-stroke bg-input-field-fill ps-11 pe-11 text-start text-sm text-text-color placeholder:text-auth-placeholder focus:border-brand-500 focus:outline-none"
        />
      </div>
    </header>
  );
}
