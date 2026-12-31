import type { Locale } from '@/i18n/routing';

/** Stav položky; popisky stavů jsou v messages/*.json → timeline. */
export type TimelineStatus = 'done' | 'ongoing' | 'now' | 'planned';
/** `date` je text pro čtenáře a nemusí to být přesný den. Pořadí osy je pořadí v poli, zvýraznění určuje jen `status`. */
type Entry = { date: string; title: string; text: string };
export type TimelineItem = { id: string; status: TimelineStatus } & Record<Locale, Entry>;

/** Časová osa „Kde jsme“ na úvodní stránce. Když se něco změní, stačí upravit tenhle soubor. */
export const timeline: TimelineItem[] = [
  {
    id: 'brand',
    status: 'ongoing',
    cs: { date: 'Listopad 2026', title: 'Značka a web', text: 'Začali jsme pracovat na názvu, znaku, barvách a webu.' },
    en: { date: 'November 2026', title: 'Brand and website', text: 'We started working on the name, emblem, colours and website.' },
  },
  {
    id: 'riot',
    status: 'now',
    cs: { date: '31. 12. 2026', title: 'Žádost u Riotu', text: 'Odesíláme žádost o produkční API klíč.' },
    en: { date: '31 Dec 2026', title: 'Riot application', text: 'We are submitting our application for a production API key.' },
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
    cs: { date: 'Začátek února 2027', title: 'Oznámení First Blood', text: 'První turnaj CSL a otevření přihlášek.' },
    en: { date: 'Early February 2027', title: 'First Blood announcement', text: 'The first CSL tournament and the opening of registration.' },
  },
  {
    id: 'finale',
    status: 'planned',
    cs: { date: 'Zatím neoznámeno', title: 'Finále First Blood', text: 'Play-off a finále v Bo5, naživo s komentářem.' },
    en: { date: 'To be announced', title: 'First Blood final', text: 'Play-offs and a Bo5 final, live with commentary.' },
  },
  {
    id: 'split-1',
    status: 'planned',
    cs: { date: 'Jaro 2027', title: 'Split 1', text: 'První řádná sezóna ligy. Vítěz First Blood má jisté místo.' },
    en: { date: 'Spring 2027', title: 'Split 1', text: 'The first regular season of the league. The winner of First Blood has a guaranteed spot.' },
  },
];
