/** Days of the school week, Saturday first, as the artboard orders them. */
export const SCHEDULE_DAYS = [
  'saturday',
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
] as const;

export type ScheduleDayKey = (typeof SCHEDULE_DAYS)[number];

const WEEKDAY_KEYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

/** The school day a date falls on, or null for Friday, which has no column. */
export function dayKeyForDate(date: Date): ScheduleDayKey | null {
  const key = WEEKDAY_KEYS[date.getDay()];
  return key === 'friday' ? null : key;
}

/** The calendar's own key for a day, so the picked day can be compared. */
export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/** The date of a school day in the current week, today first. */
export function dateForDayKey(key: ScheduleDayKey): Date {
  const today = new Date();
  for (let offset = 0; offset <= 6; offset += 1) {
    const forward = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    if (dayKeyForDate(forward) === key) return forward;
    const back = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    if (dayKeyForDate(back) === key) return back;
  }
  return today;
}

/** One lesson slot in the week: الحصة 1 (08:00) and so on. */
export type SchedulePeriod = {
  id: string;
  order: number;
  /** The start of the lesson, as the grid prints it. */
  time: string;
  startsAt: string;
  endsAt: string;
};

export type ScheduleLesson = {
  id: string;
  day: ScheduleDayKey;
  periodId: string;
  stage: string;
  grade: string;
  subject: string;
  teacher: string;
  className: string;
};

/** One row of حصص اليوم, the day's lessons with their time. */
export type DayLesson = {
  id: string;
  subject: string;
  period: string;
  time: string;
};

/** The lists behind the create block's fields: every one of them is a pick, not typing. */
export type ScheduleFilters = {
  stages: string[];
  grades: string[];
  /** The grades each stage offers, so the grade list follows the picked stage. */
  gradesByStage: Record<string, string[]>;
  classes: string[];
  subjects: string[];
  periods: string[];
  teachers: string[];
};

export type Schedule = {
  periods: SchedulePeriod[];
  lessons: ScheduleLesson[];
  dayLessons: DayLesson[];
  filters: ScheduleFilters;
};

export type CreateLessonInput = {
  stage: string;
  grade: string;
  className: string;
  subject: string;
  period: string;
  teacher: string;
  day: ScheduleDayKey;
  periodId: string;
};
