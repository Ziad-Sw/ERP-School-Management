'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Building2,
  CalendarDays,
  CreditCard,
  Droplets,
  Globe,
  Hash,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  Pill,
  Ruler,
  Stethoscope,
  User,
  Users,
  Weight,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Controller, useForm, type Control } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useRouter } from '@/lib/i18n/navigation';

import { useCreateStudent } from '../hooks/useStudents';
import type { StudentFormValues } from '../types';

const SELECT_CLASS =
  'h-14 w-full rounded-md border border-stroke bg-input-field-fill px-4 text-start text-sm text-text-color focus:border-brand-500 focus:outline-none';

const DEFAULT_VALUES: StudentFormValues = {
  fullName: '',
  birthDate: '',
  gender: 'male',
  email: '',
  nationalId: '',
  studentCode: '',
  schoolCode: '',
  religion: '',
  address: '',
  educationLevel: 'primary',
  nationality: '',
  fatherName: '',
  fatherEmail: '',
  fatherNationalId: '',
  fatherPhone: '',
  fatherNationality: '',
  motherName: '',
  motherEmail: '',
  motherNationalId: '',
  motherPhone: '',
  motherNationality: '',
  motherAddress: '',
  chronicIllness: '',
  height: '',
  weight: '',
  bloodType: '',
  allergy: '',
  dailyMedication: '',
  doctorName: '',
  doctorPhone: '',
  hospital: '',
};

interface SchemaMessages {
  required: string;
  email: string;
  nationalId: string;
  phone: string;
}

function createStudentSchema(m: SchemaMessages) {
  const optional = z.string();
  return z.object({
    fullName: z.string().min(1, m.required),
    birthDate: optional,
    gender: z.enum(['male', 'female']),
    email: z.string().min(1, m.required).email(m.email),
    nationalId: z.string().regex(/^\d{14}$/, m.nationalId),
    studentCode: z.string().min(1, m.required),
    schoolCode: optional,
    religion: optional,
    address: optional,
    educationLevel: z.string().min(1, m.required),
    nationality: optional,
    fatherName: optional,
    fatherEmail: optional,
    fatherNationalId: optional,
    fatherPhone: optional,
    fatherNationality: optional,
    motherName: optional,
    motherEmail: optional,
    motherNationalId: optional,
    motherPhone: optional,
    motherNationality: optional,
    motherAddress: optional,
    chronicIllness: optional,
    height: optional,
    weight: optional,
    bloodType: optional,
    allergy: optional,
    dailyMedication: optional,
    doctorName: optional,
    doctorPhone: optional,
    hospital: optional,
  });
}

function Field({
  control,
  name,
  label,
  icon,
}: {
  control: Control<StudentFormValues>;
  name: keyof StudentFormValues;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          value={field.value ?? ''}
          onChange={field.onChange}
          placeholder={label}
          icon={icon}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}

function SelectField({
  control,
  name,
  label,
  options,
}: {
  control: Control<StudentFormValues>;
  name: keyof StudentFormValues;
  label: string;
  options: { value: string; label: string }[];
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div>
          <select
            value={field.value ?? ''}
            onChange={field.onChange}
            aria-label={label}
            className={SELECT_CLASS}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {fieldState.error ? (
            <p className="mt-1 text-start text-sm text-error-500">{fieldState.error.message}</p>
          ) : null}
        </div>
      )}
    />
  );
}

function Section({
  title,
  nextLabel,
  onNext,
  children,
}: {
  title: string;
  nextLabel: string;
  onNext: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6 rounded-md border border-form-box-border bg-white p-6">
      <h2 className="text-start text-lg font-bold text-text-color">{title}</h2>
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{children}</div>
      <div className="mt-6 flex justify-start">
        <Button type="button" variant="primary" size="small" className="px-8" onClick={onNext}>
          {nextLabel}
        </Button>
      </div>
    </section>
  );
}

const STUDENT_FIELDS: (keyof StudentFormValues)[] = [
  'fullName',
  'schoolCode',
  'birthDate',
  'gender',
  'email',
  'nationalId',
  'studentCode',
  'religion',
  'address',
  'educationLevel',
  'nationality',
];

const GUARDIAN_FIELDS: (keyof StudentFormValues)[] = [
  'fatherName',
  'fatherEmail',
  'motherNationalId',
  'fatherPhone',
  'motherAddress',
  'motherNationality',
  'fatherNationalId',
  'motherName',
  'motherEmail',
  'fatherNationality',
];

const HEALTH_FIELDS: (keyof StudentFormValues)[] = [
  'chronicIllness',
  'height',
  'weight',
  'bloodType',
  'allergy',
  'dailyMedication',
  'doctorName',
  'doctorPhone',
  'hospital',
];

