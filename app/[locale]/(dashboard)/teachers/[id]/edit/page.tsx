import { TeacherEditPage } from '@/features/teachers/pages/TeacherEditPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TeacherEditPage teacherId={id} />;
}
