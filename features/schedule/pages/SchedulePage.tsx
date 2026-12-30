'use client';

import { FileUp, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { MonthCalendar } from '@/components/shared/MonthCalendar';
import { ScheduleGrid } from '@/components/shared/ScheduleGrid';
import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { DayPeriods } from '../components/DayPeriods';
import { ScheduleFilters } from '../components/ScheduleFilters';
import type { FormStatus, LessonDraft, LessonDraftField } from '../components/ScheduleFilters';
import { useCreateLesson, useDeleteLesson, useSchedule, useUpdateLesson } from '../hooks/useSchedule';
import { SCHEDULE_DAYS, dateForDayKey, dateKey as dateKeyOf, dayKeyForDate } from '../types';
import type { DayLesson, ScheduleDayKey, ScheduleLesson } from '../types';

const EMPTY_DRAFT: LessonDraft = {
  stage: '',
  grade: '',
  className: '',
  subject: '',
  period: '',
  teacher: '',
};

/**
 * Frame الجدول الدراسي (3-18165): the month calendar, the اضف حصة block and the
 * day's lessons in the inline end column, the week grid beside them.
 */
export function SchedulePage() {
  const t = useTranslations('Schedule');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const schedule = useSchedule();
  const createLesson = useCreateLesson();
  const updateLesson = useUpdateLesson();
  const deleteLesson = useDeleteLesson();
  const [draft, setDraft] = useState<LessonDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<Partial<Record<LessonDraftField, string>>>({});
  const [status, setStatus] = useState<FormStatus>(null);
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [slot, setSlot] = useState<{ day: ScheduleDayKey; periodId: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  if (schedule.isLoading || !schedule.data) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('loading')}</p>
      </div>
    );
  }

  const data = schedule.data;

  const columns = [
    ...data.periods.map((period) => ({
      id: period.id,
      label: t('grid.period', { order: period.order, time: period.time }),
    })),
  ];

  const rows = SCHEDULE_DAYS.map((day) => ({ id: day, label: t(`days.${day}`) }));

  // The calendar picks the day, the grid picks the slot; both drive the list below.
  const selectedDay = dayKeyForDate(selectedDate);
  const dayLessons: DayLesson[] = selectedDay
    ? data.lessons
        .filter((lesson) => lesson.day === selectedDay)
        .map((lesson) => {
          const period = data.periods.find((candidate) => candidate.id === lesson.periodId);
          return {
            id: lesson.id,
            subject: lesson.subject,
            period: period ? t('grid.period', { order: period.order, time: period.time }) : '',
            time: period?.time ?? '',
          };
        })
    : [];

  const cells = data.lessons.map((lesson) => ({
    id: lesson.id,
    columnId: lesson.periodId,
    rowId: lesson.day,
    label: lesson.subject,
    sublabel: lesson.teacher,
  }));

  /** The block's rules: every field the frame shows is required before a lesson is stored. */
  function validate(values: LessonDraft): Partial<Record<LessonDraftField, string>> {
    const next: Partial<Record<LessonDraftField, string>> = {};
    if (!values.stage.trim()) next.stage = t('errors.required');
    if (!values.grade.trim()) next.grade = t('errors.required');
    if (!values.className.trim()) next.className = t('errors.required');
    if (!values.subject.trim()) next.subject = t('errors.required');
    if (!values.period.trim()) next.period = t('errors.required');
    if (!values.teacher.trim()) next.teacher = t('errors.required');
    return next;
  }

  /** Opens a stored lesson in the block, whatever picked it. */
  function openLesson(lesson: ScheduleLesson) {
    const period = data.periods.find((candidate) => candidate.id === lesson.periodId);
    setEditingId(lesson.id);
    setSlot({ day: lesson.day, periodId: lesson.periodId });
    setSelectedDate(dateForDayKey(lesson.day));
    setErrors({});
    setDraft({
      stage: lesson.stage,
      grade: lesson.grade,
      className: lesson.className,
      subject: lesson.subject,
      period: period ? (data.filters.periods[data.periods.indexOf(period)] ?? '') : '',
      teacher: lesson.teacher,
    });
    setStatus(null);
  }

  function handleBlur(field: LessonDraftField) {
    const fieldErrors = validate(draft);
    setErrors((current) => ({ ...current, [field]: fieldErrors[field] }));
  }

  function handleConfirm() {
    const found = validate(draft);
    setErrors(found);
    setStatus(null);

    if (Object.keys(found).length > 0) {
      setStatus({ type: 'error', message: t('errors.summary') });
      return;
    }

    const period =
      data.periods.find((candidate) => candidate.id === slot?.periodId) ?? data.periods[0];
    const payload = {
      stage: draft.stage,
      grade: draft.grade,
      className: draft.className,
      subject: draft.subject,
      period: draft.period,
      teacher: draft.teacher,
      day: slot?.day ?? selectedDay ?? 'saturday',
      periodId: period.id,
    };

    if (editingId) {
      updateLesson.mutate(
        { id: editingId, input: payload },
        {
          onSuccess: () => {
            setEditingId(null);
            setSlot(null);
            setStatus({ type: 'success', message: t('messages.updated') });
          },
          onError: () => setStatus({ type: 'error', message: t('errors.saveFailed') }),
        }
      );
      return;
    }

    createLesson.mutate(
      payload,
      {
        onSuccess: () => {
          setDraft(EMPTY_DRAFT);
          setErrors({});
          setStatus({ type: 'success', message: t('messages.created') });
        },
        onError: () => setStatus({ type: 'error', message: t('errors.saveFailed') }),
      }
    );
  }

  return (
    <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch">
        {/* The grid and the day's lessons share the main column, so the day list
            fills the space under the grid instead of leaving a hole there. */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <ScheduleGrid
            columns={columns}
            rows={rows}
            cells={cells}
            caption={t('grid.caption')}
            className="min-h-0"
            dayColumnLabel={t('grid.day')}
            selectedCell={slot ? { rowId: slot.day, columnId: slot.periodId } : null}
            onSelectEntry={(cell) => {
              const lesson = data.lessons.find((candidate) => candidate.id === cell.id);
              if (lesson) openLesson(lesson);
            }}
            onSelectCell={(rowId, columnId) => {
              const day = rowId as ScheduleDayKey;
              const period = data.periods.find((candidate) => candidate.id === columnId);

              // Clicking the slot that is already picked clears the pick.
              if (slot?.day === day && slot?.periodId === columnId && !editingId) {
                setSlot(null);
                return;
              }

              // A slot holds one lesson: picking a taken slot opens that lesson
              // instead of starting a second one on top of it.
              const taken = data.lessons.find(
                (lesson) => lesson.day === day && lesson.periodId === columnId
              );
              if (taken) {
                openLesson(taken);
                return;
              }

              setEditingId(null);
              setSelectedDate(dateForDayKey(day));
              if (!period) {
                setSlot(null);
                return;
              }
              setSlot({ day, periodId: period.id });
              const label = data.filters.periods[data.periods.indexOf(period)] ?? '';
              setDraft((current) => ({ ...current, period: label }));
              setStatus(null);
            }}
          />
          <p className="-mt-2 text-start text-xs text-gray">{t('grid.breakLine')}</p>
          <DayPeriods lessons={dayLessons} />
        </div>

        <div className="flex w-full shrink-0 flex-col gap-3 lg:w-[15rem]">
          <div className="flex items-center justify-end gap-2">
            <Button variant="outline" size="small" iconLeft={<Plus size={16} />}>
              {t('actions.add')}
            </Button>
            <Button variant="outline" size="small" iconLeft={<FileUp size={16} />}>
              {t('actions.import')}
            </Button>
          </div>

          <MonthCalendar
            previousLabel={t('calendar.previousMonth')}
            nextLabel={t('calendar.nextMonth')}
            selectedDay={dateKeyOf(selectedDate)}
            onSelectDay={(date) => {
              setSelectedDate(date);
              setSlot(null);
            }}
          />

          <ScheduleFilters
            title={editingId ? t('filters.editTitle') : t('calendar.addLesson')}
            isEditing={Boolean(editingId)}
            needsSlot={!slot}
            onDelete={editingId ? () => setDeleteOpen(true) : undefined}
            onCancelEdit={
              editingId
                ? () => {
                    setEditingId(null);
                    setSlot(null);
                    setStatus(null);
                  }
                : undefined
            }
            filters={data.filters}
            value={draft}
            errors={errors}
            status={status}
            onChange={(field, next) => {
              // The period field and the picked cell are one value: moving the field
              // moves the slot, so the lesson can only land where the panel says.
              if (field === 'period') {
                const index = data.filters.periods.indexOf(next);
                const period = data.periods[index];
                if (period) {
                  setSlot((current) => ({
                    day: current?.day ?? selectedDay ?? 'saturday',
                    periodId: period.id,
                  }));
                }
              }
              setDraft((current) => {
                if (field !== 'stage') return { ...current, [field]: next };
                const offered = data.filters.gradesByStage[next] ?? data.filters.grades;
                return {
                  ...current,
                  stage: next,
                  grade: offered.includes(current.grade) ? current.grade : '',
                };
              });
              setStatus(null);
              if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
            }}
            onBlur={handleBlur}
            onConfirm={handleConfirm}
            disabled={createLesson.isPending}
          />
        </div>
      </div>

      {deleteOpen && editingId ? (
        <ConfirmDialog
          title={t('filters.deleteTitle')}
          description={t('filters.deleteBody')}
          confirmLabel={t('filters.deleteConfirm')}
          cancelLabel={t('filters.cancel')}
          tone="danger"
          isPending={deleteLesson.isPending}
          onCancel={() => setDeleteOpen(false)}
          onConfirm={() => {
            deleteLesson.mutate(editingId, {
              onSuccess: () => {
                setDeleteOpen(false);
                setEditingId(null);
                setSlot(null);
                setStatus({ type: 'success', message: t('messages.deleted') });
              },
              onError: () => {
                setDeleteOpen(false);
                setStatus({ type: 'error', message: t('errors.saveFailed') });
              },
            });
          }}
        />
      ) : null}
    </div>
  );
}
