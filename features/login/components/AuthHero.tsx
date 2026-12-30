'use client';

import { useTranslations } from 'next-intl';

export function AuthHero() {
  const t = useTranslations('Login.hero');

  return (
    <section className="flex max-w-[28rem] flex-col items-start gap-6 text-start text-text-color-a-button">
      <p className="text-lg font-medium">{t('greeting')}</p>
      <h1 className="text-[2.4rem] font-bold leading-[1.25]">
        {t('titleLine1')}
        <br />
        <span className="font-plex-sans">{t('titleLine2')}</span>
      </h1>
      <p className="max-w-[26rem] text-base leading-7 text-white/80">
        {t('description')}
      </p>
    </section>
  );
}
