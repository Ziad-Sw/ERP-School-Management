'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';

import { useSendNotification } from '../hooks/useDashboard';

export function SendNotificationModal({ onClose }: { onClose: () => void }) {
  const t = useTranslations('Dashboard.sendNotification');
  const send = useSendNotification();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!title.trim() || !body.trim()) {
      setError(t('required'));
      return;
    }

    send.mutate({ title, body }, { onSuccess: onClose, onError: () => setError(t('failed')) });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text-color/40 p-4">
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="send-notification-title"
        className="relative w-full max-w-[28rem] rounded-md bg-white p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('close')}
          className="absolute start-4 top-4 text-gray transition-opacity hover:opacity-70"
        >
          <X size={20} />
        </button>

        <h2 id="send-notification-title" className="text-center text-xl font-bold text-text-color">
          {t('title')}
        </h2>
        <p className="mt-2 text-center text-sm text-gray">{t('subtitle')}</p>

        <div className="mt-6 space-y-4">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={t('titlePlaceholder')}
            aria-label={t('titlePlaceholder')}
            className="h-12 w-full rounded-sm border border-stroke bg-input-field-fill px-4 text-start text-sm text-text-color placeholder:text-auth-placeholder focus:border-brand-500 focus:outline-none"
          />
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder={t('bodyPlaceholder')}
            aria-label={t('bodyPlaceholder')}
            rows={5}
            className="w-full rounded-sm border border-stroke bg-input-field-fill p-4 text-start text-sm text-text-color placeholder:text-auth-placeholder focus:border-brand-500 focus:outline-none"
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 text-start text-xs text-error-500">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-start gap-3">
          <Button type="submit" variant="primary" size="medium" className="px-8" loading={send.isPending}>
            {send.isPending ? t('sending') : t('submit')}
          </Button>
          <Button type="button" variant="outline" size="medium" className="px-8" onClick={onClose}>
            {t('cancel')}
          </Button>
        </div>
      </form>
    </div>
  );
}
