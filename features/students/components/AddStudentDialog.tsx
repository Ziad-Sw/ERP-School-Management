'use client';

import { AddStudentForm } from './AddStudentForm';

/**
 * Frame اضافة الطالب (node 3-20794, the same artboard as 3-21654): the add form
 * as a dialog over whatever screen opened it.
 */
export function AddStudentDialog({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/32 p-6"
    >
      <div className="w-full max-w-[1200px]">
        <AddStudentForm onClose={onClose} />
      </div>
    </div>
  );
}
