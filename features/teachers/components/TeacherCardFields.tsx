'use client';

import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CalendarDays,
  Clock,
  CreditCard,
  Droplets,
  FileText,
  Flag,
  GraduationCap,
  Hash,
  Languages,
  Mail,
  Percent,
  Phone,
  User,
  Users,
  Wallet,
} from 'lucide-react';
import { useTranslations } from 'next-intl';

import { TEACHER_CARD_FIELDS } from '../types';
import type { TeacherCardKey, TeacherFormValues, TeacherProfile } from '../types';
import { TeacherField } from './TeacherField';
import { TeacherFormField } from './TeacherFormField';

const ICONS: Record<keyof TeacherFormValues, React.ReactNode> = {
  fullName: <User />,
  birthDate: <CalendarDays />,
  gender: <Users />,
  subject: <BookOpen />,
  nationalId: <CreditCard />,
  teacherCode: <Hash />,
  nationality: <Flag />,
  religion: <BookOpen />,
  bloodType: <Droplets />,
  email: <Mail />,
  phone: <Phone />,
  hireDate: <CalendarDays />,
  academicRank: <GraduationCap />,
  monthlyLeaves: <CalendarDays />,
  extraHour: <Clock />,
  classes: <Users />,
  baseDay: <Wallet />,
  salary: <Wallet />,
  bonus: <Award />,
  workHours: <Clock />,
  deduction: <Percent />,
  contractEndDate: <CalendarDays />,
  qualification: <GraduationCap />,
  university: <Building2 />,
  languages: <Languages />,
  gpa: <Percent />,
  certificates: <Award />,
  experienceYears: <Briefcase />,
  certificatesFile: <FileText />,
  qualificationFile: <FileText />,
};

/** Read-only boxes of one card, in the artboard's field order (frame بيانات المدرس). */
export function TeacherCardFieldsReadOnly({
  card,
  profile,
}: {
  card: TeacherCardKey;
  profile: TeacherProfile;
}) {
  const t = useTranslations('Teachers');
  const values: TeacherFormValues = { ...profile.personal, ...profile.job, ...profile.academic };

  return (
    <>
      {TEACHER_CARD_FIELDS[card].map((field) => (
        <TeacherField
          key={field}
          icon={ICONS[field]}
          label={t(`fields.${field}`)}
          value={field === 'gender' ? t(`genders.${values.gender}`) : values[field]}
        />
      ))}
    </>
  );
}

/** Editable boxes of one card (frame تعديل بيانات المدرس). */
export function TeacherCardFieldsEditable({
  card,
  values,
  errors,
  onChange,
  onBlur,
}: {
  card: TeacherCardKey;
  values: TeacherFormValues;
  errors?: Partial<Record<keyof TeacherFormValues, string>>;
  onChange: (field: keyof TeacherFormValues, value: string) => void;
  onBlur?: (field: keyof TeacherFormValues) => void;
}) {
  const t = useTranslations('Teachers');

  return (
    <>
      {TEACHER_CARD_FIELDS[card].map((field) => {
        if (field === 'gender') {
          return (
            <TeacherFormField
              key={field}
              icon={ICONS[field]}
              label={t(`fields.${field}`)}
              value={values.gender}
              onChange={(value) => onChange(field, value)}
              onBlur={() => onBlur?.(field)}
              error={errors?.[field] ?? null}
              options={[
                { value: 'male', label: t('genders.male') },
                { value: 'female', label: t('genders.female') },
              ]}
            />
          );
        }

        return (
          <TeacherFormField
            key={field}
            icon={ICONS[field]}
            label={t(`fields.${field}`)}
            value={values[field]}
            onChange={(value) => onChange(field, value)}
            type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
            file={field === 'certificatesFile' || field === 'qualificationFile'}
            onBlur={() => onBlur?.(field)}
            error={errors?.[field] ?? null}
          />
        );
      })}
    </>
  );
}
