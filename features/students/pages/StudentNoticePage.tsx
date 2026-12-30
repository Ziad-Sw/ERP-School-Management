'use client';

import { useRouter } from '@/lib/i18n/navigation';

import { SendNoticeDialog } from '../components/SendNoticeDialog';

/**
 * Route for frame إرسال إشعار (node 3-20958): the design is a single dialog, so
 * the page just centers it and returns to the student on close.
 */
export function StudentNoticePage({ studentId }: { studentId: string }) {
  const router = useRouter();

  return (
    <div className="flex flex-1 items-start justify-center px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12 pt-24">
      <SendNoticeDialog studentId={studentId} onClose={() => router.push(`/students/${studentId}`)} />
    </div>
  );
}
