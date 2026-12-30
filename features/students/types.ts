export type StudentGender = 'male' | 'female';

/** Flat shape used by the add/edit form. */
export interface StudentFormValues {
  fullName: string;
  birthDate: string;
  gender: StudentGender;
  email: string;
  nationalId: string;
  studentCode: string;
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
