'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import type { BuildingInput, RoomInput } from '../../types';
import { AuthInput } from '../AuthInput';
import { FormDialog } from './FormDialog';

const EMPTY: RoomInput = {
  name: '',
  type: 'classroom',
  buildingId: '',
  floor: 0,
  maxCapacity: 0,
  areaSqm: 0,
  equipment: [],
};

const SELECT_CLASS =
  'h-[3.4rem] w-full rounded-sm border-2 border-form-input-border bg-input-field-fill px-4 text-start text-[0.75rem] text-text-color focus:border-brand-300 focus:outline-none';

/** إضافة غرفة جديدة: always opens empty, validates on save. */
export function RoomDialog({
  buildings,
  onSave,
  onCancel,
}: {
  buildings: BuildingInput[];
  onSave: (room: RoomInput) => void;
  onCancel: () => void;
}) {
  const t = useTranslations('Login.onboarding');
  const [value, setValue] = useState<RoomInput>(EMPTY);
  const [errors, setErrors] = useState<{ name?: string; buildingId?: string }>({});

  const equipmentOptions = [
    { value: 'smartBoard', label: t('room.equipmentSmartBoard') },
    { value: 'ac', label: t('room.equipmentAc') },
    { value: 'projector', label: t('room.equipmentProjector') },
    { value: 'internet', label: t('room.equipmentInternet') },
  ];

  function toggleEquipment(option: string) {
    setValue((current) => ({
      ...current,
      equipment: current.equipment.includes(option)
        ? current.equipment.filter((item) => item !== option)
        : [...current.equipment, option],
    }));
  }

  function submit() {
    const found: typeof errors = {};
    if (!value.name.trim()) found.name = t('errors.required');
    if (!value.buildingId) found.buildingId = t('errors.required');
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSave({ ...value, name: value.name.trim() });
  }

  return (
    <FormDialog
      title={t('room.add')}
      description={t('room.subtitle')}
      saveLabel={t('save')}
      cancelLabel={t('cancel')}
      closeLabel={t('close')}
      onSave={submit}
      onCancel={onCancel}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <AuthInput
          variant="boxed"
          id="dialog-room-name"
          label={t('room.name')}
          value={value.name}
          error={errors.name}
          onChange={(next) => {
            setValue((current) => ({ ...current, name: next }));
            if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
          }}
        />
        <div>
          <label
            htmlFor="dialog-room-type"
            className="mb-2 block text-start text-[0.75rem] font-medium text-text-color"
          >
            {t('room.type')}
          </label>
          <select
            id="dialog-room-type"
            value={value.type}
            onChange={(event) =>
              setValue((current) => ({ ...current, type: event.target.value as RoomInput['type'] }))
            }
            className={SELECT_CLASS}
          >
            <option value="classroom">{t('room.typeClassroom')}</option>
            <option value="lab">{t('room.typeLab')}</option>
            <option value="office">{t('room.typeOffice')}</option>
            <option value="facility">{t('room.typeFacility')}</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="dialog-room-building"
            className="mb-2 block text-start text-[0.75rem] font-medium text-text-color"
          >
            {t('room.building')}
          </label>
          <select
            id="dialog-room-building"
            value={value.buildingId}
            onChange={(event) => {
              setValue((current) => ({ ...current, buildingId: event.target.value }));
              if (errors.buildingId) setErrors((current) => ({ ...current, buildingId: undefined }));
            }}
            className={SELECT_CLASS}
          >
            <option value="">-</option>
            {buildings.map((item, index) => (
              <option key={`${item.code}-${index}`} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
          {errors.buildingId ? (
            <p className="mt-1 text-start text-xs text-error-500">{errors.buildingId}</p>
          ) : null}
        </div>
        <AuthInput
          variant="boxed"
          id="dialog-room-floor"
          label={t('room.floor')}
          value={String(value.floor || '')}
          inputMode="numeric"
          onChange={(next) => setValue((current) => ({ ...current, floor: Number(next) || 0 }))}
        />
        <AuthInput
          variant="boxed"
          id="dialog-room-capacity"
          label={t('room.capacity')}
          value={String(value.maxCapacity || '')}
          inputMode="numeric"
          onChange={(next) =>
            setValue((current) => ({ ...current, maxCapacity: Number(next) || 0 }))
          }
        />
        <AuthInput
          variant="boxed"
          id="dialog-room-area"
          label={t('room.area')}
          value={String(value.areaSqm || '')}
          inputMode="numeric"
          onChange={(next) => setValue((current) => ({ ...current, areaSqm: Number(next) || 0 }))}
        />
      </div>

      <div className="mt-5 text-start">
        <p className="text-[0.75rem] font-medium text-text-color">{t('room.equipment')}</p>
        <p className="mt-1 text-xs text-gray">{t('room.helper')}</p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          {equipmentOptions.map((option) => (
            <label key={option.value} className="flex items-center gap-2 text-sm text-text-color">
              <input
                type="checkbox"
                checked={value.equipment.includes(option.value)}
                onChange={() => toggleEquipment(option.value)}
                className="h-4 w-4 rounded-sm border border-stroke accent-brand-500"
              />
              {option.label}
            </label>
          ))}
        </div>
      </div>
    </FormDialog>
  );
}
