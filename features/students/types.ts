export type StudentGender = 'male' | 'female';

/** Flat shape used by the add/edit form. */
export interface StudentFormValues {
  fullName: string;
  birthDate: string;
  gender: StudentGender;
  email: string;
  nationalId: string;
  studentCode: string;
  schoolCode: string;
  religion: string;
  address: string;
  educationLevel: string;
  nationality: string;
  fatherName: string;
  fatherEmail: string;
  fatherNationalId: string;
  fatherPhone: string;
  fatherNationality: string;
  motherName: string;
  motherEmail: string;
  motherNationalId: string;
  motherPhone: string;
  motherNationality: string;
  motherAddress: string;
  chronicIllness: string;
  height: string;
  weight: string;
  bloodType: string;
  allergy: string;
  dailyMedication: string;
  doctorName: string;
  doctorPhone: string;
  hospital: string;
}

export interface GuardianInfo {
  name: string;
  email: string;
  nationalId: string;
  phone: string;
  nationality: string;
  address?: string;
}

export interface HealthInfo {
  chronicIllness: string;
  height: string;
  weight: string;
  bloodType: string;
  allergy: string;
  dailyMedication: string;
  doctorName: string;
  doctorPhone: string;
  hospital: string;
}

/** Payload sent to the API. */
export interface CreateStudentPayload {
  name: string;
  birthDate: string;
  gender: StudentGender;
  email: string;
  nationalId: string;
  studentCode: string;
  schoolCode: string;
  religion: string;
  address: string;
  educationLevel: string;
  nationality: string;
  guardian: {
    father: GuardianInfo;
    mother: GuardianInfo;
  };
  health: HealthInfo;
}

export interface Student {
  id: string;
  name: string;
  gender: StudentGender;
  studentCode: string;
  email: string;
  nationalId: string;
  educationLevel: string;
}

export interface ApiEnvelope<T> {
  data: T;
}

/** One row of the students list (frame قائمة الطلاب, node 3-20488). */
export interface StudentListItem {
  id: string;
  name: string;
  studentCode: string;
  grade: string;
  classRoom: string;
  email: string;
  gender: StudentGender;
  /** حالة القيد pill: نشط or موقوف (Ziad renamed the artboard's خطأ on 29 Dec). */
  enrollmentStatus: EnrollmentStatus;
}

export type EnrollmentStatus = 'active' | 'suspended';

export type StudentStage = 'primary' | 'preparatory' | 'secondary';

export interface StudentsQuery {
  search?: string;
  stage?: StudentStage;
  page?: number;
  pageSize?: number;
}

export interface PaginatedStudents {
  items: StudentListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Full profile page (frame جميع بيانات الطالب و ادارتها, node 3-19969). */
export interface StudentProfile {
  id: string;
  fullName: string;
  birthDate: string;
  gender: StudentGender;
  email: string;
  nationalId: string;
  studentCode: string;
  /** كود الطالب, the school's own code; a different box from رقم التعريف (ID). */
  schoolCode: string;
  /** The artboard labels this box الرقم المصري للسوريا; kept verbatim. */
  egyptianNumber: string;
  religion: string;
  address: string;
  educationLevel: string;
  nationality: string;
  father: GuardianInfo & { relation: string };
  mother: GuardianInfo;
  health: HealthInfo;
  academic: AcademicSummary;
}

export interface AcademicSummary {
  subjectsAndGrades: string;
  percentage: string;
  level: string;
  studyYears: string;
}

/**
 * Flat values backing the edit page (frame تعديل بيانات الطالب, node 3-20200).
 * Same shape as the add form, plus صلة القرابة which only the profile carries.
 */
export interface StudentEditValues extends StudentFormValues {
  fatherRelation: string;
  egyptianNumber: string;
}

/** PATCH body sent by the edit page; only the card being saved is included. */
export interface UpdateStudentInput {
  student?: Partial<Omit<CreateStudentPayload, 'guardian' | 'health'>> & {
    egyptianNumber?: string;
  };
  father?: Partial<GuardianInfo & { relation: string }>;
  mother?: Partial<GuardianInfo>;
  health?: Partial<HealthInfo>;
}

/** Enrollment record page (frame قيد الطالب, node 3-20968). */
export interface EnrollmentHistoryRow {
  id: string;
  grade: string;
  year: string;
  status: EnrollmentStatus;
  absenceDays: number;
}

export interface EnrollmentSummary {
  enrollmentNumber: string;
  type: string;
  officer: string;
  status: EnrollmentStatus;
  date: string;
}

export interface EnrollmentExceptions {
  deviceDiscount: string;
  excellenceDiscount: string;
  exemptions: string;
  suspension: string;
  notes: string;
}

export interface EnrollmentTrack {
  joinYear: string;
  currentYear: string;
  currentGrade: string;
  graduationYear: string;
  remainingYears: string;
}

export type PaymentStatus = 'paid' | 'partial' | 'unpaid';

export interface EnrollmentFees {
  total: number;
  paid: number;
  remaining: number;
  paymentStatus: PaymentStatus;
  lastPaymentDate: string;
  nextDueDate: string;
}

export interface Enrollment {
  studentId: string;
  studentName: string;
  grade: string;
  status: EnrollmentStatus;
  history: EnrollmentHistoryRow[];
  summary: EnrollmentSummary;
  exceptions: EnrollmentExceptions;
  track: EnrollmentTrack;
  fees: EnrollmentFees;
}

/** Flat values backing the enrollment edit page (frame تعديل قيد الطالب, node 3-21224). */
export interface EnrollmentEditValues {
  grade: string;
  year: string;
  enrollmentNumber: string;
  enrollmentDate: string;
  type: string;
  officer: string;
  deviceDiscount: string;
  excellenceDiscount: string;
  exemptions: string;
  notes: string;
  joinYear: string;
  currentGrade: string;
  remainingYears: string;
  currentYear: string;
  graduationYear: string;
}

/** One card of the enrollment edit page; each card saves on its own. */
export type EnrollmentCardKey = 'record' | 'summary' | 'exceptions' | 'track';

/** PATCH body sent by the enrollment edit page; only the card being saved is included. */
export interface UpdateEnrollmentInput {
  record?: { grade?: string; year?: string };
  summary?: Partial<Omit<EnrollmentSummary, 'status'>>;
  exceptions?: Partial<EnrollmentExceptions>;
  track?: Partial<EnrollmentTrack>;
}
