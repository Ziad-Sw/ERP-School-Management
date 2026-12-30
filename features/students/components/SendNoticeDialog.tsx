'use client';

import { Send, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { NoticeSentState } from '@/components/shared/NoticeSentState';
import { Button } from '@/components/ui/Button';

import { useSendStudentNotice } from '../hooks/useSendStudentNotice';

export interface SendNoticeDialogProps {
  studentId: string;
  onClose: () => void;
}

/** Frame إرسال إشعار (node 3-20958): a notice to the student and guardian. */
export function SendNoticeDialog({ studentId, onClose }: SendNoticeDialogProps) {
  const t = useTranslations('Students.notice');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const send = useSendStudentNotice(studentId);

  function handleSend() {
    if (!message.trim()) {
      setError(t('empty'));
      return;
    }
    setError(null);
    send.mutate(
      { message: message.trim() },
      {
        onSuccess: () => setSent(true),
        onError: () => setError(t('failed')),
      }
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('title')}
      className="max-h-[90vh] w-full max-w-[29.5rem] overflow-y-auto rounded-lg-2 border border-stroke bg-white p-4 shadow-card sm:p-6"
    >
      <div className="relative flex items-center justify-center">
        <h2 className="text-lg font-bold text-text-color">{t('title')}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('close')}
          className="absolute end-0 flex h-6 w-6 items-center justify-center rounded-sm text-gray transition-colors hover:text-text-color"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {sent ? (
        <NoticeSentState message={t('sent')} closeLabel={t('close')} onClose={onClose} />
      ) : (
        <>
      <label className="mt-5 block">
        <span className="sr-only">{t('title')}</span>
        <textarea
          value={message}
          rows={4}
          placeholder={t('placeholder')}
          onChange={(event) => {
            setMessage(event.target.value);
            setError(null);
          }}
          className="w-full resize-none rounded-md border border-form-box-border bg-input-field-fill px-4 py-3 text-sm leading-6 text-text-color placeholder:text-gray focus:outline-none"
        />
      </label>

      {error ? <p className="mt-2 text-sm text-error-500">{error}</p> : null}

        </>
      )}

      <div className="mt-5 flex items-center justify-end gap-2">
        <Button variant="outline" size="small" iconLeft={<X size={16} />} onClick={onClose}>
          {t('cancel')}
        </Button>
        <Button
          variant="primary"
          size="small"
          iconLeft={<Send size={16} />}
          onClick={handleSend}
          loading={send.isPending}
        >
          {t('send')}
        </Button>
      </div>
    </div>
  );
}
