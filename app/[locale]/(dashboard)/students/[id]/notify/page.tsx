import { StudentNoticePage } from '@/features/students/pages/StudentNoticePage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StudentNoticePage studentId={id} />;
}
