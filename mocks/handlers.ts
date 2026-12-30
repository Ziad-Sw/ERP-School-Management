import { http, HttpResponse, delay } from 'msw';

import type { ApiErrorBody, AuthSession } from '@/features/login/types';
import type { DashboardStats, MeetingRequest } from '@/features/dashboard/types';
import type {
  Enrollment,
  StudentListItem,
  StudentProfile,
  UpdateEnrollmentInput,
  UpdateStudentInput,
} from '@/features/students/types';
import type {
  CreateTeacherPayload,
  TeacherListItem,
  TeacherProfile,
  UpdateTeacherInput,
} from '@/features/teachers/types';
import { EMPLOYEE_JOB_TYPES, EMPLOYEE_PERMISSION_KEYS } from '@/features/employees/types';
import type { CreateExamInput, DayExam, ExamEntry, ExamsBoard } from '@/features/exams/types';
import type { AdminProfile, UpdateProfileInput } from '@/features/settings/types';
import type {
  CreateLessonInput,
  DayLesson,
  Schedule,
  ScheduleDayKey,
  ScheduleLesson,
  SchedulePeriod,
} from '@/features/schedule/types';
import type {
  ApiEnvelope,
  CreateEmployeePayload,
  EmployeeJobType,
  EmployeeListItem,
  EmployeePermissions,
  EmployeeProfile,
  PaginatedEmployees,
  UpdateEmployeeInput,
} from '@/features/employees/types';

