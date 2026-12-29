'use client';

import { BellPlus, Download, KeyRound, Upload, UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';

import { useImportStudents } from '../hooks/useDashboard';

export type QuickActionKey =
  | 'add'
  | 'importData'
  | 'appPassword'
  | 'addStudent'
  | 'sendNotification';

export function QuickActions({ onAction }: { onAction: (key: QuickActionKey) => void }) {
  const t = useTranslations('Dashboard.quickActions');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importStudents = useImportStudents();
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setFeedback(null);
    importStudents.mutate(file, {
      onSuccess: () => setFeedback({ text: t('importDone'), isError: false }),
      onError: () => setFeedback({ text: t('importFailed'), isError: true }),
    });
  }

  return (
    <div className="mb-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            size="small"
            iconLeft={<BellPlus size={16} />}
            onClick={() => onAction('sendNotification')}
          >
            {t('sendNotification')}
          </Button>
          <Button
            variant="primary"
            size="small"
            iconLeft={<UserPlus size={16} />}
            onClick={() => onAction('addStudent')}
          >
            {t('addStudent')}
          </Button>
          <Button
            variant="outline"
            size="small"
            iconLeft={<KeyRound size={16} />}
            onClick={() => onAction('appPassword')}
          >
            {t('appPassword')}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="small"
            iconLeft={<Download size={16} />}
            loading={importStudents.isPending}
            onClick={() => fileInputRef.current?.click()}
          >
            {t('importData')}
          </Button>
          <Button
            variant="outline"
            size="small"
            iconLeft={<Upload size={16} />}
            onClick={() => onAction('add')}
          >
            {t('add')}
          </Button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={handleFileChange}
      />

      {feedback ? (
        <p
          className={`mt-2 text-start text-sm ${feedback.isError ? 'text-error-500' : 'text-brand-500'}`}
        >
          {feedback.text}
        </p>
      ) : null}
    </div>
  );
}
