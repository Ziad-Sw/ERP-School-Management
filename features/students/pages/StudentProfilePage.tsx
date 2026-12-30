'use client';

import {
  AlertCircle,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  CreditCard,
  Droplet,
  FileUp,
  Flag,
  GraduationCap,
  Hash,
  Heart,
  Link2,
  List,
  Mail,
  MapPin,
  Percent,
  Phone,
  Pill,
  Plus,
  Stethoscope,
  User,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useAuthHydrated } from '@/hooks/useAuthHydrated';
import { useRouter } from '@/lib/i18n/navigation';
import { useAuthStore } from '@/store/authStore';

import { AddStudentDialog } from '../components/AddStudentDialog';
import { ProfileCard, ProfileField } from '../components/ProfileCard';
import { useStudent } from '../hooks/useStudent';

/**
 * Frame جميع بيانات الطالب و ادارتها (node 3-19969): the page title, one action
 * row above the cards, then four read-only cards - بيانات الطالب,
 * بيانات ولي الأمر, البيانات الصحية, البيانات الأكاديمية - each with its own
 * تعديل button at the bottom inline end. The academic card's boxes are link
 * rows with a trailing chevron.
 */
export function StudentProfilePage({ studentId }: { studentId: string }) {
  const t = useTranslations('Students.profile');
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthHydrated();
  const student = useStudent(studentId);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  const profile = student.data;

  if (student.isLoading) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('loading')}</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex-1 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
        <p className="py-16 text-center text-sm text-gray">{t('notFound')}</p>
      </div>
    );
  }

  const editHref = () => router.push(`/students/${profile.id}/edit`);
  const enrollmentHref = () => router.push(`/students/${profile.id}/enrollment`);
  const notifyHref = () => router.push(`/students/${profile.id}/notify`);

  return (
    <div className="flex-1 space-y-6 px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
      <header className="text-start">
        <h1 className="text-[1.6rem] font-bold text-text-color">{t('title')}</h1>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="primary" size="small" iconLeft={<Bell />} onClick={notifyHref}>
          {t('actions.notify')}
        </Button>

        <span className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="small" iconLeft={<User />} onClick={editHref}>
            {t('actions.edit')}
          </Button>
          <Button variant="outline" size="small" iconLeft={<FileUp />} onClick={() => router.push('/students')}>
            {t('actions.import')}
          </Button>
          <Button variant="outline" size="small" iconLeft={<Plus />} onClick={() => setAddOpen(true)}>
            {t('actions.add')}
          </Button>
        </span>
      </div>

      <ProfileCard title={t('cards.student')} editLabel={t('edit')} onEdit={editHref}>
        <ProfileField icon={<User />} label={t('fields.fullName')} value={profile.fullName} />
        <ProfileField icon={<CalendarDays />} label={t('fields.birthDate')} value={profile.birthDate} />
        <ProfileField
          icon={<User />}
          label={t('fields.gender')}
          value={t(`genders.${profile.gender}`)}
        />
        <ProfileField icon={<Mail />} label={t('fields.email')} value={profile.email} />
        <ProfileField icon={<CreditCard />} label={t('fields.nationalId')} value={profile.nationalId} />
        <ProfileField icon={<Hash />} label={t('fields.studentCode')} value={profile.studentCode} />
        <ProfileField icon={<CreditCard />} label={t('fields.egyptianNumber')} value={profile.egyptianNumber} />
        <ProfileField icon={<Heart />} label={t('fields.religion')} value={profile.religion} />
        <ProfileField icon={<MapPin />} label={t('fields.address')} value={profile.address} />
        <ProfileField icon={<BookOpen />} label={t('fields.educationLevel')} value={profile.educationLevel} />
        <ProfileField icon={<Flag />} label={t('fields.nationality')} value={profile.nationality} />
      </ProfileCard>

      <ProfileCard title={t('cards.guardian')} editLabel={t('edit')} onEdit={editHref}>
        <ProfileField icon={<User />} label={t('fields.fatherName')} value={profile.father.name} />
        <ProfileField icon={<Mail />} label={t('fields.fatherEmail')} value={profile.father.email} />
        <ProfileField
          icon={<CreditCard />}
          label={t('fields.fatherNationalId')}
          value={profile.father.nationalId}
        />
        <ProfileField icon={<Phone />} label={t('fields.fatherPhone')} value={profile.father.phone} />
        <ProfileField icon={<Link2 />} label={t('fields.relation')} value={profile.father.relation} />
        <ProfileField icon={<Flag />} label={t('fields.fatherNationality')} value={profile.father.nationality} />
        <ProfileField icon={<User />} label={t('fields.motherName')} value={profile.mother.name} />
        <ProfileField icon={<Mail />} label={t('fields.motherEmail')} value={profile.mother.email} />
        <ProfileField
          icon={<CreditCard />}
          label={t('fields.motherNationalId')}
          value={profile.mother.nationalId}
        />
        <ProfileField icon={<Phone />} label={t('fields.motherPhone')} value={profile.mother.phone} />
        <ProfileField icon={<Flag />} label={t('fields.motherNationality')} value={profile.mother.nationality} />
      </ProfileCard>

      <ProfileCard title={t('cards.health')} editLabel={t('edit')} onEdit={editHref}>
        <ProfileField icon={<Heart />} label={t('fields.weight')} value={profile.health.weight} />
        <ProfileField icon={<Hash />} label={t('fields.height')} value={profile.health.height} />
        <ProfileField
          icon={<AlertCircle />}
          label={t('fields.chronicIllness')}
          value={profile.health.chronicIllness}
        />
        <ProfileField icon={<Pill />} label={t('fields.dailyMedication')} value={profile.health.dailyMedication} />
        <ProfileField icon={<Droplet />} label={t('fields.bloodType')} value={profile.health.bloodType} />
        <ProfileField icon={<AlertCircle />} label={t('fields.allergy')} value={profile.health.allergy} />
        <ProfileField icon={<Building2 />} label={t('fields.hospital')} value={profile.health.hospital} />
        <ProfileField icon={<Stethoscope />} label={t('fields.doctorName')} value={profile.health.doctorName} />
        <ProfileField icon={<Phone />} label={t('fields.doctorPhone')} value={profile.health.doctorPhone} />
      </ProfileCard>

      <ProfileCard title={t('cards.academic')} editLabel={t('edit')} onEdit={editHref}>
        <ProfileField icon={<List />} label={t('fields.subjectsAndGrades')} onOpen={enrollmentHref} />
        <ProfileField icon={<Percent />} label={t('fields.percentage')} onOpen={enrollmentHref} />
        <ProfileField icon={<GraduationCap />} label={t('fields.level')} onOpen={enrollmentHref} />
        <ProfileField icon={<CalendarDays />} label={t('fields.studyYears')} onOpen={enrollmentHref} />
      </ProfileCard>

      {addOpen ? <AddStudentDialog onClose={() => setAddOpen(false)} /> : null}
    </div>
  );
}
