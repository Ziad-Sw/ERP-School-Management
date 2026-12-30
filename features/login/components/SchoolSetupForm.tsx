'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { normalizeApiError } from '../api';
import { useSchoolOnboarding } from '../hooks/useSchoolOnboarding';
import type { AssemblyPointInput, BuildingInput, GateInput, RoomInput } from '../types';
import { AuthInput } from './AuthInput';

/** The draft survives leaving the step, so coming back finds the same entries. */
const DRAFT_KEY = 'school-setup-draft';

const SELECT_CLASS =
  'h-[3.4rem] w-full rounded-sm border-2 border-form-input-border bg-input-field-fill px-4 text-start text-[0.75rem] text-text-color focus:border-brand-300 focus:outline-none';

const EMPTY_BUILDING: BuildingInput = {
  name: '',
  code: '',
  floors: 0,
  classroomsCount: 0,
  totalAreaSqm: 0,
};

const EMPTY_ROOM: RoomInput = {
  name: '',
  type: 'classroom',
  buildingId: '',
  floor: 0,
  maxCapacity: 0,
  areaSqm: 0,
  equipment: [],
};

const EMPTY_GATE: GateInput = { name: '', type: 'main', coordinates: '', supervisor: '' };

const EMPTY_POINT: AssemblyPointInput = { name: '', location: '', capacity: 0 };

const ROOM_TYPE_LABEL: Record<RoomInput['type'], string> = {
  classroom: 'room.typeClassroom',
  lab: 'room.typeLab',
  office: 'room.typeOffice',
  facility: 'room.typeFacility',
};

const GATE_TYPE_LABEL: Record<GateInput['type'], string> = {
  main: 'gate.typeMain',
  emergency: 'gate.typeEmergency',
  service: 'gate.typeService',
};

/** One block of the step: its heading, the open forms, the saved entries, the add control. */
function SectionBox({
  title,
  subtitle,
  addLabel,
  onAdd,
  children,
}: {
  title: string;
  subtitle: string;
  addLabel: string;
  onAdd: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-8">
      <h2 className="text-start text-xl font-bold text-text-color">{title}</h2>
      <p className="mt-1 text-start text-sm text-gray">{subtitle}</p>

      {children}

      <div className="mt-4 flex justify-end">
        <Button type="button" variant="primary" size="medium" onClick={onAdd}>
          {addLabel}
        </Button>
      </div>
    </section>
  );
}

/** The form card of one open entry, laid out exactly as the step's own card. */
function DraftCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 rounded-md border border-form-box-border bg-auth-card p-6">{children}</div>
  );
}

function DraftActions({
  saveLabel,
  cancelLabel,
  onSave,
  onCancel,
}: {
  saveLabel: string;
  cancelLabel: string;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="mt-6 flex justify-start gap-3">
      <Button type="button" variant="primary" size="medium" className="px-8" onClick={onSave}>
        {saveLabel}
      </Button>
      <Button type="button" variant="outline" size="medium" className="px-8" onClick={onCancel}>
        {cancelLabel}
      </Button>
    </div>
  );
}

