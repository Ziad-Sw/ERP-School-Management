'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/Button';

import { DEMO_CREDENTIALS } from '../types';

/** The demo credentials line that sits above the login form. */
export function DemoHint() {
  const t = useTranslations('Login.demo');

  return (
    <p className="mb-4 text-center text-[0.65rem] leading-5 text-gray">
      {t('label', {
        phone: DEMO_CREDENTIALS.phone,
        password: DEMO_CREDENTIALS.password,
      })}
    </p>
  );
}

/** The outline button that signs straight in with the demo account. */
export function DemoButton({
  onQuickLogin,
  disabled,
}: {
  onQuickLogin: () => void;
  disabled?: boolean;
}) {
  const t = useTranslations('Login.demo');

  return (
    <Button
      variant="outline"
      size="large"
      fullWidth
      onClick={onQuickLogin}
      disabled={disabled}
      className="mt-3 rounded-auth-button text-base"
    >
      {t('button')}
    </Button>
  );
}
