import type { Locale } from '@/i18n/routing';

/** Stav položky; popisky stavů jsou v messages/*.json → timeline. */
export type TimelineStatus = 'done' | 'now' | 'planned';
type Entry = { date: string; title: string; text: string };
export type TimelineItem = { id: string; status: TimelineStatus } & Record<Locale, Entry>;

/** Časová osa „Kde jsme“ na úvodní stránce. Když se něco změní, stačí upravit tenhle soubor. */
export const timeline: TimelineItem[] = [
  {
    id: 'brand',
    status: 'done',
    cs: { date: '22. 12. 2026', title: 'Brand a web', text: 'Název, znak, barvy a první verze webu.' },
    en: { date: '22 Dec 2026', title: 'Brand and website', text: 'Name, emblem, colours and the first version of the website.' },
  },
  {
    id: 'riot',
    status: 'now',
    cs: { date: '30. 12. 2026', title: 'Žádost u Riotu', text: 'Odesíláme žádost o produkční API klíč.' },
    en: { date: '30 Dec 2026', title: 'Riot application', text: 'We are submitting our application for a production API key.' },
  },
  {
    id: 'discord',
    status: 'planned',
    cs: { date: 'Leden 2027', title: 'Discord a nábor', text: 'Otevíráme Discord, hledáme castery a adminy.' },
    en: { date: 'January 2027', title: 'Discord and recruitment', text: 'We are opening our Discord and looking for casters and admins.' },
  },
  {
    id: 'first-blood',
    status: 'planned',
    cs: { date: '15. 1. 2027', title: 'Oznámení First Blood', text: 'První turnaj CSL a otevření přihlášek.' },
    en: { date: '15 Jan 2027', title: 'First Blood announcement', text: 'The first CSL tournament and the opening of registration.' },
  },
  {
    id: 'finale',
    status: 'planned',
    cs: { date: '28. 2. – 1. 3. 2027', title: 'Finále First Blood', text: 'Play-off a finále v Bo5, naživo s komentářem.' },
    en: { date: '28 Feb – 1 Mar 2027', title: 'First Blood final', text: 'Play-offs and a Bo5 final, live with commentary.' },
  },
  {
    id: 'split-1',
    status: 'planned',
    cs: { date: 'Jaro 2027', title: 'Split 1', text: 'První řádná sezóna ligy. Vítěz First Blood má jisté místo.' },
    en: { date: 'Spring 2027', title: 'Split 1', text: 'The first regular season of the league. The winner of First Blood has a guaranteed spot.' },
  },
];
