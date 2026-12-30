export type EmployeeGender = 'male' | 'female';

/** One row of the employee list (frame قائمة الموظفين). */
export interface EmployeeListItem {
  id: string;
  name: string;
  /** الموظف ID, the school's own number for the employee. */
  employeeCode: string;
  /** القسم, the department the employee carries. */
  department: string;
  /** التخصص. */
  specialization: string;
  email: string;
  gender: EmployeeGender;
}

export interface EmployeesQuery {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedEmployees {
  items: EmployeeListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** البيانات الشخصية, the first card of frames بيانات الموظف and تعديل بيانات الموظف. */
export interface EmployeePersonal {
  fullName: string;
  birthDate: string;
  gender: EmployeeGender;
  /** القسم. */
  department: string;
  /** رقم الهوية. */
  nationalId: string;
  /** الرقم التعريفي (ID). */
  employeeCode: string;
  nationality: string;
  religion: string;
  bloodType: string;
  password: string;
  email: string;
  phone: string;
}

/** البيانات الوظيفية, the second card. */
export interface EmployeeJob {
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
export interface EmployeeAcademic {
  qualification: string;
  university: string;
  languages: string;
  gpa: string;
  certificates: string;
  experienceYears: string;
  certificatesFile: string;
  qualificationFile: string;
}

export interface EmployeeProfile {
  id: string;
  personal: EmployeePersonal;
  job: EmployeeJob;
  academic: EmployeeAcademic;
}

/** One card of the employee pages; each card saves on its own. */
export type EmployeeCardKey = 'personal' | 'job' | 'academic';

/** Flat values backing the add and edit forms. */
export type EmployeeFormValues = EmployeePersonal & EmployeeJob & EmployeeAcademic;

export interface CreateEmployeePayload {
  personal: EmployeePersonal;
  job: EmployeeJob;
  academic: EmployeeAcademic;
}

/** PATCH body sent by the edit page; only the card being saved is included. */
export interface UpdateEmployeeInput {
  personal?: Partial<EmployeePersonal>;
  job?: Partial<EmployeeJob>;
  academic?: Partial<EmployeeAcademic>;
}

export interface ApiEnvelope<T> {
  data: T;
}

/** Which form values each card owns, in the artboard's reading order. */
export const TEACHER_CARD_FIELDS: Record<EmployeeCardKey, (keyof EmployeeFormValues)[]> = {
  personal: [
    'fullName',
    'birthDate',
    'gender',
    'department',
    'nationalId',
    'employeeCode',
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
function copyField<K extends keyof EmployeeFormValues>(
  next: EmployeeFormValues,
  source: EmployeeFormValues,
  key: K
): void {
  next[key] = source[key];
}

/** Copies one card's fields from source into target, leaving the other cards alone. */
export function applyCardValues(
  target: EmployeeFormValues,
  source: EmployeeFormValues,
  card: EmployeeCardKey
): EmployeeFormValues {
  const next: EmployeeFormValues = { ...target };
  for (const field of TEACHER_CARD_FIELDS[card]) {
    copyField(next, source, field);
  }
  return next;
}
