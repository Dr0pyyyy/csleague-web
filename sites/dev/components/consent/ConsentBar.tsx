'use client';

import type { Choice } from '@/lib/consent';
import { ConsentShell } from './ConsentShell';

export type BarTexts = Record<'title' | 'introNoAnalytics' | 'privacy' | 'acceptAll' | 'necessaryOnly' | 'settings' | 'settingsTitle', string>;

export function ConsentBar({
  texts: t,
  privacyHref,
  onDecide,
  onSettings,
}: {
  texts: BarTexts;
  privacyHref: string;
  onDecide: (choice: Choice) => void;
  onSettings: (opener: HTMLElement) => void;
}) {
  return (
    <ConsentShell role="region" aria-label={t.settingsTitle} className="consent-bar">
      <h2 className="text-[26px] leading-none text-iv">{t.title}</h2>
      <p className="mt-3 text-[15px] leading-[1.55] text-mu">
        {t.introNoAnalytics}{' '}
        {/* Obyčejný odkaz: kotva funguje i na stránce, která je zrovna otevřená. */}
        <a href={privacyHref} className="link underline underline-offset-4">
          {t.privacy}
        </a>
      </p>
      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
        <button type="button" onClick={() => onDecide({ embeds: true, analytics: false })} className="btn btn-primary cursor-pointer">
          {t.acceptAll}
        </button>
        <button type="button" onClick={() => onDecide({ embeds: false, analytics: false })} className="btn btn-ghost h-12 cursor-pointer">
          {t.necessaryOnly}
        </button>
        <button
          type="button"
          onClick={(event) => onSettings(event.currentTarget)}
          className="link cursor-pointer self-start border-b border-current py-1 font-cond text-[14px] leading-5 font-semibold text-mu uppercase md:ml-auto md:self-center"
        >
          {t.settings}
        </button>
      </div>
    </ConsentShell>
  );
}