export function SchoolSetupForm() {
  const t = useTranslations('Login.onboarding');
  const router = useRouter();
  const onboarding = useSchoolOnboarding();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const setOnboarded = useAuthStore((state) => state.setOnboarded);
  const hydrated = useAuthHydrated();
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [buildings, setBuildings] = useState<BuildingInput[]>([]);
  const [rooms, setRooms] = useState<RoomInput[]>([]);
  const [gates, setGates] = useState<GateInput[]>([]);
  const [assemblyPoints, setAssemblyPoints] = useState<AssemblyPointInput[]>([]);

  // One open card per block, exactly as the step always showed it; the add controls
  // open another card of the same kind under the same block.
  const [buildingDrafts, setBuildingDrafts] = useState<BuildingInput[]>([{ ...EMPTY_BUILDING }]);
  const [roomDrafts, setRoomDrafts] = useState<RoomInput[]>([{ ...EMPTY_ROOM }]);
  const [gateDrafts, setGateDrafts] = useState<GateInput[]>([{ ...EMPTY_GATE }]);
  const [pointDrafts, setPointDrafts] = useState<AssemblyPointInput[]>([{ ...EMPTY_POINT }]);

  const [buildingErrors, setBuildingErrors] = useState<Record<number, { name?: string; code?: string }>>({});
  const [roomErrors, setRoomErrors] = useState<Record<number, { name?: string; buildingId?: string }>>({});
  const [gateErrors, setGateErrors] = useState<Record<number, { name?: string; supervisor?: string }>>({});
  const [pointErrors, setPointErrors] = useState<Record<number, { name?: string; location?: string }>>({});

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  // Restore what he entered last time he was on this step.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as Partial<{
        buildings: BuildingInput[];
        rooms: RoomInput[];
        gates: GateInput[];
        assemblyPoints: AssemblyPointInput[];
      }>;
      setBuildings(draft.buildings ?? []);
      setRooms(draft.rooms ?? []);
      setGates(draft.gates ?? []);
      setAssemblyPoints(draft.assemblyPoints ?? []);
    } catch {
      window.localStorage.removeItem(DRAFT_KEY);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ buildings, rooms, gates, assemblyPoints })
    );
  }, [buildings, rooms, gates, assemblyPoints]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function submitAll(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    if (buildings.length === 0) {
      setFormError(t('building.emptyError'));
      return;
    }

    onboarding.mutate(
      { buildings, rooms, gates, assemblyPoints },
      {
        onSuccess: () => {
          window.localStorage.removeItem(DRAFT_KEY);
          router.push('/dashboard');
        },
        onError: (error) => setFormError(normalizeApiError(error).message),
      }
    );
  }

  /** تخطي: keep the school and the draft, move on, finish the step later. */
  function skip() {
    setOnboarded();
    router.push('/dashboard');
  }

  const equipmentOptions = [
    { value: 'smartBoard', label: t('room.equipmentSmartBoard') },
    { value: 'ac', label: t('room.equipmentAc') },
    { value: 'projector', label: t('room.equipmentProjector') },
    { value: 'internet', label: t('room.equipmentInternet') },
  ];

  return (
    <main className="min-h-screen w-full bg-white">
      <div className="mx-auto w-full max-w-[63.4rem] px-6 py-12">
        <header className="sticky top-0 z-10 flex flex-wrap items-start justify-between gap-4 bg-white pb-4 text-start">
          <div className="min-w-0">
            <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
            <p className="mt-2 text-base text-gray">{t('subtitle')}</p>
          </div>
          <Button type="button" variant="outline" size="medium" onClick={skip}>
            {t('skip')}
          </Button>
        </header>

        <form onSubmit={submitAll} className="mt-6">
          <SectionBox
            title={t('building.title')}
            subtitle={t('building.subtitle')}
            addLabel={t('building.add')}
            onAdd={() => setBuildingDrafts((current) => [...current, { ...EMPTY_BUILDING }])}
          >
            {buildingDrafts.map((draft, index) => (
              <DraftCard key={index}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <AuthInput
                    variant="boxed"
                    id={`building-name-${index}`}
                    label={t('building.name')}
                    value={draft.name}
                    error={buildingErrors[index]?.name}
                    onChange={(value) => {
                      setBuildingDrafts((current) =>
                        current.map((item, i) => (i === index ? { ...item, name: value } : item))
                      );
                      setBuildingErrors((current) => ({
                        ...current,
                        [index]: { ...current[index], name: undefined },
                      }));
                    }}
                  />
                  <AuthInput
                    variant="boxed"
                    id={`building-code-${index}`}
                    label={t('building.code')}
                    value={draft.code}
                    error={buildingErrors[index]?.code}
                    onChange={(value) => {
                      setBuildingDrafts((current) =>
                        current.map((item, i) => (i === index ? { ...item, code: value } : item))
                      );
                      setBuildingErrors((current) => ({
                        ...current,
                        [index]: { ...current[index], code: undefined },
                      }));
                    }}
                  />
                  <AuthInput
                    variant="boxed"
                    id={`building-floors-${index}`}
                    label={t('building.floors')}
                    value={String(draft.floors || '')}
                    inputMode="numeric"
                    onChange={(value) =>
                      setBuildingDrafts((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, floors: Number(value) || 0 } : item
                        )
                      )
                    }
                  />
                  <AuthInput
                    variant="boxed"
                    id={`building-classrooms-${index}`}
                    label={t('building.classrooms')}
                    value={String(draft.classroomsCount || '')}
                    inputMode="numeric"
                    onChange={(value) =>
                      setBuildingDrafts((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, classroomsCount: Number(value) || 0 } : item
                        )
                      )
                    }
                  />
                  <AuthInput
                    variant="boxed"
                    id={`building-area-${index}`}
                    label={t('building.area')}
                    value={String(draft.totalAreaSqm || '')}
                    inputMode="numeric"
                    onChange={(value) =>
                      setBuildingDrafts((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, totalAreaSqm: Number(value) || 0 } : item
                        )
                      )
                    }
                  />
                </div>
                <DraftActions
                  saveLabel={t('save')}
                  cancelLabel={t('cancel')}
                  onSave={() => {
                    const found = {
                      name: draft.name.trim() ? undefined : t('errors.required'),
                      code: draft.code.trim() ? undefined : t('errors.required'),
                    };
                    setBuildingErrors((current) => ({ ...current, [index]: found }));
                    if (found.name || found.code) return;

                    setBuildings((current) => [
                      ...current,
                      { ...draft, name: draft.name.trim(), code: draft.code.trim() },
                    ]);
                    setBuildingDrafts((current) => current.filter((_, i) => i !== index));
                    setBuildingErrors({});
                    setNotice(t('building.added'));
                  }}
                  onCancel={() => {
                    setBuildingDrafts((current) => current.filter((_, i) => i !== index));
                    setBuildingErrors({});
                  }}
                />
              </DraftCard>
            ))}

            {buildings.length > 0 && (
              <ul className="mt-4 space-y-1 text-start text-sm text-gray">
                {buildings.map((item, index) => (
                  <li key={`${item.code}-${index}`}>
                    {item.name}
                    {item.code ? ` — ${item.code}` : ''}
                  </li>
                ))}
              </ul>
            )}
          </SectionBox>

          <SectionBox
            title={t('room.title')}
            subtitle={t('room.subtitle')}
            addLabel={t('room.add')}
            onAdd={() => setRoomDrafts((current) => [...current, { ...EMPTY_ROOM, equipment: [] }])}
          >
            {roomDrafts.map((draft, index) => (
              <DraftCard key={index}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <AuthInput
                    variant="boxed"
                    id={`room-name-${index}`}
                    label={t('room.name')}
                    value={draft.name}
                    error={roomErrors[index]?.name}
                    onChange={(value) => {
                      setRoomDrafts((current) =>
                        current.map((item, i) => (i === index ? { ...item, name: value } : item))
                      );
                      setRoomErrors((current) => ({
                        ...current,
                        [index]: { ...current[index], name: undefined },
                      }));
                    }}
                  />
                  <div>
                    <label
                      htmlFor={`room-type-${index}`}
                      className="mb-2 block text-start text-[0.75rem] font-medium text-text-color"
                    >
                      {t('room.type')}
                    </label>
                    <select
                      id={`room-type-${index}`}
                      value={draft.type}
                      onChange={(event) =>
                        setRoomDrafts((current) =>
                          current.map((item, i) =>
                            i === index
                              ? { ...item, type: event.target.value as RoomInput['type'] }
                              : item
                          )
                        )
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
                      htmlFor={`room-building-${index}`}
                      className="mb-2 block text-start text-[0.75rem] font-medium text-text-color"
                    >
                      {t('room.building')}
                    </label>
                    <select
                      id={`room-building-${index}`}
                      value={draft.buildingId}
                      onChange={(event) => {
                        setRoomDrafts((current) =>
                          current.map((item, i) =>
                            i === index ? { ...item, buildingId: event.target.value } : item
                          )
                        );
                        setRoomErrors((current) => ({
                          ...current,
                          [index]: { ...current[index], buildingId: undefined },
                        }));
                      }}
                      className={SELECT_CLASS}
                    >
                      <option value="">-</option>
                      {buildings.map((item, buildingIndex) => (
                        <option key={`${item.code}-${buildingIndex}`} value={item.code}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                    {roomErrors[index]?.buildingId ? (
                      <p className="mt-1 text-start text-xs text-error-500">
                        {roomErrors[index]?.buildingId}
                      </p>
                    ) : null}
                  </div>
                  <AuthInput
                    variant="boxed"
                    id={`room-floor-${index}`}
                    label={t('room.floor')}
                    value={String(draft.floor || '')}
                    inputMode="numeric"
                    onChange={(value) =>
                      setRoomDrafts((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, floor: Number(value) || 0 } : item
                        )
                      )
                    }
                  />
                  <AuthInput
                    variant="boxed"
                    id={`room-capacity-${index}`}
                    label={t('room.capacity')}
                    value={String(draft.maxCapacity || '')}
                    inputMode="numeric"
                    onChange={(value) =>
                      setRoomDrafts((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, maxCapacity: Number(value) || 0 } : item
                        )
                      )
                    }
                  />
                  <AuthInput
                    variant="boxed"
                    id={`room-area-${index}`}
                    label={t('room.area')}
                    value={String(draft.areaSqm || '')}
                    inputMode="numeric"
                    onChange={(value) =>
                      setRoomDrafts((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, areaSqm: Number(value) || 0 } : item
                        )
                      )
                    }
                  />
                </div>

                <div className="mt-5 text-start">
                  <p className="text-[0.75rem] font-medium text-text-color">{t('room.equipment')}</p>
                  <p className="mt-1 text-xs text-gray">{t('room.helper')}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    {equipmentOptions.map((option) => (
                      <label
                        key={option.value}
                        className="flex items-center gap-2 text-sm text-text-color"
                      >
                        <input
                          type="checkbox"
                          checked={draft.equipment.includes(option.value)}
                          onChange={() =>
                            setRoomDrafts((current) =>
                              current.map((item, i) =>
                                i === index
                                  ? {
                                      ...item,
                                      equipment: item.equipment.includes(option.value)
                                        ? item.equipment.filter((value) => value !== option.value)
                                        : [...item.equipment, option.value],
                                    }
                                  : item
                              )
                            )
                          }
                          className="h-4 w-4 rounded-sm border border-stroke accent-brand-500"
                        />
                        {option.label}
                      </label>
                    ))}
                    <span className="rounded-full bg-brand-200 px-4 py-1 text-xs font-medium text-brand-700">
                      {t('room.equipmentOther')}
                    </span>
                  </div>
                </div>

                <DraftActions
                  saveLabel={t('save')}
                  cancelLabel={t('cancel')}
                  onSave={() => {
                    const found = {
                      name: draft.name.trim() ? undefined : t('errors.required'),
                      buildingId: draft.buildingId ? undefined : t('errors.required'),
                    };
                    setRoomErrors((current) => ({ ...current, [index]: found }));
                    if (found.name || found.buildingId) return;

                    setRooms((current) => [...current, { ...draft, name: draft.name.trim() }]);
                    setRoomDrafts((current) => current.filter((_, i) => i !== index));
                    setRoomErrors({});
                    setNotice(t('room.added'));
                  }}
                  onCancel={() => {
                    setRoomDrafts((current) => current.filter((_, i) => i !== index));
                    setRoomErrors({});
                  }}
                />
              </DraftCard>
            ))}

            {rooms.length > 0 && (
              <ul className="mt-4 space-y-1 text-start text-sm text-gray">
                {rooms.map((item, index) => (
                  <li key={`${item.name}-${index}`}>
                    {item.name} — {t(ROOM_TYPE_LABEL[item.type])}
                  </li>
                ))}
              </ul>
            )}
          </SectionBox>

          <SectionBox
            title={t('gate.title')}
            subtitle={t('gate.subtitle')}
            addLabel={t('gate.add')}
            onAdd={() => setGateDrafts((current) => [...current, { ...EMPTY_GATE }])}
          >
            {gateDrafts.map((draft, index) => (
              <DraftCard key={index}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <AuthInput
                    variant="boxed"
                    id={`gate-name-${index}`}
                    label={t('gate.name')}
                    value={draft.name}
                    error={gateErrors[index]?.name}
                    onChange={(value) => {
                      setGateDrafts((current) =>
                        current.map((item, i) => (i === index ? { ...item, name: value } : item))
                      );
                      setGateErrors((current) => ({
                        ...current,
                        [index]: { ...current[index], name: undefined },
                      }));
                    }}
                  />
                  <div>
                    <label
                      htmlFor={`gate-type-${index}`}
                      className="mb-2 block text-start text-[0.75rem] font-medium text-text-color"
                    >
                      {t('gate.type')}
                    </label>
                    <select
                      id={`gate-type-${index}`}
                      value={draft.type}
                      onChange={(event) =>
                        setGateDrafts((current) =>
                          current.map((item, i) =>
                            i === index
                              ? { ...item, type: event.target.value as GateInput['type'] }
                              : item
                          )
                        )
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
                    id={`gate-location-${index}`}
                    label={t('gate.location')}
                    helper={t('gate.helper')}
                    value={draft.coordinates}
                    onChange={(value) =>
                      setGateDrafts((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, coordinates: value } : item
                        )
                      )
                    }
                  />
                  <AuthInput
                    variant="boxed"
                    id={`gate-supervisor-${index}`}
                    label={t('gate.supervisor')}
                    value={draft.supervisor}
                    error={gateErrors[index]?.supervisor}
                    onChange={(value) => {
                      setGateDrafts((current) =>
                        current.map((item, i) => (i === index ? { ...item, supervisor: value } : item))
                      );
                      setGateErrors((current) => ({
                        ...current,
                        [index]: { ...current[index], supervisor: undefined },
                      }));
                    }}
                  />
                </div>
                <DraftActions
                  saveLabel={t('save')}
                  cancelLabel={t('cancel')}
                  onSave={() => {
                    const found = {
                      name: draft.name.trim() ? undefined : t('errors.required'),
                      supervisor: draft.supervisor.trim() ? undefined : t('errors.required'),
                    };
                    setGateErrors((current) => ({ ...current, [index]: found }));
                    if (found.name || found.supervisor) return;

                    setGates((current) => [
                      ...current,
                      { ...draft, name: draft.name.trim(), supervisor: draft.supervisor.trim() },
                    ]);
                    setGateDrafts((current) => current.filter((_, i) => i !== index));
                    setGateErrors({});
                    setNotice(t('gate.added'));
                  }}
                  onCancel={() => {
                    setGateDrafts((current) => current.filter((_, i) => i !== index));
                    setGateErrors({});
                  }}
                />
              </DraftCard>
            ))}

            {gates.length > 0 && (
              <ul className="mt-4 space-y-1 text-start text-sm text-gray">
                {gates.map((item, index) => (
                  <li key={`${item.name}-${index}`}>
                    {item.name} — {t(GATE_TYPE_LABEL[item.type])}
                  </li>
                ))}
              </ul>
            )}
          </SectionBox>

          <SectionBox
            title={t('assembly.title')}
            subtitle={t('assembly.subtitle')}
            addLabel={t('assembly.add')}
            onAdd={() => setPointDrafts((current) => [...current, { ...EMPTY_POINT }])}
          >
            {pointDrafts.map((draft, index) => (
              <DraftCard key={index}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <AuthInput
                    variant="boxed"
                    id={`point-name-${index}`}
                    label={t('assembly.name')}
                    value={draft.name}
                    error={pointErrors[index]?.name}
                    onChange={(value) => {
                      setPointDrafts((current) =>
                        current.map((item, i) => (i === index ? { ...item, name: value } : item))
                      );
                      setPointErrors((current) => ({
                        ...current,
                        [index]: { ...current[index], name: undefined },
                      }));
                    }}
                  />
                  <AuthInput
                    variant="boxed"
                    id={`point-location-${index}`}
                    label={t('assembly.location')}
                    value={draft.location}
                    error={pointErrors[index]?.location}
                    onChange={(value) => {
                      setPointDrafts((current) =>
                        current.map((item, i) => (i === index ? { ...item, location: value } : item))
                      );
                      setPointErrors((current) => ({
                        ...current,
                        [index]: { ...current[index], location: undefined },
                      }));
                    }}
                  />
                  <AuthInput
                    variant="boxed"
                    id={`point-capacity-${index}`}
                    label={t('assembly.capacity')}
                    value={String(draft.capacity || '')}
                    inputMode="numeric"
                    onChange={(value) =>
                      setPointDrafts((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, capacity: Number(value) || 0 } : item
                        )
                      )
                    }
                  />
                </div>
                <DraftActions
                  saveLabel={t('save')}
                  cancelLabel={t('cancel')}
                  onSave={() => {
                    const found = {
                      name: draft.name.trim() ? undefined : t('errors.required'),
                      location: draft.location.trim() ? undefined : t('errors.required'),
                    };
                    setPointErrors((current) => ({ ...current, [index]: found }));
                    if (found.name || found.location) return;

                    setAssemblyPoints((current) => [
                      ...current,
                      { ...draft, name: draft.name.trim(), location: draft.location.trim() },
                    ]);
                    setPointDrafts((current) => current.filter((_, i) => i !== index));
                    setPointErrors({});
                    setNotice(t('assembly.added'));
                  }}
                  onCancel={() => {
                    setPointDrafts((current) => current.filter((_, i) => i !== index));
                    setPointErrors({});
                  }}
                />
              </DraftCard>
            ))}

            {assemblyPoints.length > 0 && (
              <ul className="mt-4 space-y-1 text-start text-sm text-gray">
                {assemblyPoints.map((item, index) => (
                  <li key={`${item.name}-${index}`}>
                    {item.name} — {item.location}
                  </li>
                ))}
              </ul>
            )}
          </SectionBox>

          {notice ? (
            <p role="status" className="mb-4 text-start text-sm text-finance-500">
              {notice}
            </p>
          ) : null}

          {formError && (
            <p role="alert" className="mb-4 text-start text-sm text-error-500">
              {formError}
            </p>
          )}

          <div className="flex justify-start pb-16">
            <Button
              type="submit"
              variant="primary"
              size="large"
              loading={onboarding.isPending}
              className="w-[17.35rem] rounded-auth-button text-base"
            >
              {onboarding.isPending ? t('saving') : t('confirm')}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
