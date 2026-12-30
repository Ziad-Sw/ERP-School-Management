'use client';

import {
  AlertCircle,
  BookOpen,
  Building2,
  CalendarDays,
  CreditCard,
  Droplet,
  FileUp,
  Flag,
  GraduationCap,
  Hash,
  Heart,
  Link2,
  List,
  Mail,
  MapPin,
  Percent,
  Phone,
  Pill,
  Plus,
  Stethoscope,
  User,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { toEditValues } from '../api';
import { EditCard, EditField } from '../components/EditCard';
import { useStudent } from '../hooks/useStudent';
import { useUpdateStudent } from '../hooks/useUpdateStudent';
import type {
  StudentEditValues,
  StudentGender,
  UpdateStudentInput,
} from '../types';

type CardKey = 'student' | 'guardian' | 'health' | 'academic';
type CardStatus = 'saving' | 'saved' | 'error';

const STUDENT_KEYS = [
  'fullName',
  'birthDate',
  'gender',
  'email',
  'nationalId',
  'studentCode',
  'egyptianNumber',
  'religion',
  'address',
  'educationLevel',
  'nationality',
] as const satisfies readonly (keyof StudentEditValues)[];

const GUARDIAN_KEYS = [
  'fatherName',
  'fatherEmail',
  'fatherNationalId',
  'fatherPhone',
  'fatherRelation',
  'fatherNationality',
  'motherName',
  'motherEmail',
  'motherNationalId',
  'motherPhone',
  'motherNationality',
] as const satisfies readonly (keyof StudentEditValues)[];

const HEALTH_KEYS = [
  'weight',
  'height',
  'chronicIllness',
  'dailyMedication',
  'bloodType',
  'allergy',
  'hospital',
  'doctorName',
  'doctorPhone',
] as const satisfies readonly (keyof StudentEditValues)[];

/**
 * Frame تعديل بيانات الطالب (node 3-20200): the profile page's four cards with
 * their boxes turned into editable inputs, and إلغاء + حفظ التعديل at the bottom
 * inline end of every card. The academic card keeps the profile's chevron link
 * rows, so it has nothing to save.
 */
export function StudentEditPage({ studentId }: { studentId: string }) {
  const t = useTranslations('Students.edit');
  const tProfile = useTranslations('Students.profile');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const student = useStudent(studentId);
  const update = useUpdateStudent(studentId);

  const [draft, setDraft] = useState<StudentEditValues | null>(null);
  const [status, setStatus] = useState<Partial<Record<CardKey, CardStatus>>>({});

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  const profile = student.data;
  useEffect(() => {
    if (profile) setDraft((prev) => prev ?? toEditValues(profile));
  }, [profile]);

  const setField =
    (key: keyof StudentEditValues) =>
    (value: string) =>
      setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));

  const save = (card: CardKey, input: UpdateStudentInput) => {
    setStatus((prev) => ({ ...prev, [card]: 'saving' }));
    update.mutate(input, {
      onSuccess: () => setStatus((prev) => ({ ...prev, [card]: 'saved' })),
      onError: () => setStatus((prev) => ({ ...prev, [card]: 'error' })),
    });
  };

  const reset = (card: CardKey, keys: readonly (keyof StudentEditValues)[]) => {
    if (!profile) return;
    const fresh = toEditValues(profile);
    const patch = Object.fromEntries(keys.map((key) => [key, fresh[key]]));
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
    setStatus((prev) => ({ ...prev, [card]: undefined }));
  };

  if (student.isLoading || !draft) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('loading')}</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('notFound')}</p>
      </div>
    );
  }

  const statusOf = (card: CardKey) => status[card];

  const saveStudentCard = () =>
    save('student', {
      student: {
        name: draft.fullName.trim(),
        birthDate: draft.birthDate.trim(),
        gender: draft.gender,
        email: draft.email.trim(),
        nationalId: draft.nationalId.trim(),
        studentCode: draft.studentCode.trim(),
        egyptianNumber: draft.egyptianNumber.trim(),
        religion: draft.religion.trim(),
        address: draft.address.trim(),
        educationLevel: draft.educationLevel.trim(),
        nationality: draft.nationality.trim(),
      },
    });

  const saveGuardianCard = () =>
    save('guardian', {
      father: {
        name: draft.fatherName.trim(),
        email: draft.fatherEmail.trim(),
        nationalId: draft.fatherNationalId.trim(),
        phone: draft.fatherPhone.trim(),
        relation: draft.fatherRelation.trim(),
        nationality: draft.fatherNationality.trim(),
      },
      mother: {
        name: draft.motherName.trim(),
        email: draft.motherEmail.trim(),
        nationalId: draft.motherNationalId.trim(),
        phone: draft.motherPhone.trim(),
        nationality: draft.motherNationality.trim(),
      },
    });

  const saveHealthCard = () =>
    save('health', {
      health: {
        weight: draft.weight.trim(),
        height: draft.height.trim(),
        chronicIllness: draft.chronicIllness.trim(),
        dailyMedication: draft.dailyMedication.trim(),
        bloodType: draft.bloodType.trim(),
        allergy: draft.allergy.trim(),
        hospital: draft.hospital.trim(),
        doctorName: draft.doctorName.trim(),
        doctorPhone: draft.doctorPhone.trim(),
      },
    });

  return (
    <div className="flex-1 space-y-6 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <header className="text-start">
        <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
      </header>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="outline"
          size="small"
          iconLeft={<FileUp size={18} />}
          onClick={() => router.push('/students')}
        >
          {tProfile('actions.import')}
        </Button>
        <Button
          variant="outline"
          size="small"
          iconLeft={<Plus size={18} />}
          onClick={() => router.push('/students/new')}
        >
          {tProfile('actions.add')}
        </Button>
      </div>

      <EditCard
        title={tProfile('cards.student')}
        saveLabel={t('save')}
        cancelLabel={t('cancel')}
        savedLabel={t('saved')}
        onSave={saveStudentCard}
        onCancel={() => reset('student', STUDENT_KEYS)}
        saving={statusOf('student') === 'saving'}
        saved={statusOf('student') === 'saved'}
        error={statusOf('student') === 'error' ? t('failed') : null}
      >
        <EditField
          icon={<User size={18} />}
          label={tProfile('fields.fullName')}
          value={draft.fullName}
          onChange={setField('fullName')}
        />
        <EditField
          icon={<CalendarDays size={18} />}
          label={tProfile('fields.birthDate')}
          value={draft.birthDate}
          onChange={setField('birthDate')}
        />
        <EditField
          icon={<User size={18} />}
          label={tProfile('fields.gender')}
          value={draft.gender}
          onChange={(value) =>
            setDraft((prev) => (prev ? { ...prev, gender: value as StudentGender } : prev))
          }
          options={[
            { value: 'male', label: tProfile('genders.male') },
            { value: 'female', label: tProfile('genders.female') },
          ]}
        />
        <EditField
          icon={<Mail size={18} />}
          label={tProfile('fields.email')}
          value={draft.email}
          onChange={setField('email')}
          type="email"
        />
        <EditField
          icon={<CreditCard size={18} />}
          label={tProfile('fields.nationalId')}
          value={draft.nationalId}
          onChange={setField('nationalId')}
        />
        <EditField
          icon={<Hash size={18} />}
          label={tProfile('fields.studentCode')}
          value={draft.studentCode}
          onChange={setField('studentCode')}
        />
        <EditField
          icon={<CreditCard size={18} />}
          label={tProfile('fields.egyptianNumber')}
          value={draft.egyptianNumber}
          onChange={setField('egyptianNumber')}
        />
        <EditField
          icon={<Heart size={18} />}
          label={tProfile('fields.religion')}
          value={draft.religion}
          onChange={setField('religion')}
        />
        <EditField
          icon={<MapPin size={18} />}
          label={tProfile('fields.address')}
          value={draft.address}
          onChange={setField('address')}
        />
        <EditField
          icon={<BookOpen size={18} />}
          label={tProfile('fields.educationLevel')}
          value={draft.educationLevel}
          onChange={setField('educationLevel')}
        />
        <EditField
          icon={<Flag size={18} />}
          label={tProfile('fields.nationality')}
          value={draft.nationality}
          onChange={setField('nationality')}
        />
      </EditCard>

      <EditCard
        title={tProfile('cards.guardian')}
        saveLabel={t('save')}
        cancelLabel={t('cancel')}
        savedLabel={t('saved')}
        onSave={saveGuardianCard}
        onCancel={() => reset('guardian', GUARDIAN_KEYS)}
        saving={statusOf('guardian') === 'saving'}
        saved={statusOf('guardian') === 'saved'}
        error={statusOf('guardian') === 'error' ? t('failed') : null}
      >
        <EditField
          icon={<User size={18} />}
          label={tProfile('fields.fatherName')}
          value={draft.fatherName}
          onChange={setField('fatherName')}
        />
        <EditField
          icon={<Mail size={18} />}
          label={tProfile('fields.fatherEmail')}
          value={draft.fatherEmail}
          onChange={setField('fatherEmail')}
          type="email"
        />
        <EditField
          icon={<CreditCard size={18} />}
          label={tProfile('fields.fatherNationalId')}
          value={draft.fatherNationalId}
          onChange={setField('fatherNationalId')}
        />
        <EditField
          icon={<Phone size={18} />}
          label={tProfile('fields.fatherPhone')}
          value={draft.fatherPhone}
          onChange={setField('fatherPhone')}
          type="tel"
        />
        <EditField
          icon={<Link2 size={18} />}
          label={tProfile('fields.relation')}
          value={draft.fatherRelation}
          onChange={setField('fatherRelation')}
        />
        <EditField
          icon={<Flag size={18} />}
          label={tProfile('fields.fatherNationality')}
          value={draft.fatherNationality}
          onChange={setField('fatherNationality')}
        />
        <EditField
          icon={<User size={18} />}
          label={tProfile('fields.motherName')}
          value={draft.motherName}
          onChange={setField('motherName')}
        />
        <EditField
          icon={<Mail size={18} />}
          label={tProfile('fields.motherEmail')}
          value={draft.motherEmail}
          onChange={setField('motherEmail')}
          type="email"
        />
        <EditField
          icon={<CreditCard size={18} />}
          label={tProfile('fields.motherNationalId')}
          value={draft.motherNationalId}
          onChange={setField('motherNationalId')}
        />
        <EditField
          icon={<Phone size={18} />}
          label={tProfile('fields.motherPhone')}
          value={draft.motherPhone}
          onChange={setField('motherPhone')}
          type="tel"
        />
        <EditField
          icon={<Flag size={18} />}
          label={tProfile('fields.motherNationality')}
          value={draft.motherNationality}
          onChange={setField('motherNationality')}
        />
      </EditCard>

      <EditCard
        title={tProfile('cards.health')}
        saveLabel={t('save')}
        cancelLabel={t('cancel')}
        savedLabel={t('saved')}
        onSave={saveHealthCard}
        onCancel={() => reset('health', HEALTH_KEYS)}
        saving={statusOf('health') === 'saving'}
        saved={statusOf('health') === 'saved'}
        error={statusOf('health') === 'error' ? t('failed') : null}
      >
        <EditField
          icon={<Heart size={18} />}
          label={tProfile('fields.weight')}
          value={draft.weight}
          onChange={setField('weight')}
        />
        <EditField
          icon={<Hash size={18} />}
          label={tProfile('fields.height')}
          value={draft.height}
          onChange={setField('height')}
        />
        <EditField
          icon={<AlertCircle size={18} />}
          label={tProfile('fields.chronicIllness')}
          value={draft.chronicIllness}
          onChange={setField('chronicIllness')}
        />
        <EditField
          icon={<Pill size={18} />}
          label={tProfile('fields.dailyMedication')}
          value={draft.dailyMedication}
          onChange={setField('dailyMedication')}
        />
        <EditField
          icon={<Droplet size={18} />}
          label={tProfile('fields.bloodType')}
          value={draft.bloodType}
          onChange={setField('bloodType')}
        />
        <EditField
          icon={<AlertCircle size={18} />}
          label={tProfile('fields.allergy')}
          value={draft.allergy}
          onChange={setField('allergy')}
        />
        <EditField
          icon={<Building2 size={18} />}
          label={tProfile('fields.hospital')}
          value={draft.hospital}
          onChange={setField('hospital')}
        />
        <EditField
          icon={<Stethoscope size={18} />}
          label={tProfile('fields.doctorName')}
          value={draft.doctorName}
          onChange={setField('doctorName')}
        />
        <EditField
          icon={<Phone size={18} />}
          label={tProfile('fields.doctorPhone')}
          value={draft.doctorPhone}
          onChange={setField('doctorPhone')}
          type="tel"
        />
      </EditCard>

      <EditCard
        title={tProfile('cards.academic')}
        saveLabel={t('save')}
        cancelLabel={t('cancel')}
        savedLabel={t('saved')}
        onSave={() => undefined}
        onCancel={() => reset('academic', [])}
        saveDisabled
      >
        <EditField
          icon={<List size={18} />}
          label={tProfile('fields.subjectsAndGrades')}
          value=""
          waiting
        />
        <EditField
          icon={<Percent size={18} />}
          label={tProfile('fields.percentage')}
          value=""
          waiting
        />
        <EditField
          icon={<GraduationCap size={18} />}
          label={tProfile('fields.level')}
          value=""
          waiting
        />
        <EditField
          icon={<CalendarDays size={18} />}
          label={tProfile('fields.studyYears')}
          value=""
          waiting
        />
      </EditCard>
    </div>
  );
}
