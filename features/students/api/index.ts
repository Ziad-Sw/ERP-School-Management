import { apiClient } from '@/lib/api/client';

import type {
  ApiEnvelope,
  CreateStudentPayload,
  PaginatedStudents,
  Student,
  StudentFormValues,
  StudentProfile,
  StudentsQuery,
} from '../types';

export function toCreateStudentPayload(values: StudentFormValues): CreateStudentPayload {
  return {
    name: values.fullName.trim(),
    birthDate: values.birthDate.trim(),
    gender: values.gender,
    email: values.email.trim(),
    nationalId: values.nationalId.trim(),
    studentCode: values.studentCode.trim(),
    religion: values.religion.trim(),
    address: values.address.trim(),
    educationLevel: values.educationLevel.trim(),
    nationality: values.nationality.trim(),
    guardian: {
      father: {
        name: values.fatherName.trim(),
        email: values.fatherEmail.trim(),
        nationalId: values.fatherNationalId.trim(),
        phone: values.fatherPhone.trim(),
        nationality: values.fatherNationality.trim(),
      },
      mother: {
        name: values.motherName.trim(),
        email: values.motherEmail.trim(),
        nationalId: values.motherNationalId.trim(),
        phone: values.motherPhone.trim(),
        nationality: values.motherNationality.trim(),
        address: values.motherAddress.trim(),
      },
    },
    health: {
      chronicIllness: values.chronicIllness.trim(),
      height: values.height.trim(),
      weight: values.weight.trim(),
      bloodType: values.bloodType.trim(),
      allergy: values.allergy.trim(),
      dailyMedication: values.dailyMedication.trim(),
      doctorName: values.doctorName.trim(),
      doctorPhone: values.doctorPhone.trim(),
      hospital: values.hospital.trim(),
    },
  };
}

export async function createStudent(values: StudentFormValues): Promise<Student> {
  const res = await apiClient<ApiEnvelope<Student>>('/students', {
    method: 'POST',
    body: toCreateStudentPayload(values),
  });
  return res.data;
}

export async function getStudents(query: StudentsQuery = {}): Promise<PaginatedStudents> {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.stage) params.set('stage', query.stage);
  params.set('page', String(query.page ?? 1));
  params.set('pageSize', String(query.pageSize ?? 100));

  const res = await apiClient<ApiEnvelope<PaginatedStudents>>(
    `/students?${params.toString()}`
  );
  return res.data;
}

export async function getStudent(id: string): Promise<StudentProfile> {
  const res = await apiClient<ApiEnvelope<StudentProfile>>(`/students/${id}`);
  return res.data;
}