function scrollToId(id: string) {
  if (typeof document === 'undefined') return;
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function AddStudentForm({ onClose }: { onClose?: () => void } = {}) {
  const t = useTranslations('Students');
  const router = useRouter();
  // Opened as a dialog the caller closes it; as the /students/new route it goes home.
  const close = onClose ?? (() => router.push('/dashboard'));
  const createStudent = useCreateStudent();
  const [formError, setFormError] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      createStudentSchema({
        required: t('errors.required'),
        email: t('errors.email'),
        nationalId: t('errors.nationalId'),
        phone: t('errors.phone'),
      }),
    [t]
  );

  const { control, handleSubmit, trigger } = useForm<StudentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
  });

  const genderOptions = [
    { value: 'male', label: t('genders.male') },
    { value: 'female', label: t('genders.female') },
  ];

  const levelOptions = [
    { value: 'primary', label: t('educationLevels.primary') },
    { value: 'preparatory', label: t('educationLevels.preparatory') },
    { value: 'secondary', label: t('educationLevels.secondary') },
  ];

  function onSubmit(values: StudentFormValues) {
    setFormError(null);
    createStudent.mutate(values, {
      onSuccess: () => close(),
      onError: () => setFormError(t('errors.saveFailed')),
    });
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto w-full max-w-[1200px] rounded-md border border-form-box-border bg-white p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-start text-2xl font-bold text-text-color">{t('addTitle')}</h1>
        <button
          type="button"
          onClick={close}
          aria-label={t('close')}
          className="text-gray transition-colors hover:text-text-color"
        >
          <X size={22} />
        </button>
      </div>

      <Section
        title={t('sections.student')}
        nextLabel={t('confirm')}
        onNext={async () => {
          await trigger(STUDENT_FIELDS);
          scrollToId('section-guardian');
        }}
      >
        <Field control={control} name="fullName" label={t('fields.fullName')} icon={<User size={18} />} />
        <Field control={control} name="schoolCode" label={t('fields.schoolCode')} icon={<Hash size={18} />} />
        <Field
          control={control}
          name="birthDate"
          label={t('fields.birthDate')}
          icon={<CalendarDays size={18} />}
        />
        <SelectField control={control} name="gender" label={t('fields.gender')} options={genderOptions} />
        <Field control={control} name="email" label={t('fields.email')} icon={<Mail size={18} />} />
        <Field
          control={control}
          name="nationalId"
          label={t('fields.nationalId')}
          icon={<CreditCard size={18} />}
        />
        <Field
          control={control}
          name="studentCode"
          label={t('fields.studentCode')}
          icon={<Hash size={18} />}
        />
        <Field control={control} name="religion" label={t('fields.religion')} icon={<Globe size={18} />} />
        <Field control={control} name="address" label={t('fields.address')} icon={<MapPin size={18} />} />
        <SelectField
          control={control}
          name="educationLevel"
          label={t('fields.educationLevel')}
          options={levelOptions}
        />
        <Field
          control={control}
          name="nationality"
          label={t('fields.nationality')}
          icon={<Globe size={18} />}
        />
      </Section>

      <div id="section-guardian">
        <Section
          title={t('sections.guardian')}
          nextLabel={t('confirm')}
          onNext={async () => {
            await trigger(GUARDIAN_FIELDS);
            scrollToId('section-health');
          }}
        >
          <Field
            control={control}
            name="fatherName"
            label={t('fields.fatherName')}
            icon={<User size={18} />}
          />
          <Field
            control={control}
            name="fatherEmail"
            label={t('fields.fatherEmail')}
            icon={<Mail size={18} />}
          />
          <Field
            control={control}
            name="motherNationalId"
            label={t('fields.motherNationalId')}
            icon={<CreditCard size={18} />}
          />
          <Field
            control={control}
            name="fatherPhone"
            label={t('fields.fatherPhone')}
            icon={<Phone size={18} />}
          />
          <Field
            control={control}
            name="motherAddress"
            label={t('fields.motherAddress')}
            icon={<MapPin size={18} />}
          />
          <Field
            control={control}
            name="motherNationality"
            label={t('fields.motherNationality')}
            icon={<Globe size={18} />}
          />
          <Field
            control={control}
            name="fatherNationalId"
            label={t('fields.fatherNationalId')}
            icon={<CreditCard size={18} />}
          />
          <Field
            control={control}
            name="motherName"
            label={t('fields.motherName')}
            icon={<Users size={18} />}
          />
          <Field
            control={control}
            name="motherEmail"
            label={t('fields.motherEmail')}
            icon={<Mail size={18} />}
          />
          <Field
            control={control}
            name="fatherNationality"
            label={t('fields.fatherNationality')}
            icon={<Globe size={18} />}
          />
        </Section>
      </div>

      <div id="section-health">
        <Section
          title={t('sections.health')}
          nextLabel={t('confirm')}
          onNext={async () => {
            await trigger(HEALTH_FIELDS);
            scrollToId('form-footer');
          }}
        >
          <Field
            control={control}
            name="chronicIllness"
            label={t('fields.chronicIllness')}
            icon={<HeartPulse size={18} />}
          />
          <Field control={control} name="height" label={t('fields.height')} icon={<Ruler size={18} />} />
          <Field control={control} name="weight" label={t('fields.weight')} icon={<Weight size={18} />} />
          <Field
            control={control}
            name="bloodType"
            label={t('fields.bloodType')}
            icon={<Droplets size={18} />}
          />
          <Field
            control={control}
            name="allergy"
            label={t('fields.allergy')}
            icon={<AlertCircle size={18} />}
          />
          <Field
            control={control}
            name="dailyMedication"
            label={t('fields.dailyMedication')}
            icon={<Pill size={18} />}
          />
          <Field
            control={control}
            name="doctorName"
            label={t('fields.doctorName')}
            icon={<Stethoscope size={18} />}
          />
          <Field
            control={control}
            name="doctorPhone"
            label={t('fields.doctorPhone')}
            icon={<Phone size={18} />}
          />
          <Field
            control={control}
            name="hospital"
            label={t('fields.hospital')}
            icon={<Building2 size={18} />}
          />
        </Section>
      </div>

      {formError ? <p className="mt-4 text-start text-sm text-error-500">{formError}</p> : null}

      <div id="form-footer" className="mt-6 flex justify-end gap-3">
        <Button type="submit" variant="primary" size="medium" className="px-8" loading={createStudent.isPending}>
          {t('save')}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="medium"
          className="px-8"
          onClick={close}
        >
          {t('cancel')}
        </Button>
      </div>
    </form>
  );
}
