import { TeacherProfilePage } from '@/features/teachers/pages/TeacherProfilePage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TeacherProfilePage teacherId={id} />;
}
