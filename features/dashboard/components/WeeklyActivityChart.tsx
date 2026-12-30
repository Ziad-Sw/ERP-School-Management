'use client';

import { useTranslations } from 'next-intl';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { Card } from '@/components/ui/Card';

import type { WeeklyActivityPoint } from '../types';

export function WeeklyActivityChart({ data }: { data: WeeklyActivityPoint[] }) {
  const t = useTranslations('Dashboard.chart');

  return (
    <Card className="w-full">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-start text-xl font-bold text-text-color">{t('title')}</h2>
        <span className="text-sm text-gray">{t('subtitle')}</span>
      </div>

      {data.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray">{t('empty')}</p>
      ) : (
        <div className="h-[14rem] w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={6}>
              <CartesianGrid vertical={false} stroke="#E6F7F5" />
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12 }}
                tickFormatter={(value: string) => t(`days.${value}`)}
              />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={36} />
              <Tooltip cursor={{ fill: 'rgba(13,148,136,0.08)' }} />
              <Legend />
              <Bar dataKey="maleCount" name={t('male')} fill="#0D9488" radius={[6, 6, 0, 0]} />
              <Bar dataKey="femaleCount" name={t('female')} fill="#7DD3C7" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
