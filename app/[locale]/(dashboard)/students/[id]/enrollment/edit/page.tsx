import { StudentEnrollmentEditPage } from '@/features/students/pages/StudentEnrollmentEditPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StudentEnrollmentEditPage studentId={id} />;
}
