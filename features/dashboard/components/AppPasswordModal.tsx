'use client';

import { RefreshCw, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';

const APP_TYPES = ['mobile', 'webParent', 'webMother', 'teachers', 'employees'] as const;

function generatePassword() {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let index = 0; index < 6; index += 1) {
    result += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return result;
}

export function AppPasswordModal({ onClose }: { onClose: () => void }) {
  const t = useTranslations('Dashboard.appPassword');
  const [selected, setSelected] = useState<string[]>([]);
  const [classNumbers, setClassNumbers] = useState('');
  const [password, setPassword] = useState(generatePassword);

  function toggle(type: string) {
    setSelected((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type]
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text-color/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-password-title"
        className="relative w-full max-w-[700px] rounded-md bg-white p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('close')}
          className="absolute start-4 top-4 text-gray transition-opacity hover:opacity-70"
        >
          <X size={20} />
        </button>

        <h2 id="app-password-title" className="text-center text-xl font-bold text-text-color">
          {t('title')}
        </h2>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
          {APP_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2 text-sm text-text-color">
              <input
                type="checkbox"
                checked={selected.includes(type)}
                onChange={() => toggle(type)}
                className="h-4 w-4 rounded-sm border border-stroke accent-brand-500"
              />
              {t(`types.${type}`)}
            </label>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          <input
            value={classNumbers}
            onChange={(event) => setClassNumbers(event.target.value)}
            placeholder={t('classNumbersPlaceholder')}
            aria-label={t('classNumbersPlaceholder')}
            className="h-12 w-full rounded-sm border border-stroke bg-input-field-fill px-4 text-start text-sm text-text-color placeholder:text-auth-placeholder focus:border-brand-500 focus:outline-none"
          />

          <div className="flex items-center gap-3">
            <label htmlFor="app-password-value" className="shrink-0 text-sm font-medium text-text-color">
              {t('passwordLabel')}
            </label>
            <div className="relative flex-1">
              <input
                id="app-password-value"
                value={password}
                readOnly
                dir="ltr"
                className="h-12 w-full rounded-sm border border-stroke bg-input-field-fill px-4 pe-11 text-start font-plex-sans text-sm text-text-color focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setPassword(generatePassword())}
                aria-label={t('regenerate')}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-brand-500 transition-opacity hover:opacity-70"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-start gap-3">
          <Button type="button" variant="primary" size="medium" className="px-8" onClick={onClose}>
            {t('save')}
          </Button>
          <Button type="button" variant="outline" size="medium" className="px-8" onClick={onClose}>
            {t('cancel')}
          </Button>
        </div>
      </div>
    </div>
  );
}
