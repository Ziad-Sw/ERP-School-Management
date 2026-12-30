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

/** One lesson slot in the week: الحصة 1 (08:00) and so on. */
export type SchedulePeriod = {
  id: string;
  order: number;
  time: string;
};

export type ScheduleLesson = {
  id: string;
  day: ScheduleDayKey;
  periodId: string;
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

export type ScheduleFilters = {
  stages: string[];
  grades: string[];
};

export type Schedule = {
  periods: SchedulePeriod[];
  lessons: ScheduleLesson[];
  dayLessons: DayLesson[];
  filters: ScheduleFilters;
};

export type CreateLessonInput = {
  className: string;
  subject: string;
  period: string;
  teacher: string;
  day: ScheduleDayKey;
  periodId: string;
};
