'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import type { GateInput } from '../../types';
import { AuthInput } from '../AuthInput';
import { FormDialog } from './FormDialog';

const EMPTY: GateInput = { name: '', type: 'main', coordinates: '', supervisor: '' };

const SELECT_CLASS =
  'h-[3.4rem] w-full rounded-sm border-2 border-form-input-border bg-input-field-fill px-4 text-start text-[0.75rem] text-text-color focus:border-brand-300 focus:outline-none';

/** إضافة بوابة جديدة: always opens empty, validates on save. */
export function GateDialog({
  onSave,
  onCancel,
}: {
  onSave: (gate: GateInput) => void;
  onCancel: () => void;
}) {
  const t = useTranslations('Login.onboarding');
  const [value, setValue] = useState<GateInput>(EMPTY);
  const [errors, setErrors] = useState<{ name?: string; supervisor?: string }>({});

  function submit() {
    const found: typeof errors = {};
    if (!value.name.trim()) found.name = t('errors.required');
    if (!value.supervisor.trim()) found.supervisor = t('errors.required');
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSave({ ...value, name: value.name.trim(), supervisor: value.supervisor.trim() });
  }

  return (
    <FormDialog
      title={t('gate.add')}
      description={t('gate.subtitle')}
      saveLabel={t('save')}
      cancelLabel={t('cancel')}
      closeLabel={t('close')}
      onSave={submit}
      onCancel={onCancel}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <AuthInput
          variant="boxed"
          id="dialog-gate-name"
          label={t('gate.name')}
          value={value.name}
          error={errors.name}
          onChange={(next) => {
            setValue((current) => ({ ...current, name: next }));
            if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
          }}
        />
        <div>
          <label
            htmlFor="dialog-gate-type"
            className="mb-2 block text-start text-[0.75rem] font-medium text-text-color"
          >
            {t('gate.type')}
          </label>
          <select
            id="dialog-gate-type"
            value={value.type}
            onChange={(event) =>
              setValue((current) => ({ ...current, type: event.target.value as GateInput['type'] }))
            }
            className={SELECT_CLASS}
          >
            <option value="main">{t('gate.typeMain')}</option>
            <option value="emergency">{t('gate.typeEmergency')}</option>
            <option value="service">{t('gate.typeService')}</option>
          </select>
        </div>
        <AuthInput
          variant="boxed"
          id="dialog-gate-location"
          label={t('gate.location')}
          helper={t('gate.helper')}
          value={value.coordinates}
          onChange={(next) => setValue((current) => ({ ...current, coordinates: next }))}
        />
        <AuthInput
          variant="boxed"
          id="dialog-gate-supervisor"
          label={t('gate.supervisor')}
          value={value.supervisor}
          error={errors.supervisor}
          onChange={(next) => {
            setValue((current) => ({ ...current, supervisor: next }));
            if (errors.supervisor) setErrors((current) => ({ ...current, supervisor: undefined }));
          }}
        />
      </div>
    </FormDialog>
  );
}
