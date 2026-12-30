import { apiClient } from '@/lib/api/client';

import type {
  ApiEnvelope,
  CreateTeacherPayload,
  PaginatedTeachers,
  TeacherAcademic,
  TeacherCardKey,
  TeacherFormValues,
  TeacherJob,
  TeacherPersonal,
  TeacherProfile,
  TeachersQuery,
  UpdateTeacherInput,
} from '../types';

function toPersonal(values: TeacherFormValues): TeacherPersonal {
  return {
    fullName: values.fullName.trim(),
    birthDate: values.birthDate.trim(),
    gender: values.gender,
    subject: values.subject.trim(),
    nationalId: values.nationalId.trim(),
    teacherCode: values.teacherCode.trim(),
    nationality: values.nationality.trim(),
    religion: values.religion.trim(),
    bloodType: values.bloodType.trim(),
    password: values.password,
    email: values.email.trim(),
    phone: values.phone.trim(),
  };
}

function toJob(values: TeacherFormValues): TeacherJob {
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

function toAcademic(values: TeacherFormValues): TeacherAcademic {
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

export function toCreateTeacherPayload(values: TeacherFormValues): CreateTeacherPayload {
  return {
    personal: toPersonal(values),
    job: toJob(values),
    academic: toAcademic(values),
  };
}

/** Seeds the form's drafts from the profile the page already loaded. */
export function toTeacherFormValues(profile: TeacherProfile): TeacherFormValues {
  return { ...profile.personal, ...profile.job, ...profile.academic };
}

/** Picks only the card being saved, so one card never overwrites another. */
export function toUpdateTeacherInput(
  card: TeacherCardKey,
  values: TeacherFormValues
): UpdateTeacherInput {
  switch (card) {
    case 'personal':
      return { personal: toPersonal(values) };
    case 'job':
      return { job: toJob(values) };
    case 'academic':
      return { academic: toAcademic(values) };
  }
}

export async function getTeachers(query: TeachersQuery = {}): Promise<PaginatedTeachers> {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  params.set('page', String(query.page ?? 1));
  params.set('pageSize', String(query.pageSize ?? 100));

  const res = await apiClient<ApiEnvelope<PaginatedTeachers>>(
    `/teachers?${params.toString()}`
  );
  return res.data;
}

export async function getTeacher(id: string): Promise<TeacherProfile> {
  const res = await apiClient<ApiEnvelope<TeacherProfile>>(`/teachers/${id}`);
  return res.data;
}

export async function createTeacher(values: TeacherFormValues): Promise<TeacherProfile> {
  const res = await apiClient<ApiEnvelope<TeacherProfile>>('/teachers', {
    method: 'POST',
    body: toCreateTeacherPayload(values),
  });
  return res.data;
}

/** Saves one card of the edit page and returns the refreshed profile. */
export async function updateTeacher(
  id: string,
  input: UpdateTeacherInput
): Promise<TeacherProfile> {
  const res = await apiClient<ApiEnvelope<TeacherProfile>>(`/teachers/${id}`, {
    method: 'PATCH',
    body: input,
  });
  return res.data;
}

/** Sends the notice dialog's message to the teacher. */
export async function sendTeacherNotice(
  teacherId: string,
  message: string
): Promise<{ ok: true }> {
  const res = await apiClient<ApiEnvelope<{ ok: true }>>(`/teachers/${teacherId}/notices`, {
    method: 'POST',
    body: { message },
  });
  return res.data;
}

/** Frame إرسال إشعار لجميع المدرسين: one notice to every teacher on the list. */
export async function sendAllTeachersNotice(message: string): Promise<{ ok: true }> {
  const res = await apiClient<ApiEnvelope<{ ok: true }>>('/teachers/notices', {
    method: 'POST',
    body: { message },
  });
  return res.data;
}
