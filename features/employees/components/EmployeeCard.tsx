'use client';

import { Pencil } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';

export interface EmployeeCardProps {
  title: string;
  children: ReactNode;
  /** Renders a تعديل button at the card's bottom inline end, as the profile does. */
  editLabel?: string;
  onEdit?: () => void;
}

/** A titled read-only card from frame بيانات الموظف. */
export function EmployeeCard({ title, children, editLabel, onEdit }: EmployeeCardProps) {
  return (
    <section className="rounded-lg-2 border border-stroke bg-white p-6 shadow-card">
      <h2 className="mb-5 text-start text-xl font-bold text-text-color">{title}</h2>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">{children}</div>
      {editLabel && onEdit ? (
        <div className="mt-5 flex justify-end">
          <Button variant="outline" size="small" iconLeft={<Pencil size={16} />} onClick={onEdit}>
            {editLabel}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
