'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { ProfileCard } from '../components/ProfileCard';
import { ProfileForm } from '../components/ProfileForm';
import { ProfileTabs } from '../components/ProfileTabs';
import { useProfile, useUpdateProfile } from '../hooks/useProfile';
import type { UpdateProfileInput } from '../types';

/**
 * Frame الاعدادات (3-16124): the profile tab, its field grid, the profile card beside it.
 */
export function SettingsPage() {
  const t = useTranslations('Settings');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const profile = useProfile();
  const updateProfile = useUpdateProfile();
  const [draft, setDraft] = useState<UpdateProfileInput | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  useEffect(() => {
    if (profile.data && !draft) {
      const { fullName, username, nationalId, email, birthDate, phone, address, country } =
        profile.data;
      setDraft({ fullName, username, nationalId, email, birthDate, phone, address, country });
    }
  }, [profile.data, draft]);

  if (profile.isLoading || !profile.data || !draft) {
    return (
      <div className="flex-1 px-8 pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('loading')}</p>
      </div>
    );
  }

  const current = draft;
  const saved = profile.data;

  function handleSubmit() {
    const next: Record<string, string> = {};
    if (!current.fullName.trim()) next.fullName = t('errors.required');
    if (!current.username.trim()) next.username = t('errors.required');
    if (!current.nationalId.trim()) next.nationalId = t('errors.required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(current.email)) next.email = t('errors.email');
    if (!/^[0-9+\s-]{6,}$/.test(current.phone)) next.phone = t('errors.phone');
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    updateProfile.mutate(current, {
      onError: () => setErrors({ fullName: t('errors.saveFailed') }),
    });
  }

  return (
    <div className="flex-1 px-8 pb-12">
      <section className="rounded-lg-2 border border-form-box-border bg-white pb-6">
        <ProfileTabs active="profile" />

        <div className="flex flex-col gap-8 px-6 pt-6 lg:flex-row lg:items-start">
          <ProfileCard profile={saved} />

          <div className="min-w-0 flex-1">
            <ProfileForm
              value={current}
              errors={errors}
              onChange={(field, nextValue) => setDraft({ ...draft, [field]: nextValue })}
              onSubmit={handleSubmit}
              onCancel={() => {
                const { fullName, username, nationalId, email, birthDate, phone, address, country } =
                  saved;
                setDraft({ fullName, username, nationalId, email, birthDate, phone, address, country });
                setErrors({});
              }}
              saving={updateProfile.isPending}
            />
          </div>

        </div>
      </section>
    </div>
  );
}
