import { StudentEditPage } from '@/features/students/pages/StudentEditPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StudentEditPage studentId={id} />;
}
