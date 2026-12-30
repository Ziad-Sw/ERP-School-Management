'use client';

import { Bell, Menu, Search, SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

/**
 * Top bar measured from the artboards (قائمة الطلاب 3-20488 and وحدة التحكم
 * 3-21487), read as pixel x positions on the 1512px frame: the search pill
 * spans the inline start (x 696-866, next to the sidebar) and the profile pill
 * the inline end (x 297-481). Inside the search pill the magnifier sits at its
 * inline start and the filter icon at its inline end; inside the profile pill
 * the bell is at the inline start and the avatar at the inline end.
 */
export function Header({ onOpenMenu }: { onOpenMenu?: () => void } = {}) {
  const t = useTranslations('Dashboard.header');
  const user = useAuthStore((state) => state.user);

  return (
    <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label={t('openMenu')}
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg-2 bg-input-field-fill text-text-color md:hidden"
      >
        <Menu size={20} aria-hidden="true" />
      </button>

      <div className="relative w-full max-w-[21rem]">
        <Search
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-gray"
        />
        <SlidersHorizontal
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

      <div className="flex shrink-0 items-center gap-3 rounded-lg-2 bg-input-field-fill px-2 py-2 sm:px-3">
        <Link
          href="/notifications"
          aria-label={t('notifications')}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-text-color transition-colors hover:bg-alpha-brand-16"
        >
          <Bell size={20} aria-hidden="true" />
        </Link>

        <span className="text-start">
          <span className="block font-plex-sans text-sm font-semibold text-text-color">
            {user?.name ?? t('guest')}
          </span>
          <span className="block text-xs font-light text-gray">
            {user?.role === 'supervisor' ? t('supervisor') : t('admin')}
          </span>
        </span>

        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-200 font-plex-sans text-sm font-semibold text-brand-700">
          {user?.name?.slice(0, 1) ?? 'A'}
        </span>
      </div>
    </header>
  );
}
