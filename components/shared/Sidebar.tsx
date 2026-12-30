'use client';

import {
  CalendarDays,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Link, usePathname, useRouter } from '@/lib/i18n/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';

const MAIN_ITEMS = [
  { href: '/dashboard', key: 'dashboard', icon: LayoutDashboard },
  { href: '/students', key: 'students', icon: GraduationCap },
  { href: '/teachers', key: 'teachers', icon: Users },
  { href: '/employees', key: 'employees', icon: ShieldCheck },
  { href: '/schedule', key: 'schedule', icon: CalendarDays },
  { href: '/exams', key: 'exams', icon: ClipboardList },
] as const;

const OTHER_ITEMS = [{ href: '/settings', key: 'settings', icon: Settings }] as const;

export function Sidebar({
  mobileOpen = false,
  onClose,
}: {
  mobileOpen?: boolean;
  onClose?: () => void;
} = {}) {
  const t = useTranslations('Dashboard.nav');
  const pathname = usePathname();
  const router = useRouter();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const [signOutOpen, setSignOutOpen] = useState(false);

  function renderItem(item: (typeof MAIN_ITEMS)[number] | (typeof OTHER_ITEMS)[number]) {
    const isActive = pathname === item.href;
    const Icon = item.icon;

    return (
      <li key={item.href}>
        <Link
          href={item.href}
          className={cn(
            'flex items-center gap-3 rounded-sm px-4 py-3 text-base transition-colors',
            // The active item is a solid brand tint; hover is the lighter one, so the
            // two never read as the same state.
            isActive
              ? 'bg-alpha-brand-32 font-bold text-brand-500 shadow-sm'
              : 'text-text-color hover:bg-alpha-brand-16'
          )}
          title={t(item.key)}
          onClick={onClose}
        >
          <Icon size={20} aria-hidden="true" className="shrink-0" />
          <span className="whitespace-nowrap md:hidden lg:inline">{t(item.key)}</span>
        </Link>
      </li>
    );
  }

  const rail = (
    <>
      <div>
        <p className="hidden px-4 pb-2 text-xs font-medium text-gray lg:block">
          {t('mainSection')}
        </p>
        <ul className="space-y-1">{MAIN_ITEMS.map(renderItem)}</ul>
        <p className="hidden px-4 pb-2 pt-6 text-xs font-medium text-gray lg:block">
          {t('otherSection')}
        </p>
        <ul className="space-y-1">{OTHER_ITEMS.map(renderItem)}</ul>
      </div>

      <button
        type="button"
        onClick={() => setSignOutOpen(true)}
        title={t('logout')}
        className="flex items-center gap-3 rounded-sm px-4 py-3 text-base text-error-500 transition-colors hover:bg-alpha-brand-16"
      >
        <LogOut size={20} aria-hidden="true" className="shrink-0" />
        <span className="truncate md:hidden lg:inline">{t('logout')}</span>
      </button>
    </>
  );

  return (
    <>
      {/* Icon rail from md, the full labelled rail from lg. */}
      <aside className="sticky top-0 hidden h-screen w-[4.5rem] shrink-0 flex-col justify-between border-s border-stroke bg-slide-bar px-2 py-6 md:flex lg:w-[198px] lg:px-3">
        {rail}
      </aside>

      {/* Below md the same rail is a drawer the header button opens. */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label={t('closeMenu')}
            onClick={onClose}
            className="absolute inset-0 cursor-pointer bg-black/40"
          />
          <aside className="absolute inset-y-0 start-0 flex w-[220px] max-w-[85vw] flex-col justify-between overflow-y-auto border-e border-stroke bg-slide-bar px-3 py-6">
            {rail}
          </aside>
        </div>
      ) : null}

      {signOutOpen ? (
        <ConfirmDialog
          title={t('logoutTitle')}
          description={t('logoutBody')}
          confirmLabel={t('logoutConfirm')}
          cancelLabel={t('logoutCancel')}
          tone="danger"
          onConfirm={() => {
            setSignOutOpen(false);
            onClose?.();
            clearAuth();
            router.push('/login');
          }}
          onCancel={() => setSignOutOpen(false)}
        />
      ) : null}
    </>
  );
}
