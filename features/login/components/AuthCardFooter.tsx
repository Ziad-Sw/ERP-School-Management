'use client';

import { Link } from '@/lib/i18n/navigation';

export function AuthCardFooter({
  question,
  linkLabel,
  href,
}: {
  question: string;
  linkLabel: string;
  href: string;
}) {
  return (
    <p className="mt-6 text-center text-[0.75rem] text-text-color">
      {question}{' '}
      <Link href={href} className="font-medium text-brand-600 hover:underline">
        {linkLabel}
      </Link>
    </p>
  );
}
