'use client';

import { useState, type ReactNode } from 'react';
import type { Phase } from '@/lib/league/types';
import { MatchRow, type MatchRowView } from './match-row';

type Day = { key: string; title: string; note: string; matches: (MatchRowView & { phase: Phase })[] };

/** Rozpis s filtrem fáze a tabulkou. Na šířku jsou vedle sebe, přepínač Tabulka ukáže jen tabulku. */
export function MatchesView({
  days,
  phases,
  labels,
  title,
  standings,
  standingsId,
}: {
  days: Day[];
  phases: { key: Phase; label: string }[];
  labels: { view: string; schedule: string; standings: string; phase: string; timezone: string; empty: string };
  title: ReactNode;
  standings: ReactNode;
  standingsId: string;
}) {
  const [view, setView] = useState<'schedule' | 'standings'>('schedule');
  const [phase, setPhase] = useState<Phase | null>(null);
  const shown = days
    .map((day) => ({ ...day, matches: day.matches.filter((match) => !phase || match.phase === phase) }))
    .filter((day) => day.matches.length > 0);
  const onlyTable = view === 'standings';

  return (
    <>
      <div className="flex flex-col gap-7 wide:flex-row wide:items-end wide:justify-between">
        {title}
        <Segmented
          label={labels.view}
          options={[
            { label: labels.schedule, pressed: !onlyTable, onClick: () => setView('schedule') },
            { label: labels.standings, pressed: onlyTable, onClick: () => setView('standings') },
          ]}
        />
      </div>
      <div className={`mt-12 grid gap-x-18 gap-y-16 md:mt-20 ${onlyTable ? '' : 'wide:grid-cols-[minmax(0,820fr)_minmax(0,420fr)]'}`}>
        {!onlyTable && (
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <div className="flex max-w-full flex-wrap items-center gap-x-4 gap-y-2">
                <span aria-hidden="true" className="text-[14px] text-dm">{labels.phase}</span>
                <Segmented
                  label={labels.phase}
                  options={phases.map(({ key, label }) => ({
                    label,
                    pressed: phase === key,
                    onClick: () => setPhase(phase === key ? null : key),
                  }))}
                />
              </div>
              <p className="text-[14px] text-dm">{labels.timezone}</p>
            </div>
            <div aria-live="polite">
              {shown.length === 0 && <p className="mt-8 text-mu">{labels.empty}</p>}
              {shown.map((day) => (
                <section key={day.key} aria-label={day.title} className="mt-7 first:mt-6">
                  <h2 className="flex flex-wrap items-baseline gap-x-3.5 border-b border-line pb-2 text-[28px] leading-none text-cr">
                    {day.title}
                    <span className="font-sans text-[14px] leading-5 font-normal text-dm normal-case">{day.note}</span>
                  </h2>
                  <ul>{day.matches.map((match) => <MatchRow key={match.id} match={match} />)}</ul>
                </section>
              ))}
            </div>
          </div>
        )}
        <div id={standingsId} className={onlyTable ? 'grid gap-12 wide:grid-cols-2 wide:gap-x-18 [&>p]:wide:col-span-2' : 'grid content-start gap-12'}>
          {standings}
        </div>
      </div>
    </>
  );
}

function Segmented({ label, options }: { label: string; options: { label: string; pressed: boolean; onClick: () => void }[] }) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full self-start border border-line2 wide:self-auto">
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.pressed}
          onClick={option.onClick}
          className={`btn h-[42px] cursor-pointer border-line2 px-2.5 text-[13px] not-first:border-l md:px-5 md:text-[15px] ${option.pressed ? 'bg-cr text-bk' : 'text-mu hover:text-iv'}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
