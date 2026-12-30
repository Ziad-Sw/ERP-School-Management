'use client';

import { FileUp, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { MonthCalendar } from '@/components/shared/MonthCalendar';
import { ScheduleGrid } from '@/components/shared/ScheduleGrid';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { SCHEDULE_DAYS, dateForDayKey, dateKey, dayKeyForDate } from '@/features/schedule/types';
import type { ScheduleDayKey } from '@/features/schedule/types';
import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { ExamFilters } from '../components/ExamFilters';
import type { ExamDraft, ExamDraftField, FormStatus } from '../components/ExamFilters';
import type { ExamEntry } from '../types';
import { ExamList } from '../components/ExamList';
import { useCreateExam, useDeleteExam, useExams, useUpdateExam } from '../hooks/useExams';

const EMPTY_DRAFT: ExamDraft = {
  kind: 'exam',
  stage: '',
  grade: '',
  className: '',
  subject: '',
  invigilator: '',
  startsAt: '09:00',
  endsAt: '10:30',
};

/**
 * Frame جدول وضع مواعيد الامتحانات و المراجعات (3-18154): the month calendar, the
 * اضف امتحان / اضف مراجعة block and امتحانات اليوم in the inline end column, the
 * week grid beside them.
 */
export function ExamsPage() {
  const t = useTranslations('Exams');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const exams = useExams();
  const createExam = useCreateExam();
  const updateExam = useUpdateExam();
  const deleteExam = useDeleteExam();
  const [draft, setDraft] = useState<ExamDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<Partial<Record<ExamDraftField, string>>>({});
  const [status, setStatus] = useState<FormStatus>(null);
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [slot, setSlot] = useState<{ day: ScheduleDayKey; periodId: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  if (exams.isLoading || !exams.data) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('loading')}</p>
      </div>
    );
  }

  const data = exams.data;

  const columns = [
    ...data.periods.map((period) => ({
      id: period.id,
      label: t('grid.period', { order: period.order, time: period.time }),
    })),
  ];

  const rows = SCHEDULE_DAYS.map((day) => ({ id: day, label: t(`days.${day}`) }));

  // The calendar picks the day, the grid picks the slot; both drive the list below.
  const selectedDay = dayKeyForDate(selectedDate);
  const dayExams = selectedDay
    ? data.exams
        .filter((exam) => exam.day === selectedDay)
        .map((exam) => ({
          id: exam.id,
          kind: exam.kind,
          subject: exam.subject,
          className: exam.className,
          time: `${exam.startsAt} - ${exam.endsAt}`,
        }))
    : [];

  const cells = data.exams.map((exam) => ({
    id: exam.id,
    columnId: exam.periodId,
    rowId: exam.day,
    label: exam.subject,
    // The cell reads like a timetable cell: the subject, then the person in charge.
    sublabel: exam.invigilator,
    time: `${exam.startsAt} - ${exam.endsAt}`,
    tone: exam.kind,
  }));

  /** The block's rules, checked before anything is stored. */
  function validate(values: ExamDraft): Partial<Record<ExamDraftField, string>> {
    const next: Partial<Record<ExamDraftField, string>> = {};
    if (!values.stage.trim()) next.stage = t('errors.required');
    if (!values.grade.trim()) next.grade = t('errors.required');
    if (!values.className.trim()) next.className = t('errors.required');
    if (!values.subject.trim()) next.subject = t('errors.required');
    if (!values.invigilator.trim()) next.invigilator = t('errors.required');
    if (!values.startsAt.trim()) next.startsAt = t('errors.required');
    if (!values.endsAt.trim()) next.endsAt = t('errors.required');
    if (values.startsAt && values.endsAt && values.endsAt <= values.startsAt) {
      next.endsAt = t('errors.endAfterStart');
    }
    return next;
  }

  /** Opens a stored exam in the block, whatever picked it. */
  function openExam(exam: ExamEntry) {
    setEditingId(exam.id);
    setSlot({ day: exam.day, periodId: exam.periodId });
    setSelectedDate(dateForDayKey(exam.day));
    setErrors({});
    setDraft({
      kind: exam.kind,
      stage: exam.stage,
      grade: exam.grade,
      className: exam.className,
      subject: exam.subject,
      invigilator: exam.invigilator,
      startsAt: exam.startsAt,
      endsAt: exam.endsAt,
    });
    setStatus(null);
  }

  function handleBlur(field: ExamDraftField) {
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
      kind: draft.kind,
      stage: draft.stage,
      grade: draft.grade,
      className: draft.className,
      subject: draft.subject,
      invigilator: draft.invigilator,
      day: slot?.day ?? selectedDay ?? 'saturday',
      periodId: period.id,
      startsAt: draft.startsAt,
      endsAt: draft.endsAt,
    };

    if (editingId) {
      updateExam.mutate(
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

    createExam.mutate(
      payload,
      {
        onSuccess: () => {
          setDraft({ ...EMPTY_DRAFT, kind: draft.kind });
          setErrors({});
          setStatus({
            type: 'success',
            message: draft.kind === 'exam' ? t('messages.examCreated') : t('messages.revisionCreated'),
          });
        },
        onError: () => setStatus({ type: 'error', message: t('errors.saveFailed') }),
      }
    );
  }

  return (
    <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch">
        {/* The grid and the day's exams share the main column, so the day list
            fills the space under the grid instead of leaving a hole there. */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <ScheduleGrid
            columns={columns}
            rows={rows}
            cells={cells}
            caption={t('grid.caption')}
            className="min-h-0"
            dayColumnLabel={t('grid.day')}
            selectedRowId={selectedDay}
            selectedCell={slot ? { rowId: slot.day, columnId: slot.periodId } : null}
            onSelectEntry={(cell) => {
              const exam = data.exams.find((candidate) => candidate.id === cell.id);
              if (exam) openExam(exam);
            }}
            onSelectCell={(rowId, columnId) => {
              const day = rowId as ScheduleDayKey;
              setEditingId(null);
              const period = data.periods.find((candidate) => candidate.id === columnId);
              setSelectedDate(dateForDayKey(day));
              setSlot(period ? { day, periodId: period.id } : null);
              setStatus(null);
            }}
          />
          <p className="-mt-2 text-start text-xs text-gray">{t('grid.breakLine')}</p>
          <ExamList exams={dayExams} />
        </div>

        <div className="flex w-full shrink-0 flex-col gap-3 lg:w-[18rem]">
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
            selectedDay={dateKey(selectedDate)}
            onSelectDay={(date) => {
              setSelectedDate(date);
              setSlot(null);
            }}
          />

          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDraft((current) => ({ ...current, kind: 'exam' }));
                setStatus(null);
              }}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs ${
                draft.kind === 'exam'
                  ? 'bg-secondary-500 text-text-color-a-button'
                  : 'bg-otp-error-fill text-text-color'
              }`}
            >
              {t('actions.addExam')}
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft((current) => ({ ...current, kind: 'revision' }));
                setStatus(null);
              }}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs ${
                draft.kind === 'revision'
                  ? 'bg-secondary-500 text-text-color-a-button'
                  : 'bg-otp-error-fill text-text-color'
              }`}
            >
              {t('actions.addRevision')}
            </button>
          </div>

          <ExamFilters
            title={editingId ? t('filters.editTitle') : t('calendar.addExam')}
            isEditing={Boolean(editingId)}
            onDelete={editingId ? () => setDeleteOpen(true) : undefined}
            filters={data.filters}
            value={draft}
            errors={errors}
            status={status}
            onChange={(field, next) => {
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
            disabled={createExam.isPending}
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
          isPending={deleteExam.isPending}
          onCancel={() => setDeleteOpen(false)}
          onConfirm={() => {
            deleteExam.mutate(editingId, {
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
