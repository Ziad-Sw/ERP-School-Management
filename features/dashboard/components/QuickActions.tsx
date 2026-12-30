'use client';

import { BellPlus, Download, KeyRound, Upload, UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';

import { Button } from '@/components/ui/Button';

import { useDashboardSpreadsheet } from '../hooks/useDashboardSpreadsheet';
import type { DashboardStats } from '../types';

export type QuickActionKey =
  | 'exportData'
  | 'importData'
  | 'appPassword'
  | 'addStudent'
  | 'sendNotification';

export function QuickActions({
  onAction,
  stats,
  onImported,
}: {
  onAction: (key: QuickActionKey) => void;
  stats?: DashboardStats;
  onImported: (next: DashboardStats) => void;
}) {
  const t = useTranslations('Dashboard.quickActions');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { exportWorkbook, importWorkbook, feedback, isImporting } = useDashboardSpreadsheet(stats);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    void importWorkbook(file, onImported);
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
            loading={isImporting}
            onClick={() => fileInputRef.current?.click()}
          >
            {t('importData')}
          </Button>
          <Button
            variant="outline"
            size="small"
            iconLeft={<Upload size={16} />}
            onClick={exportWorkbook}
          >
            {t('exportData')}
          </Button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleFileChange}
      />

      {feedback ? (
        <p
          role={feedback.isError ? 'alert' : 'status'}
          className={`mt-2 text-start text-sm ${feedback.isError ? 'text-error-500' : 'text-brand-500'}`}
        >
          {feedback.text}
        </p>
      ) : null}
    </div>
  );
}
