import type { Role } from '../league/types';

/** Role v týmu. Mimo test-session.ts, protože je používá i serverová stránka. */
export const MAIN_ROLES = ['top', 'jungle', 'mid', 'bot', 'support'] as const satisfies readonly Role[];
export const TEAM_ROLES = [...MAIN_ROLES, 'sub1', 'sub2'] as const satisfies readonly Role[];
