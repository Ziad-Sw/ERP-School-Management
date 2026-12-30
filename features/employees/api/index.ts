import { apiClient } from '@/lib/api/client';

import type {
  ApiEnvelope,
  CreateEmployeePayload,
  PaginatedEmployees,
  EmployeeAcademic,
  EmployeeCardKey,
  EmployeeFormValues,
  EmployeeJob,
  EmployeePersonal,
  EmployeePermissions,
  EmployeeProfile,
  EmployeesQuery,
  UpdateEmployeeInput,
} from '../types';

function toPersonal(values: EmployeeFormValues): EmployeePersonal {
  return {
    fullName: values.fullName.trim(),
    birthDate: values.birthDate.trim(),
    gender: values.gender,
    department: values.department.trim(),
    nationalId: values.nationalId.trim(),
    employeeCode: values.employeeCode.trim(),
    nationality: values.nationality.trim(),
    religion: values.religion.trim(),
    bloodType: values.bloodType.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
  };
}

function toJob(values: EmployeeFormValues): EmployeeJob {
  return {
    hireDate: values.hireDate.trim(),
    academicRank: values.academicRank.trim(),
    monthlyLeaves: values.monthlyLeaves.trim(),
    extraHour: values.extraHour.trim(),
    classes: values.classes.trim(),
    baseDay: values.baseDay.trim(),
    salary: values.salary.trim(),
    bonus: values.bonus.trim(),
    workHours: values.workHours.trim(),
    deduction: values.deduction.trim(),
    contractEndDate: values.contractEndDate.trim(),
  };
}

function toAcademic(values: EmployeeFormValues): EmployeeAcademic {
  return {
    qualification: values.qualification.trim(),
    university: values.university.trim(),
    languages: values.languages.trim(),
    gpa: values.gpa.trim(),
    certificates: values.certificates.trim(),
    experienceYears: values.experienceYears.trim(),
    certificatesFile: values.certificatesFile.trim(),
    qualificationFile: values.qualificationFile.trim(),
  };
}

export function toCreateEmployeePayload(values: EmployeeFormValues): CreateEmployeePayload {
  return {
    personal: toPersonal(values),
    job: toJob(values),
    academic: toAcademic(values),
  };
}

/** Seeds the form's drafts from the profile the page already loaded. */
export function toEmployeeFormValues(profile: EmployeeProfile): EmployeeFormValues {
  return { ...profile.personal, ...profile.job, ...profile.academic };
}

/** Picks only the card being saved, so one card never overwrites another. */
export function toUpdateEmployeeInput(
  card: EmployeeCardKey,
  values: EmployeeFormValues
): UpdateEmployeeInput {
  switch (card) {
    case 'personal':
      return { personal: toPersonal(values) };
    case 'job':
      return { job: toJob(values) };
    case 'academic':
      return { academic: toAcademic(values) };
  }
}

export async function getEmployeeList(query: EmployeesQuery = {}): Promise<PaginatedEmployees> {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.jobType) params.set('jobType', query.jobType);
  params.set('page', String(query.page ?? 1));
  params.set('pageSize', String(query.pageSize ?? 100));

  const res = await apiClient<ApiEnvelope<PaginatedEmployees>>(
    `/employees?${params.toString()}`
  );
  return res.data;
}

export async function getEmployeeMember(id: string): Promise<EmployeeProfile> {
  const res = await apiClient<ApiEnvelope<EmployeeProfile>>(`/employees/${id}`);
  return res.data;
}

export async function createEmployee(values: EmployeeFormValues): Promise<EmployeeProfile> {
  const res = await apiClient<ApiEnvelope<EmployeeProfile>>('/employees', {
    method: 'POST',
    body: toCreateEmployeePayload(values),
  });
  return res.data;
}

/** Saves one card of the edit page and returns the refreshed profile. */
export async function updateEmployee(
  id: string,
  input: UpdateEmployeeInput
): Promise<EmployeeProfile> {
  const res = await apiClient<ApiEnvelope<EmployeeProfile>>(`/employees/${id}`, {
    method: 'PATCH',
    body: input,
  });
  return res.data;
}

/** Sends the notice dialog's message to the employee. */
export async function sendEmployeeNotice(
  employeeId: string,
  message: string
): Promise<{ ok: true }> {
  const res = await apiClient<ApiEnvelope<{ ok: true }>>(`/employees/${employeeId}/notices`, {
    method: 'POST',
    body: { message },
  });
  return res.data;
}

/** Frame إرسال إشعار لجميع الموظفين: one notice to every employee on the list. */
export async function sendAllEmployeeNotice(message: string): Promise<{ ok: true }> {
  const res = await apiClient<ApiEnvelope<{ ok: true }>>('/employees/notices', {
    method: 'POST',
    body: { message },
  });
  return res.data;
}

/** صلاحيات الموظف: the grants for one employee. */
export async function getEmployeePermissions(id: string): Promise<EmployeePermissions> {
  const res = await apiClient<ApiEnvelope<EmployeePermissions>>(`/employees/${id}/permissions`);
  return res.data;
}

export async function updateEmployeePermissions(
  id: string,
  grants: EmployeePermissions['grants']
): Promise<EmployeePermissions> {
  const res = await apiClient<ApiEnvelope<EmployeePermissions>>(`/employees/${id}/permissions`, {
    method: 'PATCH',
    body: JSON.stringify({ grants }),
  });
  return res.data;
}
