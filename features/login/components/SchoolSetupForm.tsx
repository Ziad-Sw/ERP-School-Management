'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { useAuthHydrated } from '@/hooks/useAuthHydrated';

import { normalizeApiError } from '../api';
import { useSchoolOnboarding } from '../hooks/useSchoolOnboarding';
import type {
  AssemblyPointInput,
  BuildingInput,
  GateInput,
  RoomInput,
} from '../types';
import { AuthInput } from './AuthInput';

function SectionBox({
  title,
  subtitle,
  addLabel,
  onAdd,
  onSave,
  onCancel,
  children,
}: {
  title: string;
  subtitle: string;
  addLabel: string;
  onAdd: () => void;
  onSave: () => void;
  onCancel: () => void;
  children: React.ReactNode;
}) {
  const t = useTranslations('Login.onboarding');

  return (
    <section className="mb-8">
      <h2 className="text-start text-xl font-bold text-text-color">{title}</h2>
      <p className="mt-1 text-start text-sm text-gray">{subtitle}</p>

      <div className="mt-4 rounded-md border border-form-box-border bg-auth-card p-6">
        {children}
        <div className="mt-6 flex justify-start gap-3">
          <Button type="button" variant="primary" size="medium" className="px-8" onClick={onSave}>
            {t('save')}
          </Button>
          <Button type="button" variant="outline" size="medium" className="px-8" onClick={onCancel}>
            {t('cancel')}
          </Button>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <Button type="button" variant="primary" size="medium" onClick={onAdd}>
          {addLabel}
        </Button>
      </div>
    </section>
  );
}

const SELECT_CLASS =
  'h-[3.4rem] w-full rounded-sm border-2 border-form-input-border bg-input-field-fill px-4 text-start text-[0.75rem] text-text-color focus:border-brand-300 focus:outline-none';

