'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { formatDuration } from '@/lib/league/format';
import { importGame, type ImportResult, type Season } from '@/lib/league/import-game';
import { standings } from '@/lib/league/standings';

/**
 * Zápis hry po zápase. Všechno se počítá v prohlížeči a nikam se neodesílá: ze souboru z ovládací
 * aplikace vznikne nový season.json ke stažení. Se serverem ho nahradí serverová akce.
 */
export function ImportGame({ season, rosters, sample }: { season: Season; rosters: Record<string, string[]>; sample: unknown }) {
  const t = useTranslations('adminPage');
  const [result, setResult] = useState<ImportResult | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const take = (data: unknown) => setResult(importGame(season, rosters, data));

  async function read(file: File) {
    let data: unknown = null;
    try {
      data = JSON.parse(await file.text());
    } catch {
      // Nečitelný soubor odmítne importGame stejně jako cizí JSON.
    }
    take(data);
  }

  function download(content: Season) {
    const url = URL.createObjectURL(new Blob([`${JSON.stringify(content, null, 2)}\n`], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'season.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const summary = () => {
    if (!result) return null;
    if ('error' in result) return <p data-import-error className="text-[15px] leading-6 text-red-text">{t(`importErrors.${result.error}`, { detail: result.detail })}</p>;
    const { match, game, number, replaced } = result;
    const [a, b] = [match.teamA, match.teamB].map((slug) => result.season.teams.find((team) => team.slug === slug)!);
    return (
      <div data-import-result className="border-t border-line pt-5">
        <p className="font-display text-[26px] leading-none font-black text-iv uppercase">
          {a!.tag} {match.score!.a} : {match.score!.b} {b!.tag}
        </p>
        <p className="mt-2 text-[14px] leading-[21px] text-mu">
          {t(replaced ? 'importReplaced' : 'importAdded', { number, time: formatDuration(game.durationSec) })}
        </p>
        {match.phase !== 'swiss' && (
          <p className="mt-2 text-[14px] leading-[21px] text-iv">
            {match.status === 'finished'
              ? t('importThrough', { phase: match.phase, team: (match.score!.a > match.score!.b ? a : b)!.name })
              : t('importSeries', { format: match.format })}
          </p>
        )}
        {match.phase === 'swiss' && (
          <table className="mt-4 w-full max-w-[420px] text-left text-[15px] leading-6">
            <caption className="pb-1 text-left text-[13px] text-dm">{t('importStandings')}</caption>
            <tbody>
              {standings(result.season.teams, result.season.matches).map(({ team, wins, losses }, index) => (
                <tr key={team.slug} className="border-b border-line text-mu">
                  <td className="w-8 py-1.5 text-dm">{index + 1}</td>
                  <th scope="row" className={`font-normal ${team === a || team === b ? 'text-iv' : ''}`}>{team.name}</th>
                  <td className="text-right">{wins} – {losses}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="mt-4 text-[14px] leading-[21px] text-mu">{t('importNotSaved')}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary cursor-pointer" onClick={() => download(result.season)}>{t('importDownload')}</button>
          <button type="button" className="btn btn-ghost h-12 cursor-pointer" onClick={() => setResult(null)}>{t('importDiscard')}</button>
        </div>
      </div>
    );
  };

  return (
    <section aria-labelledby="import" className="border border-line2 bg-field p-6">
      <h2 id="import" className="text-[24px] leading-none text-iv">{t('import')}</h2>
      <p className="mt-3 max-w-[640px] text-[14px] leading-[21px] text-mu">{t('importText')}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          aria-label={t('importFile')}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void read(file);
          }}
        />
        <button type="button" className="btn btn-ghost cursor-pointer" onClick={() => input.current?.click()}>{t('importFile')}</button>
        <button type="button" className="btn btn-ghost cursor-pointer" onClick={() => take(sample)}>{t('importSample')}</button>
      </div>
      <div role="status" className={result ? 'mt-5' : ''}>{summary()}</div>
    </section>
  );
}
