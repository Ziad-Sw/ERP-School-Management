'use client';

import { CalendarClock, GraduationCap, User, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

import { useUpdateMeetingRequest } from '../hooks/useDashboard';
import type { MeetingRequest } from '../types';

export function MeetingRequestCard({ request }: { request: MeetingRequest }) {
  const t = useTranslations('Dashboard.meetingRequest');
  const update = useUpdateMeetingRequest();

  const details = [
    { icon: <GraduationCap size={16} />, label: t('grade'), value: request.grade },
    { icon: <CalendarClock size={16} />, label: t('time'), value: request.time },
    { icon: <User size={16} />, label: t('student'), value: request.studentName },
    { icon: <Users size={16} />, label: t('date'), value: request.date },
  ];

  return (
    <Card className="relative flex w-full flex-col gap-4">
      {request.isNew && (
        <span className="absolute start-4 top-4 rounded-full bg-some-parts-students px-3 py-1 text-xs font-medium text-text-color-a-button">
          {t('new')}
        </span>
      )}

      <div className="flex items-center gap-3 pt-6">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-200 font-plex-sans text-base font-semibold text-brand-700">
          {request.requesterName.slice(0, 1)}
        </span>
        <div className="text-start">
          <p className="text-base font-medium text-text-color">{request.requesterName}</p>
          <p className="text-sm text-gray">{request.requesterRole}</p>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-3">
        {details.map((detail) => (
          <li key={detail.label} className="flex items-center gap-2 text-start">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-alpha-brand-16 text-brand-600">
              {detail.icon}
            </span>
            <span>
              <span className="block text-xs text-gray">{detail.label}</span>
              <span className="block text-sm text-text-color">{detail.value}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="rounded-sm bg-alpha-brand-16 p-3 text-start">
        <p className="text-sm font-medium text-blue-500">{t('reasonLabel')}</p>
        <p className="mt-1 text-sm text-text-color">{request.reason}</p>
      </div>

      <div className="mt-auto flex gap-3">
        <Button
          variant="outline"
          size="medium"
          fullWidth
          className="rounded-full"
          disabled={update.isPending || request.status !== 'pending'}
          onClick={() => update.mutate({ id: request.id, status: 'rejected' })}
        >
          {t('reject')}
        </Button>
        <Button
          variant="primary"
          size="medium"
          fullWidth
          className="rounded-full"
          loading={update.isPending}
          disabled={request.status !== 'pending'}
          onClick={() => update.mutate({ id: request.id, status: 'accepted' })}
        >
          {t('accept')}
        </Button>
      </div>
    </Card>
  );
}
