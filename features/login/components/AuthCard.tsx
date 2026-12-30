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
 */
export function AuthCard({ children, backHref, className }: AuthCardProps) {
  const locale = useLocale();
  const t = useTranslations('Login.common');
  const isRtl = locale === 'ar';

  return (
    <div
      className={cn(
        'relative flex min-h-[30.95rem] w-[29.4rem] flex-col rounded-auth-card bg-auth-card px-[6.05rem] py-10',
        className
      )}
    >
      {backHref && (
        <Link
          href={backHref}
          aria-label={t('back')}
          className="absolute end-[6.05rem] top-8 inline-flex h-6 w-6 items-center justify-center text-text-color transition-opacity hover:opacity-70"
        >
          {isRtl ? <ArrowRight size={22} /> : <ArrowLeft size={22} />}
        </Link>
      )}
      {children}
    </div>
  );
}
