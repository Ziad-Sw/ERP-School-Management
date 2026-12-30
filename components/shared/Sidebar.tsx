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

export function Sidebar() {
  const t = useTranslations('Dashboard.nav');
  const pathname = usePathname();
  const router = useRouter();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  function renderItem(item: (typeof MAIN_ITEMS)[number] | (typeof OTHER_ITEMS)[number]) {
    const isActive = pathname === item.href;
    const Icon = item.icon;

    return (
      <li key={item.href}>
        <Link
          href={item.href}
          className={cn(
            'flex items-center gap-3 rounded-sm px-4 py-3 text-base transition-colors',
            isActive
              ? 'bg-alpha-brand-32 font-bold text-brand-500 shadow-sm'
              : 'text-text-color hover:bg-alpha-brand-16'
          )}
        >
          <Icon size={20} aria-hidden="true" />
          {t(item.key)}
        </Link>
      </li>
    );
  }

  return (
    <aside className="sticky top-0 flex h-screen w-[12.4rem] shrink-0 flex-col justify-between border-s border-stroke bg-slide-bar px-4 py-6">
      <div>
        <p className="px-4 pb-2 text-xs font-medium text-gray">{t('mainSection')}</p>
        <ul className="space-y-1">{MAIN_ITEMS.map(renderItem)}</ul>
        <p className="px-4 pb-2 pt-6 text-xs font-medium text-gray">{t('otherSection')}</p>
        <ul className="space-y-1">{OTHER_ITEMS.map(renderItem)}</ul>
      </div>

      <button
        type="button"
        onClick={() => {
          clearAuth();
          router.push('/login');
        }}
        className="flex items-center gap-3 rounded-sm px-4 py-3 text-base text-error-500 transition-colors hover:bg-alpha-brand-16"
      >
        <LogOut size={20} aria-hidden="true" />
        {t('logout')}
      </button>
    </aside>
  );
}
