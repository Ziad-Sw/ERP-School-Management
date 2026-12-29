'use client';

import { BellPlus, FileUp, KeyRound, Plus, UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/Button';

export type QuickActionKey =
  | 'add'
  | 'importData'
  | 'appPassword'
  | 'addStudent'
  | 'sendNotification';

export function QuickActions({ onAction }: { onAction: (key: QuickActionKey) => void }) {
  const t = useTranslations('Dashboard.quickActions');

  const outlineStart = [
    { key: 'add' as const, icon: <Plus size={16} /> },
    { key: 'importData' as const, icon: <FileUp size={16} /> },
  ];
  const outlineEnd = [{ key: 'appPassword' as const, icon: <KeyRound size={16} /> }];
  const filled = [
    { key: 'addStudent' as const, icon: <UserPlus size={16} /> },
    { key: 'sendNotification' as const, icon: <BellPlus size={16} /> },
  ];

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        {outlineStart.map((action) => (
          <Button
            key={action.key}
            variant="outline"
            size="small"
            iconLeft={action.icon}
            onClick={() => onAction(action.key)}
          >
            {t(action.key)}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {outlineEnd.map((action) => (
          <Button
            key={action.key}
            variant="outline"
            size="small"
            iconLeft={action.icon}
            onClick={() => onAction(action.key)}
          >
            {t(action.key)}
          </Button>
        ))}
        {filled.map((action) => (
          <Button
            key={action.key}
            variant="primary"
            size="small"
            iconLeft={action.icon}
            onClick={() => onAction(action.key)}
          >
            {t(action.key)}
          </Button>
        ))}
      </div>
    </div>
  );
}
