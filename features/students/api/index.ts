import { apiClient } from '@/lib/api/client';

import type {
  ApiEnvelope,
  CreateStudentPayload,
  PaginatedStudents,
  Student,
  StudentEditValues,
  StudentFormValues,
  StudentProfile,
  StudentsQuery,
  UpdateStudentInput,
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

/** Seeds the edit page's drafts from the profile the page already loaded. */
export function toEditValues(profile: StudentProfile): StudentEditValues {
  return {
    fullName: profile.fullName,
    birthDate: profile.birthDate,
    gender: profile.gender,
    email: profile.email,
    nationalId: profile.nationalId,
    studentCode: profile.studentCode,
    egyptianNumber: profile.egyptianNumber,
    religion: profile.religion,
    address: profile.address,
    educationLevel: profile.educationLevel,
    nationality: profile.nationality,
    fatherName: profile.father.name,
    fatherEmail: profile.father.email,
    fatherNationalId: profile.father.nationalId,
    fatherPhone: profile.father.phone,
    fatherNationality: profile.father.nationality,
    fatherRelation: profile.father.relation,
    motherName: profile.mother.name,
    motherEmail: profile.mother.email,
    motherNationalId: profile.mother.nationalId,
    motherPhone: profile.mother.phone,
    motherNationality: profile.mother.nationality,
    motherAddress: profile.mother.address ?? '',
    chronicIllness: profile.health.chronicIllness,
    height: profile.health.height,
    weight: profile.health.weight,
    bloodType: profile.health.bloodType,
    allergy: profile.health.allergy,
    dailyMedication: profile.health.dailyMedication,
    doctorName: profile.health.doctorName,
    doctorPhone: profile.health.doctorPhone,
    hospital: profile.health.hospital,
  };
}

/** Saves one card of the edit page and returns the refreshed profile. */
export async function updateStudent(
  id: string,
  input: UpdateStudentInput
): Promise<StudentProfile> {
  const res = await apiClient<ApiEnvelope<StudentProfile>>(`/students/${id}`, {
    method: 'PATCH',
    body: input,
  });
  return res.data;
}
