import { EmployeePermissionsPage } from '@/features/employees/pages/EmployeePermissionsPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EmployeePermissionsPage employeeId={id} />;
}
