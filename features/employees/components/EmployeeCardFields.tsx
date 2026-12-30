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
  fullName: <User size={18} />,
  birthDate: <CalendarDays size={18} />,
  gender: <Users size={18} />,
  department: <BookOpen size={18} />,
  nationalId: <CreditCard size={18} />,
  employeeCode: <Hash size={18} />,
  nationality: <Flag size={18} />,
  religion: <BookOpen size={18} />,
  bloodType: <Droplets size={18} />,
  email: <Mail size={18} />,
  phone: <Phone size={18} />,
  hireDate: <CalendarDays size={18} />,
  academicRank: <GraduationCap size={18} />,
  monthlyLeaves: <CalendarDays size={18} />,
  extraHour: <Clock size={18} />,
  classes: <Users size={18} />,
  baseDay: <Wallet size={18} />,
  salary: <Wallet size={18} />,
  bonus: <Award size={18} />,
  workHours: <Clock size={18} />,
  deduction: <Percent size={18} />,
  contractEndDate: <CalendarDays size={18} />,
  qualification: <GraduationCap size={18} />,
  university: <Building2 size={18} />,
  languages: <Languages size={18} />,
  gpa: <Percent size={18} />,
  certificates: <Award size={18} />,
  experienceYears: <Briefcase size={18} />,
  certificatesFile: <FileText size={18} />,
  qualificationFile: <FileText size={18} />,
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
