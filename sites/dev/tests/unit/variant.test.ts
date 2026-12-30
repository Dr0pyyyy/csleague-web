import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

describe('verze pro Riot', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('SITE_VARIANT', 'riot');
    vi.stubEnv('SITE_ENV', 'production');
  });
  afterEach(() => vi.unstubAllEnvs());

  test('česká úvodní stránka je na /cs, ostatní adresy jsou stejné', async () => {
    const { localePath, sourcePath } = await import('@/i18n/paths');
    expect(localePath('/', 'cs')).toBe('/cs');
    expect(localePath('/#kdo-jsme', 'cs')).toBe('/cs#kdo-jsme');
    expect(localePath('/', 'en')).toBe('/en');
    expect(localePath('/pravidla', 'cs')).toBe('/pravidla');
    expect(sourcePath('/cs')).toBe('/');
  });

  test('není indexovaná ani s SITE_ENV=production', async () => {
    const { isIndexed, siteUrl } = await import('@/lib/env');
    expect([isIndexed, siteUrl]).toEqual([false, 'https://riot.csleague.cz']);
  });
});
