'use client';

import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

const TABS = ['profile', 'performance', 'security'] as const;

/** The tab strip: الملف الشخصى is the section's page, the other two are not built yet. */
export function ProfileTabs({ active = 'profile' }: { active?: (typeof TABS)[number] }) {
  const t = useTranslations('Settings.tabs');

  return (
    <div
      role="tablist"
      className="flex items-center justify-start gap-8 border-b border-form-box-border px-6"
    >
      {TABS.map((tab) => {
        const isActive = tab === active;
        const isBuilt = tab === 'profile';

        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-disabled={!isBuilt}
            disabled={!isBuilt}
            className={cn(
              'border-b-2 pb-3 text-sm transition-colors',
              isActive
                ? 'border-brand-500 font-bold text-text-color'
                : 'border-transparent text-gray',
              !isBuilt && 'cursor-not-allowed opacity-60'
            )}
          >
            {t(tab)}
          </button>
        );
      })}
    </div>
  );
}
