'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Smartphone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { useRouter } from '@/lib/i18n/navigation';

import { normalizeApiError } from '../api';
import { useForgotPassword } from '../hooks/usePasswordRecovery';
import { useRecoveryFlow } from '../hooks/useRecoveryFlow';
import { createForgotSchema, type ForgotValues } from '../schemas';
import { AuthCard } from './AuthCard';
import { AuthCardHeader } from './AuthCardHeader';
import { AuthInput } from './AuthInput';

export function PhoneForm() {
  const t = useTranslations('Login');
  const router = useRouter();
  const forgot = useForgotPassword();
  const { startFlow } = useRecoveryFlow();
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      createForgotSchema({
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
  } = useForm<ForgotValues>({
    resolver: zodResolver(schema),
    defaultValues: { phone: '' },
  });

  const phone = watch('phone');
  const busy = isSubmitting || forgot.isPending;

  function submit(values: ForgotValues) {
    setPhoneError(null);
    forgot.mutate(values, {
      onSuccess: () => {
        startFlow(values.phone);
        router.push('/verify-code');
      },
      onError: (error) => {
        const normalized = normalizeApiError(error);
        setPhoneError(
          normalized.code === 'PHONE_NOT_FOUND'
            ? t('forgot.phoneNotFound')
            : normalized.fieldErrors.phone ?? t('errors.generic')
        );
      },
    });
  }

  return (
    <AuthCard backHref="/login">
      <AuthCardHeader
        title={t('forgot.title')}
        lines={[t('forgot.subtitleLine1'), t('forgot.subtitleLine2')]}
      />

      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4" noValidate>
        <AuthInput
          id="forgot-phone"
          value={phone}
          onChange={(value) => setValue('phone', value, { shouldValidate: true })}
          placeholder={t('forgot.phonePlaceholder')}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={11}
          icon={<Smartphone size={18} />}
          error={errors.phone?.message ?? phoneError}
        />

        <Button
          type="submit"
          variant="primary"
          size="large"
          fullWidth
          loading={busy}
          className="mt-2 rounded-auth-button text-base"
        >
          {busy ? t('forgot.submitting') : t('forgot.submit')}
        </Button>
      </form>
    </AuthCard>
  );
}
