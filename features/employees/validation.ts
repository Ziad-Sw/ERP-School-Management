import type { EmployeeCardKey, EmployeeFormValues } from './types';
import { EMPLOYEE_CARD_FIELDS } from './types';

export type FieldErrors = Partial<Record<keyof EmployeeFormValues, string>>;

/** The words the validator needs, passed in so every message comes from the message files. */
export type ValidationMessages = {
  required: string;
  email: string;
  phone: string;
  nationalId: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+\s-]{6,}$/;
const NATIONAL_ID = /^[0-9]{14}$/;

/** One field's message, or undefined when the value is acceptable. */
export function validateEmployeeField(
  field: keyof EmployeeFormValues,
  value: string,
  m: ValidationMessages
): string | undefined {
  const v = value.trim();

  switch (field) {
    case 'fullName':
    case 'department':
    case 'employeeCode':
    case 'birthDate':
    case 'hireDate':
      return v ? undefined : m.required;
    case 'nationalId':
      if (!v) return m.required;
      return NATIONAL_ID.test(v) ? undefined : m.nationalId;
    case 'email':
      if (!v) return m.required;
      return EMAIL.test(v) ? undefined : m.email;
    case 'phone':
      if (!v) return m.required;
      return PHONE.test(v) ? undefined : m.phone;
    default:
      return undefined;
  }
}

/** Every message for the fields one card owns. */
export function validateEmployeeCard(
  card: EmployeeCardKey,
  values: EmployeeFormValues,
  m: ValidationMessages
): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of EMPLOYEE_CARD_FIELDS[card]) {
    const message = validateEmployeeField(field, values[field], m);
    if (message) errors[field] = message;
  }
  return errors;
}
