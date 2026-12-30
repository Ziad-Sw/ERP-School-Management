'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import type { BuildingInput } from '../../types';
import { AuthInput } from '../AuthInput';
import { FormDialog } from './FormDialog';

const EMPTY: BuildingInput = {
  name: '',
  code: '',
  floors: 0,
  classroomsCount: 0,
  totalAreaSqm: 0,
};

/** إضافة مبنى جديد: always opens empty, validates on save. */
export function BuildingDialog({
  onSave,
  onCancel,
}: {
  onSave: (building: BuildingInput) => void;
  onCancel: () => void;
}) {
  const t = useTranslations('Login.onboarding');
  const [value, setValue] = useState<BuildingInput>(EMPTY);
  const [errors, setErrors] = useState<{ name?: string; code?: string }>({});

  function submit() {
    const found: typeof errors = {};
    if (!value.name.trim()) found.name = t('errors.required');
    if (!value.code.trim()) found.code = t('errors.required');
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSave({ ...value, name: value.name.trim(), code: value.code.trim() });
  }

  return (
    <FormDialog
      title={t('building.add')}
      description={t('building.subtitle')}
      saveLabel={t('save')}
      cancelLabel={t('cancel')}
      closeLabel={t('close')}
      onSave={submit}
      onCancel={onCancel}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <AuthInput
          variant="boxed"
          id="dialog-building-name"
          label={t('building.name')}
          value={value.name}
          error={errors.name}
          onChange={(next) => {
            setValue((current) => ({ ...current, name: next }));
            if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
          }}
        />
        <AuthInput
          variant="boxed"
          id="dialog-building-code"
          label={t('building.code')}
          value={value.code}
          error={errors.code}
          onChange={(next) => {
            setValue((current) => ({ ...current, code: next }));
            if (errors.code) setErrors((current) => ({ ...current, code: undefined }));
          }}
        />
        <AuthInput
          variant="boxed"
          id="dialog-building-floors"
          label={t('building.floors')}
          value={String(value.floors || '')}
          inputMode="numeric"
          onChange={(next) => setValue((current) => ({ ...current, floors: Number(next) || 0 }))}
        />
        <AuthInput
          variant="boxed"
          id="dialog-building-classrooms"
          label={t('building.classrooms')}
          value={String(value.classroomsCount || '')}
          inputMode="numeric"
          onChange={(next) =>
            setValue((current) => ({ ...current, classroomsCount: Number(next) || 0 }))
          }
        />
        <AuthInput
          variant="boxed"
          id="dialog-building-area"
          label={t('building.area')}
          value={String(value.totalAreaSqm || '')}
          inputMode="numeric"
          onChange={(next) =>
            setValue((current) => ({ ...current, totalAreaSqm: Number(next) || 0 }))
          }
        />
      </div>
    </FormDialog>
  );
}
