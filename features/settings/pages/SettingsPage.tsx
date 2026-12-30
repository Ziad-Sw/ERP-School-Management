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
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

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
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('loading')}</p>
      </div>
    );
  }

  const current = draft;
  const saved = profile.data;

  function validate(values: UpdateProfileInput): Record<string, string> {
    const next: Record<string, string> = {};
    if (!values.fullName.trim()) next.fullName = t('errors.required');
    if (!values.username.trim()) next.username = t('errors.required');
    if (!values.nationalId.trim()) next.nationalId = t('errors.required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = t('errors.email');
    if (!/^[0-9+\s-]{6,}$/.test(values.phone)) next.phone = t('errors.phone');
    if (!values.birthDate.trim()) next.birthDate = t('errors.required');
    if (!values.address.trim()) next.address = t('errors.required');
    if (!values.country.trim()) next.country = t('errors.required');
    return next;
  }

  function handleBlur(field: keyof UpdateProfileInput) {
    const fieldErrors = validate(current);
    setErrors((existing) => ({ ...existing, [field]: fieldErrors[field] }));
  }

  function handleSubmit() {
    const next = validate(current);
    setErrors(next);
    setStatus(null);

    if (Object.keys(next).length > 0) {
      setStatus({ type: 'error', message: t('errors.summary') });
      return;
    }

    updateProfile.mutate(current, {
      onSuccess: () => setStatus({ type: 'success', message: t('messages.saved') }),
      onError: () => setStatus({ type: 'error', message: t('errors.saveFailed') }),
    });
  }

  return (
    <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <section className="rounded-lg-2 border border-form-box-border bg-white pb-6">
        <ProfileTabs active="profile" />

        <div className="flex flex-col gap-6 px-4 pt-6 sm:px-6 lg:flex-row lg:items-start lg:gap-8">
          <ProfileCard profile={saved} />

          <div className="min-w-0 flex-1">
            <ProfileForm
              value={current}
              errors={errors}
              status={status}
              onBlur={handleBlur}
              onChange={(field, nextValue) => {
                setDraft({ ...draft, [field]: nextValue });
                setStatus(null);
                if (errors[field]) setErrors((existing) => ({ ...existing, [field]: '' }));
              }}
              onSubmit={handleSubmit}
              onCancel={() => {
                const { fullName, username, nationalId, email, birthDate, phone, address, country } =
                  saved;
                setDraft({ fullName, username, nationalId, email, birthDate, phone, address, country });
                setErrors({});
                setStatus(null);
              }}
              saving={updateProfile.isPending}
            />
          </div>

        </div>
      </section>
    </div>
  );
}
