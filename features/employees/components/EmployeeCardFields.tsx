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
  Lock,
  Mail,
  Percent,
  Phone,
  User,
  Users,
  Wallet,
} from 'lucide-react';
import { useTranslations } from 'next-intl';

import { EMPLOYEE_CARD_FIELDS } from '../types';
import type { EmployeeCardKey, EmployeeFormValues, EmployeeProfile } from '../types';
import { EmployeeField } from './EmployeeField';
import { EmployeeFormField } from './EmployeeFormField';

const ICONS: Record<keyof EmployeeFormValues, React.ReactNode> = {
  fullName: <User />,
  birthDate: <CalendarDays />,
  gender: <Users />,
  department: <BookOpen />,
  nationalId: <CreditCard />,
  employeeCode: <Hash />,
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

/** Read-only boxes of one card, in the artboard's field order (frame بيانات الموظف). */
export function EmployeeCardFieldsReadOnly({
  card,
  profile,
}: {
  card: EmployeeCardKey;
  profile: EmployeeProfile;
}) {
  const t = useTranslations('Employees');
  const values: EmployeeFormValues = { ...profile.personal, ...profile.job, ...profile.academic };

  return (
    <>
      {EMPLOYEE_CARD_FIELDS[card].map((field) => (
        <EmployeeField
          key={field}
          icon={ICONS[field]}
          label={t(`fields.${field}`)}
          value={field === 'gender' ? t(`genders.${values.gender}`) : values[field]}
        />
      ))}
    </>
  );
}

/** Editable boxes of one card (frame تعديل بيانات الموظف). */
export function EmployeeCardFieldsEditable({
  card,
  values,
  errors,
  onChange,
  onBlur,
}: {
  card: EmployeeCardKey;
  values: EmployeeFormValues;
  errors?: Partial<Record<keyof EmployeeFormValues, string>>;
  onChange: (field: keyof EmployeeFormValues, value: string) => void;
  onBlur?: (field: keyof EmployeeFormValues) => void;
}) {
  const t = useTranslations('Employees');

  return (
    <>
      {EMPLOYEE_CARD_FIELDS[card].map((field) => {
        if (field === 'gender') {
          return (
            <EmployeeFormField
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
          <EmployeeFormField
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
