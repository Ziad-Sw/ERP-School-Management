export type TeacherGender = 'male' | 'female';

/** One row of the teachers list (frame قائمة المدرسين). */
export interface TeacherListItem {
  id: string;
  name: string;
  /** المدرس ID, the school's own number for the teacher. */
  teacherCode: string;
  /** المواد, the subjects the teacher carries. */
  subjects: string;
  /** التخصص. */
  specialization: string;
  email: string;
  gender: TeacherGender;
}

export interface TeachersQuery {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedTeachers {
  items: TeacherListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** البيانات الشخصية, the first card of frames بيانات المدرس and تعديل بيانات المدرس. */
export interface TeacherPersonal {
  fullName: string;
  birthDate: string;
  gender: TeacherGender;
  /** عمل المادة. */
  subject: string;
  /** رقم الهوية. */
  nationalId: string;
  /** الرقم التعريفي (ID). */
  teacherCode: string;
  nationality: string;
  religion: string;
  bloodType: string;
  password: string;
  email: string;
  phone: string;
}

/** البيانات الوظيفية, the second card. */
export interface TeacherJob {
  hireDate: string;
  academicRank: string;
  monthlyLeaves: string;
  extraHour: string;
  classes: string;
  baseDay: string;
  salary: string;
  bonus: string;
  workHours: string;
  deduction: string;
  contractEndDate: string;
}

/** البيانات العلمية, the third card. */
export interface TeacherAcademic {
  qualification: string;
  university: string;
  languages: string;
  gpa: string;
  certificates: string;
  experienceYears: string;
  certificatesFile: string;
  qualificationFile: string;
}

export interface TeacherProfile {
  id: string;
  personal: TeacherPersonal;
  job: TeacherJob;
  academic: TeacherAcademic;
}

/** One card of the teacher pages; each card saves on its own. */
export type TeacherCardKey = 'personal' | 'job' | 'academic';

/** Flat values backing the add and edit forms. */
export type TeacherFormValues = TeacherPersonal & TeacherJob & TeacherAcademic;

export interface CreateTeacherPayload {
  personal: TeacherPersonal;
  job: TeacherJob;
  academic: TeacherAcademic;
}

/** PATCH body sent by the edit page; only the card being saved is included. */
export interface UpdateTeacherInput {
  personal?: Partial<TeacherPersonal>;
  job?: Partial<TeacherJob>;
  academic?: Partial<TeacherAcademic>;
}

export interface ApiEnvelope<T> {
  data: T;
}

/** Which form values each card owns, in the artboard's reading order. */
export const TEACHER_CARD_FIELDS: Record<TeacherCardKey, (keyof TeacherFormValues)[]> = {
  personal: [
    'fullName',
    'birthDate',
    'gender',
    'subject',
    'nationalId',
    'teacherCode',
    'nationality',
    'religion',
    'bloodType',
    'password',
    'email',
    'phone',
  ],
  job: [
    'hireDate',
    'academicRank',
    'monthlyLeaves',
    'extraHour',
    'classes',
    'baseDay',
    'salary',
    'bonus',
    'workHours',
    'deduction',
    'contractEndDate',
  ],
  academic: [
    'qualification',
    'university',
    'languages',
    'gpa',
    'certificates',
    'experienceYears',
    'certificatesFile',
    'qualificationFile',
  ],
};

/** Copies one field, keeping the write type-safe across the gender enum and the strings. */
function copyField<K extends keyof TeacherFormValues>(
  next: TeacherFormValues,
  source: TeacherFormValues,
  key: K
): void {
  next[key] = source[key];
}

/** Copies one card's fields from source into target, leaving the other cards alone. */
export function applyCardValues(
  target: TeacherFormValues,
  source: TeacherFormValues,
  card: TeacherCardKey
): TeacherFormValues {
  const next: TeacherFormValues = { ...target };
  for (const field of TEACHER_CARD_FIELDS[card]) {
    copyField(next, source, field);
  }
  return next;
}
