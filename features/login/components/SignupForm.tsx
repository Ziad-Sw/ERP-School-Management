'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Smartphone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { useRouter } from '@/lib/i18n/navigation';

import { normalizeApiError } from '../api';
import { useSignup } from '../hooks/useLogin';
import { createSignupSchema, type SignupValues } from '../schemas';
import { AuthCard } from './AuthCard';
import { AuthCardFooter } from './AuthCardFooter';
import { AuthCardHeader } from './AuthCardHeader';
import { AuthInput } from './AuthInput';

export function SignupForm() {
  const t = useTranslations('Login');
  const router = useRouter();
  const signup = useSignup();
  const [formError, setFormError] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      createSignupSchema({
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
  } = useForm<SignupValues>({
    resolver: zodResolver(schema),
    defaultValues: { phone: '', password: '', confirmPassword: '' },
  });

  const phone = watch('phone');
  const password = watch('password');
  const confirmPassword = watch('confirmPassword');
  const busy = isSubmitting || signup.isPending;

  function submit(values: SignupValues) {
    setFormError(null);
    signup.mutate(values, {
      onSuccess: () => router.push('/onboarding'),
      onError: (error) => setFormError(normalizeApiError(error).message || t('errors.generic')),
    });
  }

  return (
    <AuthCard>
      <AuthCardHeader
        title={t('signup.title')}
        lines={[t('signup.subtitleLine1'), t('signup.subtitleLine2')]}
      />

      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4" noValidate>
        <AuthInput
          id="signup-phone"
          value={phone}
          onChange={(value) => setValue('phone', value, { shouldValidate: true })}
          placeholder={t('signup.phonePlaceholder')}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={11}
          icon={<Smartphone size={18} />}
          error={errors.phone?.message}
        />
        <AuthInput
          id="signup-password"
          value={password}
          onChange={(value) => setValue('password', value, { shouldValidate: true })}
          placeholder={t('signup.passwordPlaceholder')}
          type="password"
          autoComplete="new-password"
          icon={<Lock size={18} />}
          error={errors.password?.message}
        />
        <AuthInput
          id="signup-confirm-password"
          value={confirmPassword}
          onChange={(value) => setValue('confirmPassword', value, { shouldValidate: true })}
          placeholder={t('signup.confirmPlaceholder')}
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
          {busy ? t('signup.submitting') : t('signup.submit')}
        </Button>
      </form>

      <AuthCardFooter
        question={t('signup.footerQuestion')}
        linkLabel={t('signup.footerLink')}
        href="/login"
      />
    </AuthCard>
  );
}
