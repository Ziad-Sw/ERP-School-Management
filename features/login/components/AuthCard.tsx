'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/lib/i18n/navigation';
import { cn } from '@/lib/utils';

type AuthCardProps = {
  children: React.ReactNode;
  backHref?: string;
  className?: string;
};

/**
 * The 588×619 auth card from the Figma login frame: #FAFAFA, radius 30,
 * no border and no shadow, with a 345px form column inside (≈121px padding).
 *
 * The content is one block centred in the card, so a short screen (recovery)
 * sits in the middle with equal air above and below instead of clinging to
 * the top. The back control is the first item in that block, at the
 * inline-start, with a real gap under it rather than floating over the title.
 */
export function AuthCard({ children, backHref, className }: AuthCardProps) {
  const locale = useLocale();
  const t = useTranslations('Login.common');
  const isRtl = locale === 'ar';

  return (
    <div
      className={cn(
        'flex min-h-[30.95rem] w-[29.4rem] flex-col justify-center rounded-auth-card bg-auth-card px-[6.05rem] py-10',
        className
      )}
    >
      {backHref && (
        <Link
          href={backHref}
          aria-label={t('back')}
          className="mb-6 inline-flex h-6 w-6 shrink-0 items-center justify-center self-start text-text-color transition-opacity hover:opacity-70"
        >
          {isRtl ? <ArrowRight /> : <ArrowLeft />}
        </Link>
      )}
      {children}
    </div>
  );
}
