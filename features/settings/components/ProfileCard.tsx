'use client';

import { Camera, Check, Globe } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

import type { AdminProfile } from '../types';

/** The card beside the form: the avatar, the name and role, and the languages. */
export function ProfileCard({ profile }: { profile: AdminProfile }) {
  const t = useTranslations('Settings.card');

  return (
    <aside className="flex w-full shrink-0 flex-col items-center gap-4 lg:w-[11rem]">
      <div className="relative">
        {/* The repo carries no photography, so the avatar is the initial in the same
            brand circle the top bar uses, with the frame's camera badge on top of it. */}
        <span
          aria-hidden="true"
          className="flex h-28 w-28 items-center justify-center rounded-full bg-brand-200 text-3xl font-semibold text-brand-700"
        >
          {profile.fullName.slice(0, 1)}
        </span>
        <span className="absolute bottom-1 end-0 flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-text-color-a-button">
          <Camera size={16} aria-hidden="true" />
        </span>
      </div>

      <div className="text-center">
        <p className="text-xl font-bold text-text-color">{profile.fullName}</p>
        <p className="mt-1 text-sm text-gray">{profile.role}</p>
      </div>

      <section className="w-full rounded-lg-2 border border-form-box-border bg-white p-3">
        <header className="mb-2 flex items-center justify-between">
          <Globe size={16} aria-hidden="true" className="text-brand-500" />
          <h2 className="text-sm font-bold text-text-color">{t('languages')}</h2>
        </header>

        <ul className="space-y-2">
          {profile.languages.map((language) => (
            <li
              key={language.code}
              className={cn(
                'flex items-center justify-between rounded-md px-2 py-1.5 text-xs',
                language.active ? 'bg-alpha-brand-16 text-text-color' : 'bg-card-background text-gray'
              )}
            >
              {language.active ? (
                <Check size={14} aria-hidden="true" className="text-brand-500" />
              ) : (
                <span className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{language.label}</span>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
