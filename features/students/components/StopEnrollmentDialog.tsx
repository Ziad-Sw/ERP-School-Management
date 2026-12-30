'use client';

import { CircleStop, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/Button';

export interface StopEnrollmentDialogProps {
  onConfirm: () => void;
  onClose: () => void;
  stopping?: boolean;
  error?: string | null;
}

/** Frame اجراء القيد (node 3-21479): the stop-enrollment confirmation. */
export function StopEnrollmentDialog({
  onConfirm,
  onClose,
  stopping = false,
  error = null,
}: StopEnrollmentDialogProps) {
  const t = useTranslations('Students.enrollment.stopDialog');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('title')}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/32 px-4"
    >
      <div className="w-full max-w-[24.5rem] rounded-lg-2 border border-stroke bg-white p-6 text-center shadow-card">
        <h2 className="text-lg font-bold text-text-color">{t('title')}</h2>
        <p className="mt-3 text-sm leading-6 text-gray">{t('body')}</p>
        {error ? <p className="mt-3 text-sm text-error-500">{error}</p> : null}
        <div className="mt-6 flex items-center justify-end gap-2">
          <Button variant="outline" size="small" iconLeft={<X size={16} />} onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button
            variant="danger"
            size="small"
            iconLeft={<CircleStop size={16} />}
            onClick={onConfirm}
            loading={stopping}
          >
            {t('confirm')}
          </Button>
        </div>
      </div>
    </div>
  );
}
