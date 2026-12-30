import { EmployeeEditPage } from '@/features/employees/pages/EmployeeEditPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EmployeeEditPage employeeId={id} />;
}