/** SHA-256 of the submitted password; no literal password is stored in the repo. */
async function hashPassword(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/** Demo login seed. The password is stored only as its hash. */
const MOCK_USERS = [
  {
    id: 'usr-1',
    name: 'أحمد علي',
    role: 'admin' as const,
    phone: '01000000000',
    passwordHash: '0ead2060b65992dca4769af601a1b3a35ef38cfad2c2c465bb160ea764157c5d',
    schoolId: 'sch-1',
    isOnboarded: true,
  },
  {
    id: 'usr-2',
    name: 'منى سامي',
    role: 'supervisor' as const,
    phone: '01111111111',
    passwordHash: '0ead2060b65992dca4769af601a1b3a35ef38cfad2c2c465bb160ea764157c5d',
    schoolId: 'sch-1',
    isOnboarded: false,
  },
];

const VALID_RESET_CODE = '123456';

const STUDENT_ROWS: StudentListItem[] = [
  { id: 'st-1', name: 'ملك مصطفى', studentCode: '703703', grade: 'الأول الإعدادي', classRoom: '55 2', email: 'michele.rivera@example.com', gender: 'female', enrollmentStatus: 'active' },
  { id: 'st-2', name: 'نور الدين حسن', studentCode: '566558', grade: 'الثالث الإعدادي', classRoom: '55 3', email: 'dottie.baker@example.com', gender: 'male', enrollmentStatus: 'suspended' },
  { id: 'st-3', name: 'جنى إبراهيم', studentCode: '821464', grade: 'الأول الإعدادي', classRoom: '55 3', email: 'kenzi.lawson@example.com', gender: 'female', enrollmentStatus: 'active' },
  { id: 'st-4', name: 'يوسف عادل', studentCode: '666297', grade: 'الثالث الإعدادي', classRoom: '55 3', email: 'nathan.roberts@example.com', gender: 'male', enrollmentStatus: 'active' },
  { id: 'st-5', name: 'مريم سمير', studentCode: '547527', grade: 'الأول الإعدادي', classRoom: '55 3', email: 'felicia.rodriguez@example.com', gender: 'female', enrollmentStatus: 'suspended' },
  { id: 'st-6', name: 'عمر خالد', studentCode: '665982', grade: 'الثالث الإعدادي', classRoom: '55 3', email: 'tim.jennings@example.com', gender: 'male', enrollmentStatus: 'active' },
  { id: 'st-7', name: 'سلمى حسام', studentCode: '125845', grade: 'الأول الإعدادي', classRoom: '55 1', email: 'dana.lawson@example.com', gender: 'female', enrollmentStatus: 'active' },
  { id: 'st-8', name: 'هدى فتحي', studentCode: '956862', grade: 'الثالث الإعدادي', classRoom: '55 3', email: 'debra.holt@example.com', gender: 'female', enrollmentStatus: 'active' },
  { id: 'st-9', name: 'رنا مجدي', studentCode: '265857', grade: 'الأول الإعدادي', classRoom: '55 4', email: 'dearra.curtis@example.com', gender: 'female', enrollmentStatus: 'suspended' },
  { id: 'st-10', name: 'ياسمين طارق', studentCode: '265128', grade: 'الثالث الإعدادي', classRoom: '55 4', email: 'georgia.young@example.com', gender: 'female', enrollmentStatus: 'suspended' },
  { id: 'st-11', name: 'كريم أشرف', studentCode: '965828', grade: 'الأول الإعدادي', classRoom: '55 5', email: 'jackson.graham@example.com', gender: 'male', enrollmentStatus: 'active' },
];

const STUDENT_STAGES: Record<string, string> = {
  primary: 'ابتدائي',
  preparatory: 'إعدادي',
  secondary: 'ثانوي',
};

const TEACHER_ROWS: TeacherListItem[] = [
  { id: 'tc-1', name: 'مها حسن', teacherCode: '703703', subjects: 'JSS 2', specialization: 'Chemistry', email: 'michele.hernandez@example.com', gender: 'female' },
  { id: 'tc-2', name: 'دعاء بدوي', teacherCode: '566558', subjects: 'JSS 3', specialization: 'French', email: 'destinee.butler@example.com', gender: 'female' },
  { id: 'tc-3', name: 'كريم لطفي', teacherCode: '821464', subjects: 'JSS 3', specialization: 'Maths', email: 'kent.lawson@example.com', gender: 'male' },
  { id: 'tc-4', name: 'كوثر رشدي', teacherCode: '666297', subjects: 'JSS 3', specialization: 'English', email: 'kathar.robert@example.com', gender: 'female' },
  { id: 'tc-5', name: 'فاطمة عز الدين', teacherCode: '547527', subjects: 'JSS 3', specialization: 'Social studies', email: 'felicia.edelman@example.com', gender: 'female' },
  { id: 'tc-6', name: 'كمال جابر', teacherCode: '669982', subjects: 'JSS 3', specialization: 'Geography', email: 'kim.jennings@example.com', gender: 'male' },
  { id: 'tc-7', name: 'أحمد علي', teacherCode: '125845', subjects: 'JSS 1', specialization: 'Home economics', email: 'ahmed.ali@example.com', gender: 'male' },
  { id: 'tc-8', name: 'ضياء حاتم', teacherCode: '956862', subjects: 'JSS 3', specialization: 'Physic', email: 'dexter.hart@example.com', gender: 'male' },
  { id: 'tc-9', name: 'دينا قاسم', teacherCode: '265857', subjects: 'JSS 4', specialization: 'Accounting', email: 'deanna.cortez@example.com', gender: 'female' },
  { id: 'tc-10', name: 'جورجيت يونان', teacherCode: '265128', subjects: 'JSS 4', specialization: 'Physic', email: 'georgia.young@example.com', gender: 'female' },
  { id: 'tc-11', name: 'جاكي جرجس', teacherCode: '965828', subjects: 'JSS 5', specialization: 'English', email: 'jackson.graham@example.com', gender: 'male' },
];

/** The values the artboards show, so every teacher page reads the same. */
const TEACHER_PROFILES: Record<string, TeacherProfile> = {};

function buildTeacherProfile(row: TeacherListItem): TeacherProfile {
  const cached = TEACHER_PROFILES[row.id];
  if (cached) return cached;

  const profile: TeacherProfile = {
    id: row.id,
    personal: {
      fullName: row.name,
      birthDate: '16/5/1995',
      gender: row.gender,
      subject: 'عربي',
      nationalId: '5583256342020',
      teacherCode: '33087623252',
      nationality: 'مصري',
      religion: 'مسلم',
      bloodType: 'O+',
      email: 'ahmed@gmail.com',
      phone: '01225363863',
    },
    job: {
      hireDate: '8/6/2015',
      academicRank: 'عضو هيئة تدريس',
      monthlyLeaves: '8',
      extraHour: '50',
      classes: '5',
      baseDay: '500',
      salary: '5500',
      bonus: '5',
      workHours: '8',
      deduction: '200',
      contractEndDate: '9/6/2026',
    },
    academic: {
      qualification: 'بكالوريوس تربية علوم',
      university: 'عين شمس',
      languages: 'لغة انجليزية',
      gpa: 'A+',
      certificates: '3',
      experienceYears: '5',
      certificatesFile: 'الشهادات-المهنية.pdf',
      qualificationFile: 'ملف-المؤهل.pdf',
    },
  };

  TEACHER_PROFILES[row.id] = profile;
  return profile;
}

const EMPLOYEE_ROWS: EmployeeListItem[] = [
  { id: 'emp-1', name: 'سامي عبد الرحمن', employeeCode: '300101', department: 'إدارة شؤون الطلاب', specialization: 'Chemistry', email: 'employee1@example.com', gender: 'male', jobType: 'manager' },
  { id: 'emp-2', name: 'هالة منصور', employeeCode: '300102', department: 'الحسابات', specialization: 'French', email: 'employee2@example.com', gender: 'female', jobType: 'accountant' },
  { id: 'emp-3', name: 'رامي شوقي', employeeCode: '300103', department: 'شؤون الموظفين', specialization: 'Maths', email: 'employee3@example.com', gender: 'male', jobType: 'hr' },
  { id: 'emp-4', name: 'نيفين صابر', employeeCode: '300104', department: 'السكرتارية', specialization: 'English', email: 'employee4@example.com', gender: 'female', jobType: 'affairs' },
  { id: 'emp-5', name: 'طارق العدل', employeeCode: '300105', department: 'المشتريات', specialization: 'Social studies', email: 'employee5@example.com', gender: 'male', jobType: 'affairs' },
  { id: 'emp-6', name: 'مريم فؤاد', employeeCode: '300106', department: 'المكتبة', specialization: 'Geography', email: 'employee6@example.com', gender: 'female', jobType: 'affairs' },
  { id: 'emp-7', name: 'عمرو سليم', employeeCode: '300107', department: 'الأمن والسلامة', specialization: 'Home economics', email: 'employee7@example.com', gender: 'male', jobType: 'affairs' },
  { id: 'emp-8', name: 'سلمى نجيب', employeeCode: '300108', department: 'العلاقات العامة', specialization: 'Physic', email: 'employee8@example.com', gender: 'female', jobType: 'hr' },
  { id: 'emp-9', name: 'حاتم فتحي', employeeCode: '300109', department: 'تكنولوجيا المعلومات', specialization: 'Accounting', email: 'employee9@example.com', gender: 'male', jobType: 'hr' },
  { id: 'emp-10', name: 'إيمان راضي', employeeCode: '300110', department: 'الرعاية الطبية', specialization: 'Physic', email: 'employee10@example.com', gender: 'female', jobType: 'accountant' },
  { id: 'emp-11', name: 'شريف كامل', employeeCode: '300111', department: 'النقل المدرسي', specialization: 'English', email: 'employee11@example.com', gender: 'male', jobType: 'manager' },
];

/** The values the artboards show, so every employee page reads the same. */
const EMPLOYEE_PROFILES: Record<string, EmployeeProfile> = {};

const EMPLOYEE_PERMISSIONS: Record<string, Record<string, { edit: boolean; view: boolean }>> = {};

function buildPermissions(row: EmployeeListItem): EmployeePermissions {
  const stored = EMPLOYEE_PERMISSIONS[row.id];
  const grants = {} as EmployeePermissions['grants'];
  for (const key of EMPLOYEE_PERMISSION_KEYS) {
    grants[key] = stored?.[key] ?? { edit: false, view: false };
  }
  return {
    employeeId: row.id,
    employeeName: row.name,
    jobTitle: row.department,
    grants,
  };
}

function jobTypeForDepartment(department: string): EmployeeJobType {
  if (department.includes('الموظفين') || department.includes('العلاقات')) return 'hr';
  if (department.includes('الحسابات')) return 'accountant';
  if (department.includes('إدارة')) return 'manager';
  return 'affairs';
}

function buildEmployeeProfile(row: EmployeeListItem): EmployeeProfile {
  const cached = EMPLOYEE_PROFILES[row.id];
  if (cached) return cached;

  // Every value is derived from the roster row, so a profile always belongs to
  // the person the list shows: same name, email, department and employee code.
  const index = Number(row.employeeCode.slice(-2)) - 1;
  const birthDay = (index % 27) + 1;
  const birthMonth = (index % 11) + 1;
  const birthYear = 1984 + (index % 12);

  const profile: EmployeeProfile = {
    id: row.id,
    personal: {
      fullName: row.name,
      birthDate: `${birthDay}/${birthMonth}/${birthYear}`,
      gender: row.gender,
      department: row.department,
      nationalId: `5583256${String(34020 + index).padStart(6, '0')}`,
      employeeCode: row.employeeCode,
      nationality: 'مصري',
      religion: index % 5 === 4 ? 'مسيحي' : 'مسلم',
      bloodType: ['O+', 'A+', 'B+', 'AB+', 'O-'][index % 5],
      email: row.email,
      phone: `0122536${String(3800 + index)}`,
    },
    job: {
      hireDate: `${(index % 27) + 1}/9/${2012 + (index % 10)}`,
      academicRank: index % 3 === 0 ? 'عضو هيئة تدريس' : 'إداري',
      monthlyLeaves: String(6 + (index % 5)),
      extraHour: String(40 + index * 5),
      classes: String(3 + (index % 4)),
      baseDay: String(450 + index * 10),
      salary: String(5200 + index * 120),
      bonus: String(3 + (index % 5)),
      workHours: String(6 + (index % 3)),
      deduction: String(150 + index * 10),
      contractEndDate: `${(index % 27) + 1}/9/${2026 + (index % 3)}`,
    },
    academic: {
      qualification: index % 2 === 0 ? 'بكالوريوس تربية علوم' : 'بكالوريوس إدارة أعمال',
      university: ['عين شمس', 'القاهرة', 'حلوان', 'الإسكندرية'][index % 4],
      languages: index % 2 === 0 ? 'لغة انجليزية' : 'لغة فرنسية',
      gpa: ['A+', 'A', 'B+', 'A-'][index % 4],
      certificates: String(1 + (index % 4)),
      experienceYears: String(2 + (index % 9)),
      certificatesFile: 'الشهادات-المهنية.pdf',
      qualificationFile: 'ملف-المؤهل.pdf',
    },
  };

  EMPLOYEE_PROFILES[row.id] = profile;
  return profile;
}


/** الجدول الدراسي: the four teaching periods the grid is built from. */
// 49-minute lessons: 08:00-08:49, then the break, then 09:00-09:49 and on.
const SCHEDULE_PERIODS: SchedulePeriod[] = [
  { id: 'p1', order: 1, time: '08:00', startsAt: '08:00', endsAt: '08:49' },
  { id: 'p2', order: 2, time: '09:00', startsAt: '09:00', endsAt: '09:49' },
  { id: 'p3', order: 3, time: '09:50', startsAt: '09:50', endsAt: '10:39' },
  { id: 'p4', order: 4, time: '10:40', startsAt: '10:40', endsAt: '11:29' },
];

const SCHEDULE_LESSONS: ScheduleLesson[] = [
  { id: 'ls-1', day: 'saturday', periodId: 'p1', stage: 'المرحلة الإعدادية', grade: 'الأول الإعدادي', subject: 'الرياضيات', teacher: 'محمد علي', className: 'فصل 1' },
  { id: 'ls-2', day: 'saturday', periodId: 'p2', stage: 'المرحلة الإعدادية', grade: 'الأول الإعدادي', subject: 'اللغة العربية', teacher: 'سامي عبد الرحمن', className: 'فصل 1' },
  { id: 'ls-3', day: 'sunday', periodId: 'p1', stage: 'المرحلة الإعدادية', grade: 'الثاني الإعدادي', subject: 'العلوم', teacher: 'هالة منصور', className: 'فصل 2' },
  { id: 'ls-4', day: 'sunday', periodId: 'p3', stage: 'المرحلة الثانوية', grade: 'الأول الثانوي', subject: 'الحاسب الالى', teacher: 'رانيا شوقي', className: 'فصل 2' },
  { id: 'ls-5', day: 'monday', periodId: 'p2', stage: 'المرحلة الثانوية', grade: 'الثاني الثانوي', subject: 'الدين', teacher: 'مدحت علي', className: 'فصل 1' },
  { id: 'ls-6', day: 'tuesday', periodId: 'p4', stage: 'المرحلة الإعدادية', grade: 'الثالث الإعدادي', subject: 'لغة فرنسية', teacher: 'محمد علي', className: 'فصل 3' },
  { id: 'ls-7', day: 'wednesday', periodId: 'p1', stage: 'المرحلة الإعدادية', grade: 'الثاني الإعدادي', subject: 'مهارات مهنية', teacher: 'هالة منصور', className: 'فصل 3' },
  { id: 'ls-8', day: 'thursday', periodId: 'p2', stage: 'المرحلة الثانوية', grade: 'الثالث الثانوي', subject: 'الرياضيات', teacher: 'سامي عبد الرحمن', className: 'فصل 2' },
];

/**
 * حصص اليوم runs on the same 50-minute cadence the grid's period times follow, so the
 * clock is derived from the lesson order instead of being retyped on every row.
 */
const periodClock = (order: number): string => {
  const minutes = 8 * 60 + (order - 1) * 50;
  const hours24 = Math.floor(minutes / 60);
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const suffix = hours24 < 12 ? 'AM' : 'PM';
  return `${String(hours12).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')} ${suffix}`;
};

const DAY_LESSONS: DayLesson[] = [
  { id: 'dl-1', subject: 'الرياضيات', period: 'الحصة الأولى', time: periodClock(1) },
  { id: 'dl-2', subject: 'اللغة العربية', period: 'الحصة الثانية', time: periodClock(2) },
  { id: 'dl-3', subject: 'الدين', period: 'الحصة الثالثة', time: periodClock(3) },
  { id: 'dl-4', subject: 'الحاسب الآلي', period: 'الحصة الرابعة', time: periodClock(4) },
  { id: 'dl-5', subject: 'العلوم', period: 'الحصة الخامسة', time: periodClock(5) },
  { id: 'dl-6', subject: 'مهارات مهنية', period: 'الحصة السادسة', time: periodClock(6) },
  { id: 'dl-7', subject: 'لغة فرنسية', period: 'الحصة السابعة', time: periodClock(7) },
];

const ADMIN_PROFILE: AdminProfile = {
  fullName: 'Ahmed Ali',
  username: 'Ahmed Ali',
  nationalId: 'zzd33#44',
  email: 'Ahmed.Ali@gmail.com',
  birthDate: '1987-08-20',
  phone: '01527498657',
  address: 'القاهرة ، مصر',
  country: 'مصر',
  role: 'المدير',
  avatarUrl: '/images/avatar-admin.jpg',
  languages: [
    { code: 'ar', label: 'عرب', active: true },
    { code: 'en', label: 'English', active: false },
  ],
};

const EXAM_ENTRIES: ExamEntry[] = [
  { id: 'ex-1', kind: 'exam', day: 'saturday', periodId: 'p1', stage: 'المرحلة الإعدادية', grade: 'الأول الإعدادي', subject: 'الرياضيات', className: 'فصل 1', invigilator: 'محمد علي', startsAt: '08:00', endsAt: '08:49' },
  { id: 'ex-2', kind: 'revision', day: 'sunday', periodId: 'p2', stage: 'المرحلة الإعدادية', grade: 'الثاني الإعدادي', subject: 'اللغة العربية', className: 'فصل 2', invigilator: 'سامي عبد الرحمن', startsAt: '09:00', endsAt: '09:49' },
  { id: 'ex-3', kind: 'exam', day: 'monday', periodId: 'p3', stage: 'المرحلة الثانوية', grade: 'الأول الثانوي', subject: 'العلوم', className: 'فصل 1', invigilator: 'هالة منصور', startsAt: '09:50', endsAt: '10:39' },
  { id: 'ex-4', kind: 'revision', day: 'tuesday', periodId: 'p1', stage: 'المرحلة الإعدادية', grade: 'الثالث الإعدادي', subject: 'الحاسب الآلي', className: 'فصل 3', invigilator: 'رانيا شوقي', startsAt: '08:00', endsAt: '08:49' },
  { id: 'ex-5', kind: 'exam', day: 'wednesday', periodId: 'p4', stage: 'المرحلة الثانوية', grade: 'الثاني الثانوي', subject: 'الدين', className: 'فصل 2', invigilator: 'مدحت علي', startsAt: '10:40', endsAt: '11:29' },
  { id: 'ex-6', kind: 'exam', day: 'thursday', periodId: 'p2', stage: 'المرحلة الثانوية', grade: 'الثالث الثانوي', subject: 'لغة فرنسية', className: 'فصل 3', invigilator: 'محمد علي', startsAt: '09:00', endsAt: '09:49' },
];

const DAY_EXAMS: DayExam[] = [
  { id: 'de-1', kind: 'exam', subject: 'الرياضيات', className: 'فصل 1', time: '08:00 - 08:49' },
  { id: 'de-2', kind: 'revision', subject: 'اللغة العربية', className: 'فصل 2', time: '09:00 - 09:49' },
  { id: 'de-3', kind: 'exam', subject: 'العلوم', className: 'فصل 1', time: '09:50 - 10:39' },
  { id: 'de-4', kind: 'revision', subject: 'الحاسب الآلي', className: 'فصل 3', time: '10:40 - 11:29' },
];

// Each stage owns its grades, so the grade list follows the picked stage.
const STAGE_GRADES: Record<string, string[]> = {
  'المرحلة الإعدادية': ['الأول الإعدادي', 'الثاني الإعدادي', 'الثالث الإعدادي'],
  'المرحلة الثانوية': ['الأول الثانوي', 'الثاني الثانوي', 'الثالث الثانوي'],
};

const SCHEDULE_FILTERS = {
  stages: Object.keys(STAGE_GRADES),
  grades: Object.values(STAGE_GRADES).flat(),
  gradesByStage: STAGE_GRADES,
  classes: ['فصل 1', 'فصل 2', 'فصل 3', 'فصل 4', 'فصل 5', 'فصل 6'],
  subjects: ['الرياضيات', 'اللغة العربية', 'العلوم', 'الحاسب الآلي', 'اللغة الفرنسية', 'اللغة الإنجليزية'],
  periods: SCHEDULE_PERIODS.map((period) => `الحصة ${period.order} (${period.startsAt})`),
  teachers: ['محمد علي', 'سامي عبد الرحمن', 'مدحت علي', 'هالة منصور', 'رانيا شوقي'],
};

/**
 * The timetable and the exams board are stored in the browser, not only in this
 * module: a locale switch or a reload must not take back what he just added.
 */
const BOARD_STORE_KEY = 'erp-board-store-v1';

function readBoardStore() {
  if (typeof window === 'undefined') return;

  try {
    const raw = window.localStorage.getItem(BOARD_STORE_KEY);
    if (!raw) return;
    const stored = JSON.parse(raw) as { lessons?: ScheduleLesson[]; exams?: ExamEntry[] };
    if (stored.lessons) SCHEDULE_LESSONS.splice(0, SCHEDULE_LESSONS.length, ...stored.lessons);
    if (stored.exams) EXAM_ENTRIES.splice(0, EXAM_ENTRIES.length, ...stored.exams);
  } catch {
    window.localStorage.removeItem(BOARD_STORE_KEY);
  }
}

function writeBoardStore() {
  if (typeof window === 'undefined') return;

  window.localStorage.setItem(
    BOARD_STORE_KEY,
    JSON.stringify({ lessons: SCHEDULE_LESSONS, exams: EXAM_ENTRIES })
  );
}

readBoardStore();

const SCHEDULE_DAYS: ScheduleDayKey[] = [
  'saturday',
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
];

const notifications = [
  { id: 'nt-1', title: 'طلب اجتماع جديد', body: 'ولي أمر الطالب احمد محمد خالد طلب اجتماعاً', createdAt: '2026-10-01 09:12', isRead: false },
  { id: 'nt-2', title: 'تم قبول طلب التقديم', body: 'تم قبول طلب تقديم الطالبة ملك مصطفى', createdAt: '2026-09-30 14:40', isRead: false },
  { id: 'nt-3', title: 'تحديث الجدول الدراسي', body: 'تم تحديث جدول الحصص للصف الثاني الإعدادي', createdAt: '2026-09-29 08:05', isRead: true },
];



const meetingRequests: MeetingRequest[] = [
  {
    id: 'mr-1',
    requesterName: 'محمد خالد السيد',
    requesterRole: 'ولي أمر',
    grade: 'الثاني الإعدادي',
    time: '1:00م-2:00م',
    studentName: 'احمد محمد خالد',
    date: 'الأحد 1 أكتوبر',
    reason: 'مناقشة مستوى الطالب الأكاديمي وتحسينه',
    status: 'pending',
    isNew: true,
  },
  {
    id: 'mr-2',
    requesterName: 'سارة إبراهيم',
    requesterRole: 'ولي أمر',
    grade: 'الرابع الابتدائي',
    time: '10:00ص-11:00ص',
    studentName: 'يوسف إبراهيم',
    date: 'الاثنين 2 أكتوبر',
    reason: 'متابعة الحضور والغياب خلال الشهر الماضي',
    status: 'pending',
    isNew: true,
  },
  {
    id: 'mr-3',
    requesterName: 'هالة مصطفى',
    requesterRole: 'ولي أمر',
    grade: 'الأول الثانوي',
    time: '12:00م-1:00م',
    studentName: 'ملك مصطفى',
    date: 'الثلاثاء 3 أكتوبر',
    reason: 'طلب تحويل الطالبة إلى فصل آخر',
    status: 'pending',
    isNew: false,
  },
];



function errorResponse(
  status: number,
  code: string,
  message: string,
  fieldErrors: Record<string, string> = {}
) {
  const body: ApiErrorBody = { error: { code, message, fieldErrors } };
  return HttpResponse.json(body, { status });
}

function toSession(user: (typeof MOCK_USERS)[number]): AuthSession {
  return {
    token: `mock-token-${user.id}`,
    user: {
      id: user.id,
      name: user.name,
      role: user.role,
      schoolId: user.schoolId,
      isOnboarded: user.isOnboarded,
    },
  };
}

function buildStudentProfile(row: StudentListItem): StudentProfile {
  return {
    id: row.id,
    fullName: row.name,
    birthDate: '16/5/2007',
    gender: row.gender,
    email: row.email,
    nationalId: '5583256342020',
    studentCode: row.studentCode,
    schoolCode: '204578',
    egyptianNumber: '546578',
    religion: 'مسلمة',
    address: 'السعودية - الاسكندرية',
    educationLevel: row.grade,
    nationality: 'مصرية',
    father: {
      name: 'أحمد محمد الشهري',
      email: 'ahmed@gmail.com',
      nationalId: '5583256438200',
      phone: '01200000145',
      nationality: 'مصرية',
      relation: 'مستفيد',
    },
    mother: {
      name: 'رحاب أحمد عبدالله',
      email: 'ahmed@gmail.com',
      nationalId: '5583256438200',
      phone: '01200000145',
      nationality: 'مصرية',
    },
    health: {
      weight: '40 KG',
      height: '160 CM',
      chronicIllness: 'لا',
      dailyMedication: 'لا يوجد',
      bloodType: 'O+',
      allergy: 'لا يوجد',
      hospital: 'الرازي',
      doctorName: '/ د/ عبدالله محمد',
      doctorPhone: '01200000145',
    },
    academic: {
      subjectsAndGrades: '',
      percentage: '',
      level: '',
      studyYears: '',
    },
  };
}

const ENROLLMENTS: Record<string, Enrollment> = {};

function buildEnrollment(row: StudentListItem): Enrollment {
  const cached = ENROLLMENTS[row.id];
  if (cached) return cached;

  const enrollment: Enrollment = {
    studentId: row.id,
    studentName: row.name,
    grade: row.grade,
    status: row.enrollmentStatus,
    history: [
      {
        id: `${row.id}-enr-1`,
        grade: row.grade,
        year: '2024 / 2025',
        status: row.enrollmentStatus,
        absenceDays: 4,
      },
    ],
    summary: {
      enrollmentNumber: '20250847',
      type: 'تحويل',
      officer: 'سارة أحمد',
      status: row.enrollmentStatus,
      date: '1 سبتمبر 2024',
    },
    exceptions: {
      deviceDiscount: '10%',
      excellenceDiscount: '5%',
      exemptions: 'لا توجد إعفاءات مطبقة',
      suspension: 'القيد نشط - لا توجد عمليات تعليق',
      notes: 'الطالب محول من مدرسة النور الاعدادية، يحتاج متابعة خاصة للتأقلم مع النظام الجديد',
    },
    track: {
      joinYear: '2022',
      currentYear: '2024 / 2025',
      currentGrade: 'الصف الاول الاعدادي',
      graduationYear: '2028',
      remainingYears: '4 سنوات',
    },
    fees: {
      total: 12000,
      paid: 8000,
      remaining: 4000,
      paymentStatus: 'partial',
      lastPaymentDate: '1 نوفمبر 2025',
      nextDueDate: '15 يناير 2026',
    },
  };

  ENROLLMENTS[row.id] = enrollment;
  return enrollment;
}

function setEnrollmentStatus(enrollment: Enrollment, status: Enrollment['status']) {
  enrollment.status = status;
  enrollment.summary.status = status;
  enrollment.history = enrollment.history.map((row) => ({ ...row, status }));
  enrollment.exceptions.suspension =
    status === 'suspended' ? 'القيد موقوف - تم إيقاف القيد' : 'القيد نشط - لا توجد عمليات تعليق';
}

export const handlers = [
  http.get('/api/health', () => HttpResponse.json({ status: 'ok' })),

  http.post('/api/auth/login', async ({ request }) => {
    await delay(500);
    const { phone, password } = (await request.json()) as {
      phone: string;
      password: string;
    };
    const user = MOCK_USERS.find((candidate) => candidate.phone === phone);
    if (!user || user.passwordHash !== (await hashPassword(password))) {
      return errorResponse(
        401,
        'INVALID_CREDENTIALS',
        'Phone number or password is incorrect'
      );
    }
    return HttpResponse.json({ data: toSession(user) });
  }),

  http.post('/api/auth/signup', async ({ request }) => {
    await delay(500);
    const body = (await request.json()) as {
      phone: string;
      password: string;
      confirmPassword: string;
    };
    if (MOCK_USERS.some((candidate) => candidate.phone === body.phone)) {
      return errorResponse(409, 'PHONE_EXISTS', 'This phone number is already registered', {
        phone: 'This phone number is already registered',
      });
    }
    const created = {
      id: `usr-${MOCK_USERS.length + 1}`,
      name: 'حساب جديد',
      role: 'admin' as const,
      phone: body.phone,
      passwordHash: await hashPassword(body.password),
      schoolId: 'sch-1',
      isOnboarded: false,
    };
    MOCK_USERS.push(created);
    return HttpResponse.json({ data: toSession(created) }, { status: 201 });
  }),

  http.post('/api/auth/forgot-password', async ({ request }) => {
    await delay(500);
    const { phone } = (await request.json()) as { phone: string };
    const user = MOCK_USERS.find((candidate) => candidate.phone === phone);
    if (!user) {
      return errorResponse(404, 'PHONE_NOT_FOUND', 'No account is registered with this phone number', {
        phone: 'No account is registered with this phone number',
      });
    }
    return HttpResponse.json({ data: { ok: true } });
  }),

  http.post('/api/auth/verify-code', async ({ request }) => {
    await delay(500);
    const { phone, code } = (await request.json()) as { phone: string; code: string };
    if (code !== VALID_RESET_CODE) {
      return errorResponse(400, 'INVALID_CODE', 'The verification code is incorrect');
    }
    return HttpResponse.json({
      data: { resetToken: `reset-${phone}`, expiresIn: 300 },
    });
  }),

  http.post('/api/auth/reset-password', async ({ request }) => {
    await delay(500);
    const { phone, newPassword } = (await request.json()) as {
      phone: string;
      newPassword: string;
    };
    const user = MOCK_USERS.find((candidate) => candidate.phone === phone);
    if (!user) {
      return errorResponse(404, 'PHONE_NOT_FOUND', 'No account is registered with this phone number');
    }
    user.passwordHash = await hashPassword(newPassword);
    return HttpResponse.json({ data: { ok: true } });
  }),

  http.get('/api/auth/session', async () => {
    await delay(200);
    return HttpResponse.json({ data: null });
  }),

  http.post('/api/auth/logout', async () => {
    await delay(200);
    return HttpResponse.json({ data: { ok: true } });
  }),

  http.post('/api/auth/school-onboarding', async ({ request }) => {
    await delay(600);
    const body = (await request.json()) as { buildings?: unknown[] };
    if (!body.buildings || body.buildings.length === 0) {
      return errorResponse(400, 'VALIDATION_ERROR', 'At least one building is required', {
        buildings: 'At least one building is required',
      });
    }
    return HttpResponse.json({ data: { ok: true } });
  }),

  http.get('/api/dashboard/stats', async () => {
    await delay(400);
    // Typed against DashboardStats so a renamed key fails the build instead of the page.
    const stats: DashboardStats = {
      meetingRequests: 48,
      totalStudents: 3764,
      earnings: { amount: 60000, changePercent: 12.5 },
      weeklyActivity: [
        { day: 'sat', maleCount: 320, femaleCount: 280 },
        { day: 'sun', maleCount: 410, femaleCount: 350 },
        { day: 'mon', maleCount: 380, femaleCount: 300 },
        { day: 'tue', maleCount: 450, femaleCount: 390 },
        { day: 'wed', maleCount: 420, femaleCount: 360 },
        { day: 'thu', maleCount: 300, femaleCount: 260 },
      ],
      staffPerformance: { percent: 75, count: 421 },
      teacherEngagement: { percent: 68, count: 560 },
    };
    return HttpResponse.json({ data: stats });
  }),

  http.get('/api/dashboard/meeting-requests', async () => {
    await delay(400);
    return HttpResponse.json({ data: meetingRequests });
  }),

  http.patch('/api/dashboard/meeting-requests/:id', async ({ params, request }) => {
    await delay(300);
    const { status } = (await request.json()) as { status: 'pending' | 'accepted' | 'rejected' };
    const target = meetingRequests.find((item) => item.id === params.id);
    if (!target) {
      return errorResponse(404, 'NOT_FOUND', 'Meeting request not found');
    }
    target.status = status;
    target.isNew = false;
    return HttpResponse.json({ data: target });
  }),

  http.get('/api/dashboard/notifications', async () => {
    await delay(300);
    return HttpResponse.json({ data: notifications });
  }),

  http.patch('/api/dashboard/notifications/:id', async ({ params }) => {
    await delay(200);
    const target = notifications.find((item) => item.id === params.id);
    if (!target) {
      return errorResponse(404, 'NOT_FOUND', 'Notification not found');
    }
    target.isRead = true;
    return HttpResponse.json({ data: target });
  }),

  http.post('/api/dashboard/notifications', async ({ request }) => {
    await delay(400);
    const payload = (await request.json()) as { title?: string; body?: string };
    if (!payload.title || !payload.body) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Title and body are required');
    }
    notifications.unshift({
      id: `nt-${notifications.length + 1}`,
      title: payload.title,
      body: payload.body,
      createdAt: '2026-10-01 10:00',
      isRead: true,
    });
    return HttpResponse.json({ data: { ok: true } }, { status: 201 });
  }),

  http.get('/api/students', async ({ request }) => {
    await delay(400);
    const url = new URL(request.url);
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
    const stage = url.searchParams.get('stage') ?? '';
    const page = Number(url.searchParams.get('page') ?? '1');
    const pageSize = Number(url.searchParams.get('pageSize') ?? '100');

    let rows = STUDENT_ROWS;
    if (search) {
      rows = rows.filter(
        (row) =>
          row.name.toLowerCase().includes(search) ||
          row.studentCode.includes(search) ||
          row.email.toLowerCase().includes(search)
      );
    }
    if (stage) {
      const label = STUDENT_STAGES[stage];
      if (label) rows = rows.filter((row) => row.grade.includes(label));
    }

    const total = rows.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;

    return HttpResponse.json({
      data: {
        items: rows.slice(start, start + pageSize),
        total,
        page,
        pageSize,
        totalPages,
      },
    });
  }),

  http.get('/api/students/:id', async ({ params }) => {
    await delay(300);
    const row = STUDENT_ROWS.find((item) => item.id === params.id);
    if (!row) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    return HttpResponse.json({ data: buildStudentProfile(row) });
  }),

  http.patch('/api/students/:id', async ({ params, request }) => {
    await delay(400);
    const row = STUDENT_ROWS.find((item) => item.id === params.id);
    if (!row) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    const input = (await request.json()) as UpdateStudentInput;
    const current = buildStudentProfile(row);
    const student = input.student;
    const studentPatch = student
      ? {
          ...(student.name !== undefined ? { fullName: student.name } : {}),
          ...(student.birthDate !== undefined ? { birthDate: student.birthDate } : {}),
          ...(student.gender !== undefined ? { gender: student.gender } : {}),
          ...(student.email !== undefined ? { email: student.email } : {}),
          ...(student.nationalId !== undefined ? { nationalId: student.nationalId } : {}),
          ...(student.studentCode !== undefined ? { studentCode: student.studentCode } : {}),
          ...(student.schoolCode !== undefined ? { schoolCode: student.schoolCode } : {}),
          ...(student.egyptianNumber !== undefined
            ? { egyptianNumber: student.egyptianNumber }
            : {}),
          ...(student.religion !== undefined ? { religion: student.religion } : {}),
          ...(student.address !== undefined ? { address: student.address } : {}),
          ...(student.educationLevel !== undefined
            ? { educationLevel: student.educationLevel }
            : {}),
          ...(student.nationality !== undefined ? { nationality: student.nationality } : {}),
        }
      : {};

    const next: StudentProfile = {
      ...current,
      ...studentPatch,
      father: { ...current.father, ...(input.father ?? {}) },
      mother: { ...current.mother, ...(input.mother ?? {}) },
      health: { ...current.health, ...(input.health ?? {}) },
    };

    if (student?.name) row.name = student.name;
    if (student?.email) row.email = student.email;
    if (student?.studentCode) row.studentCode = student.studentCode;
    if (student?.educationLevel) row.grade = student.educationLevel;

    return HttpResponse.json({ data: next });
  }),

  http.post('/api/students', async ({ request }) => {
    await delay(500);
    const payload = (await request.json()) as {
      name?: string;
      nationalId?: string;
      email?: string;
      studentCode?: string;
      gender?: 'male' | 'female';
      educationLevel?: string;
    };

    if (!payload.name || !payload.nationalId || !payload.email || !payload.studentCode) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Missing required student fields');
    }

    return HttpResponse.json(
      {
        data: {
          id: `st-${Date.now()}`,
          name: payload.name,
          gender: payload.gender ?? 'male',
          studentCode: payload.studentCode,
          email: payload.email,
          nationalId: payload.nationalId,
          educationLevel: payload.educationLevel ?? 'primary',
        },
      },
      { status: 201 }
    );
  }),

  http.get('/api/students/:id/enrollment', async ({ params }) => {
    await delay(300);
    const row = STUDENT_ROWS.find((item) => item.id === params.id);
    if (!row) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    return HttpResponse.json({ data: buildEnrollment(row) });
  }),

  http.patch('/api/students/:id/enrollment', async ({ params, request }) => {
    await delay(400);
    const row = STUDENT_ROWS.find((item) => item.id === params.id);
    if (!row) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    const input = (await request.json()) as UpdateEnrollmentInput;
    const enrollment = buildEnrollment(row);

    if (input.record) {
      const grade = input.record.grade ?? row.grade;
      const year = input.record.year ?? enrollment.track.currentYear;
      row.grade = grade;
      enrollment.grade = grade;
      enrollment.history = enrollment.history.map((item, index) =>
        index === 0 ? { ...item, grade, year } : item
      );
    }
    if (input.summary) {
      enrollment.summary = { ...enrollment.summary, ...input.summary };
    }
    if (input.exceptions) {
      enrollment.exceptions = { ...enrollment.exceptions, ...input.exceptions };
    }
    if (input.track) {
      enrollment.track = { ...enrollment.track, ...input.track };
    }

    return HttpResponse.json({ data: enrollment });
  }),

  http.post('/api/students/:id/enrollment/stop', async ({ params }) => {
    await delay(400);
    const row = STUDENT_ROWS.find((item) => item.id === params.id);
    if (!row) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    const enrollment = buildEnrollment(row);
    setEnrollmentStatus(enrollment, 'suspended');
    row.enrollmentStatus = 'suspended';

    return HttpResponse.json({ data: enrollment });
  }),

  http.post('/api/students/:id/notices', async ({ params, request }) => {
    await delay(400);
    const row = STUDENT_ROWS.find((item) => item.id === params.id);
    if (!row) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    const payload = (await request.json()) as { message?: string };
    if (!payload.message?.trim()) {
      return errorResponse(400, 'VALIDATION_ERROR', 'A message is required');
    }

    return HttpResponse.json({ data: { ok: true } }, { status: 201 });
  }),

  http.post('/api/students/import', async ({ request }) => {
    await delay(600);
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return errorResponse(400, 'VALIDATION_ERROR', 'A file is required');
    }
    return HttpResponse.json({ data: { imported: 12 } });
  }),

  http.get('/api/teachers', async ({ request }) => {
    await delay(400);
    const url = new URL(request.url);
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
    const page = Number(url.searchParams.get('page') ?? '1');
    const pageSize = Number(url.searchParams.get('pageSize') ?? '100');

    let rows = TEACHER_ROWS;
    if (search) {
      rows = rows.filter(
        (row) =>
          row.name.toLowerCase().includes(search) ||
          row.teacherCode.includes(search) ||
          row.email.toLowerCase().includes(search)
      );
    }

    const total = rows.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;

    return HttpResponse.json({
      data: {
        items: rows.slice(start, start + pageSize),
        total,
        page,
        pageSize,
        totalPages,
      },
    });
  }),

  http.get('/api/teachers/:id', async ({ params }) => {
    await delay(300);
    const row = TEACHER_ROWS.find((item) => item.id === params.id);
    if (!row) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    return HttpResponse.json({ data: buildTeacherProfile(row) });
  }),

  http.post('/api/teachers', async ({ request }) => {
    await delay(400);
    const payload = (await request.json()) as CreateTeacherPayload;
    if (!payload.personal?.fullName?.trim()) {
      return errorResponse(400, 'VALIDATION_ERROR', 'A teacher name is required');
    }

    const row: TeacherListItem = {
      id: `tc-${TEACHER_ROWS.length + 1}`,
      name: payload.personal.fullName.trim(),
      teacherCode: payload.personal.teacherCode,
      subjects: payload.personal.subject,
      specialization: payload.academic.qualification,
      email: payload.personal.email,
      gender: payload.personal.gender,
    };

    TEACHER_ROWS.unshift(row);
    TEACHER_PROFILES[row.id] = { id: row.id, ...payload };

    return HttpResponse.json({ data: TEACHER_PROFILES[row.id] }, { status: 201 });
  }),

  http.patch('/api/teachers/:id', async ({ params, request }) => {
    await delay(400);
    const row = TEACHER_ROWS.find((item) => item.id === params.id);
    if (!row) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    const input = (await request.json()) as UpdateTeacherInput;
    const current = buildTeacherProfile(row);
    const next: TeacherProfile = {
      ...current,
      personal: { ...current.personal, ...input.personal },
      job: { ...current.job, ...input.job },
      academic: { ...current.academic, ...input.academic },
    };

    TEACHER_PROFILES[row.id] = next;
    row.name = next.personal.fullName;
    row.teacherCode = next.personal.teacherCode;
    row.email = next.personal.email;
    row.subjects = next.personal.subject;

    return HttpResponse.json({ data: next });
  }),

  http.post('/api/teachers/notices', async ({ request }) => {
    await delay(400);
    const payload = (await request.json()) as { message?: string };
    if (!payload.message?.trim()) {
      return errorResponse(400, 'VALIDATION_ERROR', 'A message is required');
    }

    return HttpResponse.json({ data: { ok: true } }, { status: 201 });
  }),

  http.get('/api/schedule', async () => {
    await delay(400);
    const payload: Schedule = {
      periods: SCHEDULE_PERIODS,
      lessons: SCHEDULE_LESSONS,
      dayLessons: DAY_LESSONS,
      filters: SCHEDULE_FILTERS,
    };
    return HttpResponse.json({ data: payload });
  }),

  http.post('/api/schedule/lessons', async ({ request }) => {
    await delay(400);
    const body = (await request.json()) as Partial<CreateLessonInput>;
    const fields: Record<string, string> = {};

    if (!body.className?.trim()) fields.className = 'Required';
    if (!body.subject?.trim()) fields.subject = 'Required';
    if (!body.period?.trim()) fields.period = 'Required';
    if (!body.teacher?.trim()) fields.teacher = 'Required';
    if (!body.day || !SCHEDULE_DAYS.includes(body.day)) fields.day = 'Unknown day';
    if (!body.periodId || !SCHEDULE_PERIODS.some((period) => period.id === body.periodId)) {
      fields.periodId = 'Unknown period';
    }

    if (Object.keys(fields).length > 0) {
      return errorResponse(422, 'INVALID_LESSON', 'The lesson is incomplete', fields);
    }

    const lesson: ScheduleLesson = {
      id: `ls-${SCHEDULE_LESSONS.length + 1}`,
      day: body.day as ScheduleDayKey,
      periodId: body.periodId as string,
      stage: body.stage?.trim() || SCHEDULE_FILTERS.stages[0],
      grade: body.grade?.trim() || SCHEDULE_FILTERS.grades[0],
      subject: body.subject!.trim(),
      teacher: body.teacher!.trim(),
      className: body.className!.trim(),
    };
    SCHEDULE_LESSONS.push(lesson);
    writeBoardStore();

    return HttpResponse.json({ data: lesson }, { status: 201 });
  }),

  http.put('/api/schedule/lessons/:id', async ({ request, params }) => {
    await delay(300);
    const index = SCHEDULE_LESSONS.findIndex((lesson) => lesson.id === params.id);
    if (index === -1) return errorResponse(404, 'NOT_FOUND', 'Unknown lesson');

    const body = (await request.json()) as Partial<ScheduleLesson>;
    SCHEDULE_LESSONS[index] = { ...SCHEDULE_LESSONS[index], ...body, id: SCHEDULE_LESSONS[index].id };
    writeBoardStore();
    return HttpResponse.json({ data: SCHEDULE_LESSONS[index] });
  }),

  http.delete('/api/schedule/lessons/:id', async ({ params }) => {
    await delay(300);
    const index = SCHEDULE_LESSONS.findIndex((lesson) => lesson.id === params.id);
    if (index === -1) return errorResponse(404, 'NOT_FOUND', 'Unknown lesson');
    SCHEDULE_LESSONS.splice(index, 1);
    writeBoardStore();
    return HttpResponse.json({ data: { ok: true } });
  }),

  http.put('/api/exams/:id', async ({ request, params }) => {
    await delay(300);
    const index = EXAM_ENTRIES.findIndex((exam) => exam.id === params.id);
    if (index === -1) return errorResponse(404, 'NOT_FOUND', 'Unknown exam');

    const body = (await request.json()) as Partial<ExamEntry>;
    EXAM_ENTRIES[index] = { ...EXAM_ENTRIES[index], ...body, id: EXAM_ENTRIES[index].id };
    writeBoardStore();
    return HttpResponse.json({ data: EXAM_ENTRIES[index] });
  }),

  http.delete('/api/exams/:id', async ({ params }) => {
    await delay(300);
    const index = EXAM_ENTRIES.findIndex((exam) => exam.id === params.id);
    if (index === -1) return errorResponse(404, 'NOT_FOUND', 'Unknown exam');
    EXAM_ENTRIES.splice(index, 1);
    writeBoardStore();
    return HttpResponse.json({ data: { ok: true } });
  }),

  http.get('/api/employees', async ({ request }) => {
    const url = new URL(request.url);
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
    const jobType = url.searchParams.get('jobType') ?? '';
    const page = Number(url.searchParams.get('page') ?? 1);
    const pageSize = Number(url.searchParams.get('pageSize') ?? 10);

    const jobTypeCounts = EMPLOYEE_JOB_TYPES.reduce(
      (counts, type) => ({ ...counts, [type]: EMPLOYEE_ROWS.filter((row) => row.jobType === type).length }),
      {} as Record<string, number>
    );

    let rows = EMPLOYEE_ROWS;
    if (jobType) rows = rows.filter((row) => row.jobType === jobType);
    if (search) {
      rows = rows.filter((row) =>
        [row.name, row.employeeCode, row.department, row.specialization, row.email].some((value) =>
          value.toLowerCase().includes(search)
        )
      );
    }

    const total = rows.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (Math.min(page, totalPages) - 1) * pageSize;

    return HttpResponse.json<ApiEnvelope<PaginatedEmployees>>({
      data: {
        items: rows.slice(start, start + pageSize),
        jobTypeCounts,
        total,
        page: Math.min(page, totalPages),
        pageSize,
        totalPages,
      },
    });
  }),

  http.get('/api/employees/:id/permissions', async ({ params }) => {
    await delay(250);
    const row = EMPLOYEE_ROWS.find((item) => item.id === params.id);
    if (!row) return errorResponse(404, 'NOT_FOUND', 'Employee not found');

    return HttpResponse.json<ApiEnvelope<EmployeePermissions>>({ data: buildPermissions(row) });
  }),

  http.patch('/api/employees/:id/permissions', async ({ params, request }) => {
    await delay(300);
    const row = EMPLOYEE_ROWS.find((item) => item.id === params.id);
    if (!row) return errorResponse(404, 'NOT_FOUND', 'Employee not found');

    // Server-side validation: only the known permission keys, both columns
    // boolean, nothing else accepted from the client.
    const body = (await request.json()) as { grants?: unknown };
    const input = body?.grants;
    if (!input || typeof input !== 'object') {
      return errorResponse(400, 'VALIDATION_ERROR', 'grants is required');
    }
    const record = input as Record<string, unknown>;
    const unknownKey = Object.keys(record).find(
      (key) => !(EMPLOYEE_PERMISSION_KEYS as readonly string[]).includes(key)
    );
    if (unknownKey) {
      return errorResponse(400, 'VALIDATION_ERROR', `Unknown permission: ${unknownKey}`);
    }

    const clean = {} as Record<string, { edit: boolean; view: boolean }>;
    for (const key of EMPLOYEE_PERMISSION_KEYS) {
      const value = record[key] as { edit?: unknown; view?: unknown } | undefined;
      if (!value || typeof value.edit !== 'boolean' || typeof value.view !== 'boolean') {
        return errorResponse(400, 'VALIDATION_ERROR', `${key} needs boolean edit and view`);
      }
      clean[key] = { edit: value.edit, view: value.view };
    }

    EMPLOYEE_PERMISSIONS[row.id] = clean;
    return HttpResponse.json<ApiEnvelope<EmployeePermissions>>({ data: buildPermissions(row) });
  }),

  http.get('/api/employees/:id', async ({ params }) => {
    await delay(300);
    const row = EMPLOYEE_ROWS.find((item) => item.id === params.id);
    if (!row) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    return HttpResponse.json({ data: buildEmployeeProfile(row) });
  }),

  http.post('/api/employees', async ({ request }) => {
    await delay(400);
    const payload = (await request.json()) as CreateEmployeePayload;
    if (!payload.personal?.fullName?.trim()) {
      return errorResponse(400, 'VALIDATION_ERROR', 'A employee name is required');
    }

    const row: EmployeeListItem = {
      id: `emp-${EMPLOYEE_ROWS.length + 1}`,
      name: payload.personal.fullName.trim(),
      employeeCode: payload.personal.employeeCode,
      department: payload.personal.department,
      specialization: payload.academic.qualification,
      email: payload.personal.email,
      gender: payload.personal.gender,
      // The add form carries the department, not the job type; derive it here.
      jobType: jobTypeForDepartment(payload.personal.department),
    };

    EMPLOYEE_ROWS.unshift(row);
    EMPLOYEE_PROFILES[row.id] = { id: row.id, ...payload };

    return HttpResponse.json({ data: EMPLOYEE_PROFILES[row.id] }, { status: 201 });
  }),

  http.patch('/api/employees/:id', async ({ params, request }) => {
    await delay(400);
    const row = EMPLOYEE_ROWS.find((item) => item.id === params.id);
    if (!row) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    const input = (await request.json()) as UpdateEmployeeInput;
    const current = buildEmployeeProfile(row);
    const next: EmployeeProfile = {
      ...current,
      personal: { ...current.personal, ...input.personal },
      job: { ...current.job, ...input.job },
      academic: { ...current.academic, ...input.academic },
    };

    EMPLOYEE_PROFILES[row.id] = next;
    row.name = next.personal.fullName;
    row.employeeCode = next.personal.employeeCode;
    row.email = next.personal.email;
    row.department = next.personal.department;

    return HttpResponse.json({ data: next });
  }),

  http.post('/api/employees/notices', async ({ request }) => {
    await delay(400);
    const payload = (await request.json()) as { message?: string };
    if (!payload.message?.trim()) {
      return errorResponse(400, 'VALIDATION_ERROR', 'A message is required');
    }

    return HttpResponse.json({ data: { ok: true } }, { status: 201 });
  }),

  http.post('/api/employees/:id/notices', async ({ params, request }) => {
    await delay(400);
    const row = EMPLOYEE_ROWS.find((item) => item.id === params.id);
    if (!row) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    const payload = (await request.json()) as { message?: string };
    if (!payload.message?.trim()) {
      return errorResponse(400, 'VALIDATION_ERROR', 'A message is required');
    }

    return HttpResponse.json({ data: { ok: true } }, { status: 201 });
  }),

  http.post('/api/teachers/:id/notices', async ({ params, request }) => {
    await delay(400);
    const row = TEACHER_ROWS.find((item) => item.id === params.id);
    if (!row) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    const payload = (await request.json()) as { message?: string };
    if (!payload.message?.trim()) {
      return errorResponse(400, 'VALIDATION_ERROR', 'A message is required');
    }

    return HttpResponse.json({ data: { ok: true } }, { status: 201 });
  }),
  http.get('/api/exams', async () => {
    await delay(400);
    const payload: ExamsBoard = {
      periods: SCHEDULE_PERIODS,
      exams: EXAM_ENTRIES,
      dayExams: DAY_EXAMS,
      filters: SCHEDULE_FILTERS,
    };
    return HttpResponse.json({ data: payload });
  }),

  http.post('/api/exams', async ({ request }) => {
    await delay(400);
    const body = (await request.json()) as Partial<CreateExamInput>;
    const fields: Record<string, string> = {};

    if (body.kind !== 'exam' && body.kind !== 'revision') fields.kind = 'Unknown kind';
    if (!body.className?.trim()) fields.className = 'Required';
    if (!body.subject?.trim()) fields.subject = 'Required';
    if (!body.invigilator?.trim()) fields.invigilator = 'Required';
    if (!body.day || !SCHEDULE_DAYS.includes(body.day)) fields.day = 'Unknown day';
    if (!body.periodId || !SCHEDULE_PERIODS.some((period) => period.id === body.periodId)) {
      fields.periodId = 'Unknown period';
    }
    if (!body.startsAt?.trim()) fields.startsAt = 'Required';
    if (!body.endsAt?.trim()) fields.endsAt = 'Required';
    if (body.startsAt && body.endsAt && body.endsAt <= body.startsAt) {
      fields.endsAt = 'Must be after the start';
    }

    if (Object.keys(fields).length > 0) {
      return HttpResponse.json(
        { message: 'Validation failed', code: 'VALIDATION_ERROR', fields },
        { status: 422 }
      );
    }

    const exam: ExamEntry = {
      id: `ex-${EXAM_ENTRIES.length + 1}`,
      kind: body.kind as ExamEntry['kind'],
      day: body.day as ScheduleDayKey,
      periodId: body.periodId as string,
      stage: body.stage?.trim() || SCHEDULE_FILTERS.stages[0],
      grade: body.grade?.trim() || SCHEDULE_FILTERS.grades[0],
      subject: body.subject!.trim(),
      className: body.className!.trim(),
      invigilator: body.invigilator!.trim(),
      startsAt: body.startsAt!.trim(),
      endsAt: body.endsAt!.trim(),
    };
    EXAM_ENTRIES.push(exam);
    writeBoardStore();

    return HttpResponse.json({ data: exam }, { status: 201 });
  }),

  http.get('/api/profile', async () => {
    await delay(400);
    return HttpResponse.json({ data: ADMIN_PROFILE });
  }),

  http.put('/api/profile', async ({ request }) => {
    await delay(400);
    const body = (await request.json()) as Partial<UpdateProfileInput>;
    const fields: Record<string, string> = {};

    if (!body.fullName?.trim()) fields.fullName = 'Required';
    if (!body.username?.trim()) fields.username = 'Required';
    if (!body.nationalId?.trim()) fields.nationalId = 'Required';
    if (!body.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) fields.email = 'Invalid email';
    if (!body.phone || !/^[0-9+\s-]{6,}$/.test(body.phone)) fields.phone = 'Invalid phone';
    if (!body.birthDate?.trim()) fields.birthDate = 'Required';
    if (!body.address?.trim()) fields.address = 'Required';
    if (!body.country?.trim()) fields.country = 'Required';

    if (Object.keys(fields).length > 0) {
      return HttpResponse.json(
        { message: 'Validation failed', code: 'VALIDATION_ERROR', fields },
        { status: 422 }
      );
    }

    Object.assign(ADMIN_PROFILE, {
      fullName: body.fullName,
      username: body.username,
      nationalId: body.nationalId,
      email: body.email,
      birthDate: body.birthDate,
      phone: body.phone,
      address: body.address,
      country: body.country,
    });

    return HttpResponse.json({ data: ADMIN_PROFILE });
  }),

];
