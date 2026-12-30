'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useRouter } from '@/lib/i18n/navigation';

import { normalizeApiError } from '../api';
import { useForgotPassword, useVerifyCode } from '../hooks/usePasswordRecovery';
import { useRecoveryFlow } from '../hooks/useRecoveryFlow';
import { OTP_LENGTH, RESEND_COUNTDOWN_SECONDS } from '../types';
import { AuthCard } from './AuthCard';
import { AuthCardHeader } from './AuthCardHeader';
import { OtpInput } from './OtpInput';

function formatCountdown(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function OtpForm() {
  const t = useTranslations('Login');
  const router = useRouter();
  const verify = useVerifyCode();
  const resend = useForgotPassword();
  const { draft, saveVerification } = useRecoveryFlow();

  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const [countdown, setCountdown] = useState(RESEND_COUNTDOWN_SECONDS);

  const phone = draft?.phone ?? '';

  useEffect(() => {
    if (!phone) router.replace('/forgot-password');
  }, [phone, router]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((seconds) => (seconds <= 1 ? 0 : seconds - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setCodeError(false);

    if (code.length !== OTP_LENGTH) {
      setCodeError(true);
      return;
    }

    verify.mutate(
      { phone, code },
      {
        onSuccess: (result) => {
          saveVerification(result);
          router.push('/reset-password');
        },
        onError: (error) => {
          const normalized = normalizeApiError(error);
          setCodeError(normalized.code === 'INVALID_CODE');
        },
      }
    );
  }

  function resendCode() {
    if (countdown > 0 || resend.isPending) return;
    resend.mutate({ phone }, { onSuccess: () => setCountdown(RESEND_COUNTDOWN_SECONDS) });
  }

  const busy = verify.isPending;

  return (
    <AuthCard backHref="/forgot-password">
      <AuthCardHeader title={t('otp.title')} lines={[t('otp.subtitle')]} />

      <p className="mb-6 text-center font-plex-sans text-base font-semibold text-text-color" dir="ltr">
        {phone}
      </p>

      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <OtpInput
          value={code}
          onChange={(value) => {
            setCode(value);
            if (codeError) setCodeError(false);
          }}
          hasError={codeError}
        />

        {codeError && (
          <p role="alert" className="text-center text-sm text-error-500">
            {t('otp.invalidCode')}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="large"
          fullWidth
          loading={busy}
          className="rounded-auth-button text-base"
        >
          {busy ? t('otp.verifying') : t('otp.submit')}
        </Button>
      </form>

      <div className="mt-6 text-center text-sm text-gray">
        {countdown > 0 ? (
          <span>
            {t('otp.resendPrefix')}{' '}
            <span className="font-plex-sans font-semibold text-text-color">
              {formatCountdown(countdown)}
            </span>
          </span>
        ) : (
          <button
            type="button"
            onClick={resendCode}
            className="font-medium text-brand-600 hover:underline"
          >
            {t('otp.resend')}
          </button>
        )}
      </div>
    </AuthCard>
  );
}