export function SchoolSetupForm() {
  const t = useTranslations('Login.onboarding');
  const router = useRouter();
  const onboarding = useSchoolOnboarding();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const [formError, setFormError] = useState<string | null>(null);

  const [buildings, setBuildings] = useState<BuildingInput[]>([]);
  const [rooms, setRooms] = useState<RoomInput[]>([]);
  const [gates, setGates] = useState<GateInput[]>([]);
  const [assemblyPoints, setAssemblyPoints] = useState<AssemblyPointInput[]>([]);

  const [building, setBuilding] = useState<BuildingInput>({
    name: '',
    code: '',
    floors: 0,
    classroomsCount: 0,
    totalAreaSqm: 0,
  });
  const [room, setRoom] = useState<RoomInput>({
    name: '',
    type: 'classroom',
    buildingId: '',
    floor: 0,
    maxCapacity: 0,
    areaSqm: 0,
    equipment: [],
  });
  const [gate, setGate] = useState<GateInput>({
    name: '',
    type: 'main',
    coordinates: '',
    supervisor: '',
  });
  const [point, setPoint] = useState<AssemblyPointInput>({
    name: '',
    location: '',
    capacity: 0,
  });

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  function submitAll(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    if (buildings.length === 0) {
      setFormError(t('building.add'));
      return;
    }

    onboarding.mutate(
      { buildings, rooms, gates, assemblyPoints },
      {
        onSuccess: () => router.push('/dashboard'),
        onError: (error) => setFormError(normalizeApiError(error).message),
      }
    );
  }

  const equipmentOptions = [
    { value: 'smartBoard', label: t('room.equipmentSmartBoard') },
    { value: 'ac', label: t('room.equipmentAc') },
    { value: 'projector', label: t('room.equipmentProjector') },
    { value: 'internet', label: t('room.equipmentInternet') },
  ];

  function toggleEquipment(value: string) {
    setRoom((current) => ({
      ...current,
      equipment: current.equipment.includes(value)
        ? current.equipment.filter((item) => item !== value)
        : [...current.equipment, value],
    }));
  }

  return (
    <main className="min-h-screen w-full bg-white">
      <div className="mx-auto w-full max-w-[63.4rem] px-6 py-12">
        <header className="text-start">
          <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
          <p className="mt-2 text-base text-gray">{t('subtitle')}</p>
        </header>

        <form onSubmit={submitAll} className="mt-10">
          <SectionBox
            title={t('building.title')}
            subtitle={t('building.subtitle')}
            addLabel={t('building.add')}
            onSave={() => {
              if (building.name.trim()) setBuildings((current) => [...current, building]);
              setBuilding({ name: '', code: '', floors: 0, classroomsCount: 0, totalAreaSqm: 0 });
            }}
            onCancel={() =>
              setBuilding({ name: '', code: '', floors: 0, classroomsCount: 0, totalAreaSqm: 0 })
            }
            onAdd={() => setBuildings((current) => [...current, building])}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <AuthInput variant="boxed" id="building-name" label={t('building.name')} value={building.name} onChange={(value) => setBuilding((current) => ({ ...current, name: value }))} />
              <AuthInput variant="boxed" id="building-code" label={t('building.code')} value={building.code} onChange={(value) => setBuilding((current) => ({ ...current, code: value }))} />
              <AuthInput variant="boxed" id="building-floors" label={t('building.floors')} value={String(building.floors || '')} inputMode="numeric" onChange={(value) => setBuilding((current) => ({ ...current, floors: Number(value) || 0 }))} />
              <AuthInput variant="boxed" id="building-classrooms" label={t('building.classrooms')} value={String(building.classroomsCount || '')} inputMode="numeric" onChange={(value) => setBuilding((current) => ({ ...current, classroomsCount: Number(value) || 0 }))} />
              <AuthInput variant="boxed" id="building-area" label={t('building.area')} value={String(building.totalAreaSqm || '')} inputMode="numeric" onChange={(value) => setBuilding((current) => ({ ...current, totalAreaSqm: Number(value) || 0 }))} />
            </div>
            {buildings.length > 0 && (
              <ul className="mt-4 space-y-1 text-start text-sm text-gray">
                {buildings.map((item, index) => (
                  <li key={`${item.code}-${index}`}>{item.name}</li>
                ))}
              </ul>
            )}
          </SectionBox>

          <SectionBox
            title={t('room.title')}
            subtitle={t('room.subtitle')}
            addLabel={t('room.add')}
            onSave={() => {
              if (room.name.trim()) setRooms((current) => [...current, room]);
              setRoom({ name: '', type: 'classroom', buildingId: '', floor: 0, maxCapacity: 0, areaSqm: 0, equipment: [] });
            }}
            onCancel={() => setRoom({ name: '', type: 'classroom', buildingId: '', floor: 0, maxCapacity: 0, areaSqm: 0, equipment: [] })}
            onAdd={() => setRooms((current) => [...current, room])}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <AuthInput variant="boxed" id="room-name" label={t('room.name')} value={room.name} onChange={(value) => setRoom((current) => ({ ...current, name: value }))} />
              <div>
                <label htmlFor="room-type" className="mb-2 block text-start text-[0.75rem] font-medium text-text-color">{t('room.type')}</label>
                <select id="room-type" value={room.type} onChange={(event) => setRoom((current) => ({ ...current, type: event.target.value as RoomInput['type'] }))} className={SELECT_CLASS}>
                  <option value="classroom">{t('room.typeClassroom')}</option>
                  <option value="lab">{t('room.typeLab')}</option>
                  <option value="office">{t('room.typeOffice')}</option>
                  <option value="facility">{t('room.typeFacility')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="room-building" className="mb-2 block text-start text-[0.75rem] font-medium text-text-color">{t('room.building')}</label>
                <select id="room-building" value={room.buildingId} onChange={(event) => setRoom((current) => ({ ...current, buildingId: event.target.value }))} className={SELECT_CLASS}>
                  <option value="">-</option>
                  {buildings.map((item, index) => (
                    <option key={`${item.code}-${index}`} value={item.code}>{item.name}</option>
                  ))}
                </select>
              </div>
              <AuthInput variant="boxed" id="room-floor" label={t('room.floor')} value={String(room.floor || '')} inputMode="numeric" onChange={(value) => setRoom((current) => ({ ...current, floor: Number(value) || 0 }))} />
              <AuthInput variant="boxed" id="room-capacity" label={t('room.capacity')} value={String(room.maxCapacity || '')} inputMode="numeric" onChange={(value) => setRoom((current) => ({ ...current, maxCapacity: Number(value) || 0 }))} />
              <AuthInput variant="boxed" id="room-area" label={t('room.area')} value={String(room.areaSqm || '')} inputMode="numeric" onChange={(value) => setRoom((current) => ({ ...current, areaSqm: Number(value) || 0 }))} />
            </div>

            <div className="mt-5 text-start">
              <p className="text-[0.75rem] font-medium text-text-color">{t('room.equipment')}</p>
              <p className="mt-1 text-xs text-gray">{t('room.helper')}</p>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                {equipmentOptions.map((option) => (
                  <label key={option.value} className="flex items-center gap-2 text-sm text-text-color">
                    <input type="checkbox" checked={room.equipment.includes(option.value)} onChange={() => toggleEquipment(option.value)} className="h-4 w-4 rounded-sm border border-stroke accent-brand-500" />
                    {option.label}
                  </label>
                ))}
                <span className="rounded-full bg-brand-200 px-4 py-1 text-xs font-medium text-brand-700">{t('room.equipmentOther')}</span>
              </div>
            </div>
          </SectionBox>

          <SectionBox
            title={t('gate.title')}
            subtitle={t('gate.subtitle')}
            addLabel={t('gate.add')}
            onSave={() => {
              if (gate.name.trim()) setGates((current) => [...current, gate]);
              setGate({ name: '', type: 'main', coordinates: '', supervisor: '' });
            }}
            onCancel={() => setGate({ name: '', type: 'main', coordinates: '', supervisor: '' })}
            onAdd={() => setGates((current) => [...current, gate])}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="gate-name" className="mb-2 block text-start text-[0.75rem] font-medium text-text-color">{t('gate.name')}</label>
                <select id="gate-name" value={gate.name} onChange={(event) => setGate((current) => ({ ...current, name: event.target.value }))} className={SELECT_CLASS}>
                  <option value="">-</option>
                  <option value="main">{t('gate.typeMain')}</option>
                  <option value="north">{t('gate.typeService')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="gate-type" className="mb-2 block text-start text-[0.75rem] font-medium text-text-color">{t('gate.type')}</label>
                <select id="gate-type" value={gate.type} onChange={(event) => setGate((current) => ({ ...current, type: event.target.value as GateInput['type'] }))} className={SELECT_CLASS}>
                  <option value="main">{t('gate.typeMain')}</option>
                  <option value="emergency">{t('gate.typeEmergency')}</option>
                  <option value="service">{t('gate.typeService')}</option>
                </select>
              </div>
              <AuthInput variant="boxed" id="gate-location" label={t('gate.location')} helper={t('gate.helper')} value={gate.coordinates} onChange={(value) => setGate((current) => ({ ...current, coordinates: value }))} />
              <AuthInput variant="boxed" id="gate-supervisor" label={t('gate.supervisor')} value={gate.supervisor} onChange={(value) => setGate((current) => ({ ...current, supervisor: value }))} />
            </div>
          </SectionBox>

          <SectionBox
            title={t('assembly.title')}
            subtitle={t('assembly.subtitle')}
            addLabel={t('assembly.add')}
            onSave={() => {
              if (point.name.trim()) setAssemblyPoints((current) => [...current, point]);
              setPoint({ name: '', location: '', capacity: 0 });
            }}
            onCancel={() => setPoint({ name: '', location: '', capacity: 0 })}
            onAdd={() => setAssemblyPoints((current) => [...current, point])}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <AuthInput variant="boxed" id="point-name" label={t('assembly.name')} value={point.name} onChange={(value) => setPoint((current) => ({ ...current, name: value }))} />
              <AuthInput variant="boxed" id="point-location" label={t('assembly.location')} value={point.location} onChange={(value) => setPoint((current) => ({ ...current, location: value }))} />
              <AuthInput variant="boxed" id="point-capacity" label={t('assembly.capacity')} value={String(point.capacity || '')} inputMode="numeric" onChange={(value) => setPoint((current) => ({ ...current, capacity: Number(value) || 0 }))} />
            </div>
          </SectionBox>

          {formError && (
            <p role="alert" className="mb-4 text-start text-sm text-error-500">{formError}</p>
          )}

          <div className="flex justify-start pb-16">
            <Button type="submit" variant="primary" size="large" loading={onboarding.isPending} className="w-[17.35rem] rounded-auth-button text-base">
              {onboarding.isPending ? t('saving') : t('confirm')}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
