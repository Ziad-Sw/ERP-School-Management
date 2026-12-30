'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import type { AssemblyPointInput } from '../../types';
import { AuthInput } from '../AuthInput';
import { FormDialog } from './FormDialog';

const EMPTY: AssemblyPointInput = { name: '', location: '', capacity: 0 };

/** إضافة نقطة تجمع: always opens empty, validates on save. */
export function AssemblyPointDialog({
  onSave,
  onCancel,
}: {
  onSave: (point: AssemblyPointInput) => void;
  onCancel: () => void;
}) {
  const t = useTranslations('Login.onboarding');
  const [value, setValue] = useState<AssemblyPointInput>(EMPTY);
  const [errors, setErrors] = useState<{ name?: string; location?: string }>({});

  function submit() {
    const found: typeof errors = {};
    if (!value.name.trim()) found.name = t('errors.required');
    if (!value.location.trim()) found.location = t('errors.required');
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSave({ ...value, name: value.name.trim(), location: value.location.trim() });
  }

  return (
    <FormDialog
      title={t('assembly.add')}
      description={t('assembly.subtitle')}
      saveLabel={t('save')}
      cancelLabel={t('cancel')}
      closeLabel={t('close')}
      onSave={submit}
      onCancel={onCancel}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <AuthInput
          variant="boxed"
          id="dialog-point-name"
          label={t('assembly.name')}
          value={value.name}
          error={errors.name}
          onChange={(next) => {
            setValue((current) => ({ ...current, name: next }));
            if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
          }}
        />
        <AuthInput
          variant="boxed"
          id="dialog-point-location"
          label={t('assembly.location')}
          value={value.location}
          error={errors.location}
          onChange={(next) => {
            setValue((current) => ({ ...current, location: next }));
            if (errors.location) setErrors((current) => ({ ...current, location: undefined }));
          }}
        />
        <AuthInput
          variant="boxed"
          id="dialog-point-capacity"
          label={t('assembly.capacity')}
          value={String(value.capacity || '')}
          inputMode="numeric"
          onChange={(next) => setValue((current) => ({ ...current, capacity: Number(next) || 0 }))}
        />
      </div>
    </FormDialog>
  );
}
