'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { useRouter } from '@/lib/i18n/navigation';

import { normalizeApiError } from '../api';
import { useResetPassword } from '../hooks/usePasswordRecovery';
import { useRecoveryFlow } from '../hooks/useRecoveryFlow';
import { createResetSchema, type ResetValues } from '../schemas';
import { AuthCard } from './AuthCard';
import { AuthCardHeader } from './AuthCardHeader';
import { AuthInput } from './AuthInput';

export function ResetPasswordForm() {
  const t = useTranslations('Login');
  const router = useRouter();
  const reset = useResetPassword();
  const { draft, endFlow } = useRecoveryFlow();
  const [formError, setFormError] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      createResetSchema({
        phoneRequired: t('errors.phoneRequired'),
        phoneInvalid: t('errors.phoneInvalid'),
        passwordRequired: t('errors.passwordRequired'),
        passwordMin: t('errors.passwordMin'),
        confirmRequired: t('errors.confirmRequired'),
        passwordsMismatch: t('errors.passwordsMismatch'),
        codeRequired: t('errors.codeRequired'),
      }),
    [t]
  );

  const {
    setValue,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(schema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const newPassword = watch('newPassword');
  const confirmPassword = watch('confirmPassword');
  const busy = isSubmitting || reset.isPending;

  useEffect(() => {
    if (!draft?.phone) router.replace('/forgot-password');
  }, [draft?.phone, router]);

  function submit(values: ResetValues) {
    setFormError(null);
    reset.mutate(
      {
        phone: draft?.phone ?? '',
        code: '',
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      },
      {
        onSuccess: () => {
          endFlow();
          router.push('/login');
        },
        onError: (error) => setFormError(normalizeApiError(error).message || t('errors.generic')),
      }
    );
  }

  return (
    <AuthCard backHref="/verify-code">
      <AuthCardHeader
        title={t('reset.title')}
        lines={[t('reset.subtitleLine1'), t('reset.subtitleLine2')]}
      />

      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4" noValidate>
        <AuthInput
          id="reset-password"
          value={newPassword}
          onChange={(value) => setValue('newPassword', value, { shouldValidate: true })}
          placeholder={t('reset.passwordPlaceholder')}
          type="password"
          autoComplete="new-password"
          icon={<Lock size={18} />}
          error={errors.newPassword?.message}
        />
        <AuthInput
          id="reset-confirm-password"
          value={confirmPassword}
          onChange={(value) => setValue('confirmPassword', value, { shouldValidate: true })}
          placeholder={t('reset.confirmPlaceholder')}
          type="password"
          autoComplete="new-password"
          icon={<Lock size={18} />}
          error={errors.confirmPassword?.message}
        />

        {formError && (
          <p role="alert" className="text-start text-xs text-error-500">
            {formError}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="large"
          fullWidth
          loading={busy}
          className="mt-2 rounded-auth-button text-base"
        >
          {busy ? t('reset.submitting') : t('reset.submit')}
        </Button>
      </form>
    </AuthCard>
  );
}
