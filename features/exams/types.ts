import type { ScheduleDayKey, ScheduleFilters, SchedulePeriod } from '@/features/schedule/types';

/** Exams and revisions share the timetable's week vocabulary and period grid. */
export type ExamKind = 'exam' | 'revision';

export type ExamEntry = {
  id: string;
  kind: ExamKind;
  day: ScheduleDayKey;
  periodId: string;
  stage: string;
  grade: string;
  subject: string;
  className: string;
  invigilator: string;
  /** The من/الى window, which is what separates an exam from a lesson slot. */
  startsAt: string;
  endsAt: string;
};

/** One row of امتحانات اليوم. */
export type DayExam = {
  id: string;
  kind: ExamKind;
  subject: string;
  className: string;
  time: string;
};

/** The exams block picks its class, subject and invigilator from the same lists. */
export type ExamFilters = Pick<
  ScheduleFilters,
  'stages' | 'grades' | 'gradesByStage' | 'classes' | 'subjects' | 'teachers'
>;

export type ExamsBoard = {
  periods: SchedulePeriod[];
  exams: ExamEntry[];
  dayExams: DayExam[];
  filters: ExamFilters;
};

export type CreateExamInput = {
  kind: ExamKind;
  stage: string;
  grade: string;
  className: string;
  subject: string;
  invigilator: string;
  day: ScheduleDayKey;
  periodId: string;
  startsAt: string;
  endsAt: string;
};
