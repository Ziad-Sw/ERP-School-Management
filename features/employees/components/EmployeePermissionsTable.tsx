'use client';

import { useTranslations } from 'next-intl';

import { EMPLOYEE_PERMISSION_KEYS } from '../types';
import type { EmployeePermissionGrant, EmployeePermissionKey } from '../types';

/**
 * The permission rows of frame صلاحيات الموظف. Two checkbox columns per row,
 * تعديل and رؤية, plus a تحديد الكل row that flips every row at once.
 */
export function EmployeePermissionsTable({
  grants,
  onChange,
  disabled = false,
}: {
  grants: Record<EmployeePermissionKey, EmployeePermissionGrant>;
  onChange: (key: EmployeePermissionKey, field: keyof EmployeePermissionGrant, value: boolean) => void;
  disabled?: boolean;
}) {
  const t = useTranslations('Employees.permissions');

  const allChecked = EMPLOYEE_PERMISSION_KEYS.every((key) => grants[key].edit && grants[key].view);

  function toggleAll(value: boolean) {
    EMPLOYEE_PERMISSION_KEYS.forEach((key) => {
      onChange(key, 'edit', value);
      onChange(key, 'view', value);
    });
  }

  return (
    <table className="w-full border-separate border-spacing-0 text-start">
      <thead>
        <tr>
          <th scope="col" className="px-4 pb-4 text-start">
            <span className="sr-only">{t('section')}</span>
          </th>
          <th scope="col" className="w-24 px-2 pb-4 text-center text-sm font-bold text-text-color">
            {t('edit')}
          </th>
          <th scope="col" className="w-24 px-2 pb-4 text-center text-sm font-bold text-text-color">
            {t('view')}
          </th>
        </tr>
      </thead>
      <tbody>
        {EMPLOYEE_PERMISSION_KEYS.map((key, index) => (
          <tr key={key} className={index % 2 === 1 ? 'bg-card-background/60' : undefined}>
            <td className="px-4 py-3 text-start text-sm text-text-color">{t(`rows.${key}`)}</td>
            {(['edit', 'view'] as const).map((field) => (
              <td key={field} className="px-2 py-3 text-center">
                <input
                  type="checkbox"
                  checked={grants[key][field]}
                  disabled={disabled}
                  onChange={(event) => onChange(key, field, event.target.checked)}
                  aria-label={`${t(`rows.${key}`)} - ${t(field)}`}
                  className="h-4 w-4 cursor-pointer rounded-xs border border-stroke accent-brand-500 disabled:cursor-not-allowed"
                />
              </td>
            ))}
          </tr>
        ))}
        <tr>
          <td className="px-4 pt-4 text-start text-sm font-bold text-text-color">{t('selectAll')}</td>
          <td className="px-2 pt-4 text-center">
            <input
              type="checkbox"
              checked={allChecked}
              disabled={disabled}
              onChange={(event) => toggleAll(event.target.checked)}
              aria-label={t('selectAll')}
              className="h-4 w-4 cursor-pointer rounded-xs border border-stroke accent-brand-500 disabled:cursor-not-allowed"
            />
          </td>
          <td aria-hidden="true" />
        </tr>
      </tbody>
    </table>
  );
}
