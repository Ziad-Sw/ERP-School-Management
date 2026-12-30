import { EmployeeProfilePage } from '@/features/employees/pages/EmployeeProfilePage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EmployeeProfilePage employeeId={id} />;
}
