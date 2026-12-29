'use client';

import { BellPlus, FileUp, KeyRound, UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export function QuickActions({
  onAction,
}: {
  onAction: (key: 'importData' | 'appPassword' | 'addStudent' | 'sendNotification') => void;
}) {
  const t = useTranslations('Dashboard.quickActions');

  const actions = [
    { key: 'importData', icon: <FileUp size={18} /> },
    { key: 'appPassword', icon: <KeyRound size={18} /> },
    { key: 'addStudent', icon: <UserPlus size={18} /> },
    { key: 'sendNotification', icon: <BellPlus size={18} /> },
  ] as const;

  return (
    <Card className="w-full">
      <h2 className="mb-4 text-start text-xl font-bold text-text-color">{t('title')}</h2>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action) => (
          <Button
            key={action.key}
            variant="outline"
            size="medium"
            fullWidth
            iconLeft={action.icon}
            className="justify-start"
            onClick={() => onAction(action.key)}
          >
            {t(action.key)}
          </Button>
        ))}
      </div>
    </Card>
  );
}
