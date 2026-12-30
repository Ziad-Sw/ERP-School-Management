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
import { AssemblyPointDialog } from './onboarding/AssemblyPointDialog';
import { BuildingDialog } from './onboarding/BuildingDialog';
import { GateDialog } from './onboarding/GateDialog';
import { RoomDialog } from './onboarding/RoomDialog';

/** The draft survives leaving the step, so coming back finds the same entries. */
const DRAFT_KEY = 'school-setup-draft';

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

type Dialog = 'building' | 'room' | 'gate' | 'point' | null;

function SectionBlock({
  title,
  subtitle,
  addLabel,
  emptyLabel,
  notice,
  items,
  onAdd,
}: {
  title: string;
  subtitle: string;
  addLabel: string;
  emptyLabel: string;
  notice?: string | null;
  items: { key: string; label: string; meta?: string }[];
  onAdd: () => void;
}) {
  return (
    <section className="mb-6 rounded-md border border-form-box-border bg-auth-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 text-start">
          <h2 className="text-lg font-bold text-text-color">{title}</h2>
          <p className="mt-1 text-sm text-gray">{subtitle}</p>
        </div>
        <Button type="button" variant="primary" size="medium" onClick={onAdd}>
          {addLabel}
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 text-start text-sm text-gray">{emptyLabel}</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((item) => (
            <li
              key={item.key}
              className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-form-box-border bg-white px-4 py-2 text-start text-sm text-text-color"
            >
              <span className="min-w-0 truncate">{item.label}</span>
              {item.meta ? <span className="shrink-0 text-xs text-gray">{item.meta}</span> : null}
            </li>
          ))}
        </ul>
      )}

      {notice ? (
        <p role="status" className="mt-3 text-start text-sm text-finance-500">
          {notice}
        </p>
      ) : null}
    </section>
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

  const [buildings, setBuildings] = useState<BuildingInput[]>([]);
  const [rooms, setRooms] = useState<RoomInput[]>([]);
  const [gates, setGates] = useState<GateInput[]>([]);
  const [assemblyPoints, setAssemblyPoints] = useState<AssemblyPointInput[]>([]);
  const [openDialog, setOpenDialog] = useState<Dialog>(null);
  const [notice, setNotice] = useState<{ section: string; message: string } | null>(null);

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

  return (
    <main className="h-screen w-full bg-white">
      <form
        onSubmit={submitAll}
        className="flex h-full w-full flex-col"
      >
      <header className="shrink-0 border-b border-form-box-border bg-white">
        <div className="mx-auto flex w-full max-w-[63.4rem] flex-wrap items-start justify-between gap-4 px-6 py-5">
          <div className="min-w-0 text-start">
            <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
            <p className="mt-2 text-base text-gray">{t('subtitle')}</p>
          </div>
          <Button type="button" variant="outline" size="medium" onClick={skip}>
            {t('skip')}
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[63.4rem] px-6 py-8">
          <SectionBlock
            title={t('building.title')}
            subtitle={t('building.subtitle')}
            addLabel={t('building.add')}
            emptyLabel={t('building.empty')}
            notice={notice?.section === 'building' ? notice.message : null}
            items={buildings.map((item, index) => ({
              key: `${item.code}-${index}`,
              label: item.name,
              meta: item.code,
            }))}
            onAdd={() => setOpenDialog('building')}
          />

          <SectionBlock
            title={t('room.title')}
            subtitle={t('room.subtitle')}
            addLabel={t('room.add')}
            emptyLabel={t('room.empty')}
            notice={notice?.section === 'room' ? notice.message : null}
            items={rooms.map((item, index) => ({
              key: `${item.name}-${index}`,
              label: item.name,
              meta: t(ROOM_TYPE_LABEL[item.type]),
            }))}
            onAdd={() => setOpenDialog('room')}
          />

          <SectionBlock
            title={t('gate.title')}
            subtitle={t('gate.subtitle')}
            addLabel={t('gate.add')}
            emptyLabel={t('gate.empty')}
            notice={notice?.section === 'gate' ? notice.message : null}
            items={gates.map((item, index) => ({
              key: `${item.name}-${index}`,
              label: item.name,
              meta: t(GATE_TYPE_LABEL[item.type]),
            }))}
            onAdd={() => setOpenDialog('gate')}
          />

          <SectionBlock
            title={t('assembly.title')}
            subtitle={t('assembly.subtitle')}
            addLabel={t('assembly.add')}
            emptyLabel={t('assembly.empty')}
            notice={notice?.section === 'assembly' ? notice.message : null}
            items={assemblyPoints.map((item, index) => ({
              key: `${item.name}-${index}`,
              label: item.name,
              meta: item.location,
            }))}
            onAdd={() => setOpenDialog('point')}
          />
        </div>
      </div>

      <footer className="shrink-0 border-t border-form-box-border bg-white">
        <div className="mx-auto flex w-full max-w-[63.4rem] flex-wrap items-center justify-between gap-4 px-6 py-4">
          {formError ? (
            <p role="alert" className="text-start text-sm text-error-500">
              {formError}
            </p>
          ) : (
            <span />
          )}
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
      </footer>
      </form>

      {openDialog === 'building' ? (
        <BuildingDialog
          onCancel={() => setOpenDialog(null)}
          onSave={(value) => {
            setBuildings((current) => [...current, value]);
            setOpenDialog(null);
            setNotice({ section: 'building', message: t('building.added') });
          }}
        />
      ) : null}

      {openDialog === 'room' ? (
        <RoomDialog
          buildings={buildings}
          onCancel={() => setOpenDialog(null)}
          onSave={(value) => {
            setRooms((current) => [...current, value]);
            setOpenDialog(null);
            setNotice({ section: 'room', message: t('room.added') });
          }}
        />
      ) : null}

      {openDialog === 'gate' ? (
        <GateDialog
          onCancel={() => setOpenDialog(null)}
          onSave={(value) => {
            setGates((current) => [...current, value]);
            setOpenDialog(null);
            setNotice({ section: 'gate', message: t('gate.added') });
          }}
        />
      ) : null}

      {openDialog === 'point' ? (
        <AssemblyPointDialog
          onCancel={() => setOpenDialog(null)}
          onSave={(value) => {
            setAssemblyPoints((current) => [...current, value]);
            setOpenDialog(null);
            setNotice({ section: 'assembly', message: t('assembly.added') });
          }}
        />
      ) : null}
    </main>
  );
}
