import { StudentEnrollmentPage } from '@/features/students/pages/StudentEnrollmentPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StudentEnrollmentPage studentId={id} />;
}
