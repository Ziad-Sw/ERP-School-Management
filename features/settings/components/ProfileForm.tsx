'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

import type { UpdateProfileInput } from '../types';

type FieldKey = keyof UpdateProfileInput;

/** The frame shows the birth date as 20/8/1987, so the stored ISO date is shown that way. */
function formatDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  return `${Number(match[3])}/${Number(match[2])}/${match[1]}`;
}

/**
 * The profile form: اسمك and (ID) first, then اسم المستخدم and البريد الالكترونى, and so on.
 * The password row is a masked display with an eye toggle; no password value lives in the client.
 */
export function ProfileForm({
  value,
  errors,
  status,
  onChange,
  onBlur,
  onSubmit,
  onCancel,
  saving,
}: {
  value: UpdateProfileInput;
  errors: Record<string, string>;
  status: { type: 'success' | 'error'; message: string } | null;
  onChange: (field: FieldKey, next: string) => void;
  onBlur: (field: FieldKey) => void;
  onSubmit: () => void;
  onCancel: () => void;
  saving?: boolean;
}) {
  const t = useTranslations('Settings.fields');

  const rows: Array<{ left: ReactNode; right: ReactNode }> = [
    {
      left: field('fullName', t('fullName')),
      right: field('username', t('username')),
    },
    {
      left: field('nationalId', t('nationalId')),
      right: field('email', t('email'), 'email'),
    },
    {
      left: passwordField(),
      right: field('birthDate', t('birthDate')),
    },
    {
      left: field('address', t('address')),
      right: field('phone', t('phone'), 'tel'),
    },
    {
      left: field('country', t('country')),
      right: null,
    },
  ];

  function field(key: FieldKey, label: string, type: 'text' | 'email' | 'tel' = 'text') {
    return (
      <label className="block">
        <span className="mb-1 block text-sm text-text-color">{label}</span>
        <Input
          type={type}
          value={key === 'birthDate' ? formatDate(value[key]) : value[key]}
          onChange={(next) => onChange(key, next)}
          error={errors[key] ?? null}
          onBlur={() => onBlur(key)}
        />
      </label>
    );
  }

  function passwordField() {
    return (
      <label className="block">
        <span className="mb-1 block text-sm text-text-color">{t('password')}</span>
        <Input
          type="password"
          value=""
          placeholder="********"
          onChange={() => {}}
          showPasswordToggle
          showPasswordLabel={t('fields.showPassword')}
          hidePasswordLabel={t('fields.hidePassword')}
        />
      </label>
    );
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
        {rows.map((row, index) => (
          <div key={index} className="contents">
            {row.left}
            {row.right ?? <span aria-hidden="true" />}
          </div>
        ))}
      </div>

      {status ? (
        <p
          role={status.type === 'error' ? 'alert' : 'status'}
          className={`text-sm ${status.type === 'error' ? 'text-error-500' : 'text-brand-600'}`}
        >
          {status.message}
        </p>
      ) : null}

      <div className="flex items-center justify-end gap-3">
        <Button type="submit" variant="primary" size="small" disabled={saving}>
          {saving ? t('saving') : t('save')}
        </Button>
        <Button type="button" variant="outline" size="small" onClick={onCancel}>
          {t('cancel')}
        </Button>
      </div>
    </form>
  );
}
