'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Smartphone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { Link, useRouter } from '@/lib/i18n/navigation';

import { normalizeApiError } from '../api';
import { useLogin } from '../hooks/useLogin';
import { createLoginSchema, type LoginValues } from '../schemas';
import { DEMO_CREDENTIALS, LOCK_DURATION_SECONDS, MAX_FAILED_ATTEMPTS } from '../types';
import { AuthCard } from './AuthCard';
import { AuthCardFooter } from './AuthCardFooter';
import { AuthCardHeader } from './AuthCardHeader';
import { AuthInput } from './AuthInput';
import { DemoButton, DemoHint } from './DemoAccess';

export function LoginForm() {
  const t = useTranslations('Login');
  const router = useRouter();
  const login = useLogin();

  const [formError, setFormError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedFor, setLockedFor] = useState(0);

  const schema = useMemo(
    () =>
      createLoginSchema({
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
  } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { phone: '', password: '' },
  });

  const phone = watch('phone');
  const password = watch('password');
  const isLocked = lockedFor > 0;

  useEffect(() => {
    if (lockedFor <= 0) return;
    const timer = window.setInterval(() => {
      setLockedFor((seconds) => (seconds <= 1 ? 0 : seconds - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockedFor]);

  function onSuccess() {
    router.push('/onboarding');
  }

  function onError(error: unknown) {
    const normalized = normalizeApiError(error);
    setFormError(
      normalized.code === 'INVALID_CREDENTIALS'
        ? t('errors.invalidCredentials')
        : t('errors.generic')
    );
    setFailedAttempts((attempts) => {
      const next = attempts + 1;
      if (next >= MAX_FAILED_ATTEMPTS) {
        setLockedFor(LOCK_DURATION_SECONDS);
        return 0;
      }
      return next;
    });
  }

  function submit(values: LoginValues) {
    setFormError(null);
    login.mutate(values, { onSuccess, onError });
  }

  function quickDemoLogin() {
    setFormError(null);
    setValue('phone', DEMO_CREDENTIALS.phone);
    setValue('password', DEMO_CREDENTIALS.password);
    login.mutate({ ...DEMO_CREDENTIALS }, { onSuccess, onError });
  }

  const busy = isSubmitting || login.isPending;

  return (
    <AuthCard>
      <AuthCardHeader
        title={t('login.title')}
        lines={[t('login.subtitleLine1'), t('login.subtitleLine2')]}
      />

      <DemoHint />

      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4" noValidate>
        <AuthInput
          id="login-phone"
          value={phone}
          onChange={(value) => setValue('phone', value, { shouldValidate: true })}
          placeholder={t('login.phonePlaceholder')}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={11}
          icon={<Smartphone size={18} />}
          error={errors.phone?.message}
        />
        <AuthInput
          id="login-password"
          value={password}
          onChange={(value) => setValue('password', value, { shouldValidate: true })}
          placeholder={t('login.passwordPlaceholder')}
          type="password"
          autoComplete="current-password"
          icon={<Lock size={18} />}
          error={errors.password?.message}
        />

        <div className="text-start">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-auth-link hover:underline"
          >
            {t('login.forgotPassword')}
          </Link>
        </div>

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
          disabled={isLocked}
          className="rounded-auth-button text-base"
        >
          {isLocked
            ? t('errors.locked', { seconds: lockedFor })
            : busy
              ? t('login.submitting')
              : t('login.submit')}
        </Button>
      </form>

      <DemoButton onQuickLogin={quickDemoLogin} disabled={busy || isLocked} />

      <AuthCardFooter
        question={t('login.footerQuestion')}
        linkLabel={t('login.footerLink')}
        href="/signup"
      />
    </AuthCard>
  );
}
