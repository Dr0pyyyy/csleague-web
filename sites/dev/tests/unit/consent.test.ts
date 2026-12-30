import { describe, expect, test } from 'vitest';
import { consentCookie, consentValue, createConsent, findConsentCookie, parseConsent } from '@/lib/consent';
import { playerUrl, watchUrl } from '@/lib/video';

describe('cookie csl_consent', () => {
  const consent = createConsent({ embeds: true, analytics: false }, new Date('2027-01-15T18:00:00.123Z'));

  test('má přesně formát ze zadání', () => {
    expect(JSON.stringify(consent)).toBe('{"v":1,"necessary":true,"embeds":true,"analytics":false,"ts":"2027-01-15T18:00:00Z"}');
  });

  test('zapíše se na 12 měsíců a přečte zpátky', () => {
    const cookie = consentCookie(consentValue(consent), true);
    expect(cookie).toMatch(/; Path=\/; Max-Age=31536000; SameSite=Lax; Secure$/);
    expect(consentCookie('x', false)).not.toContain('Secure');
    expect(parseConsent(findConsentCookie(`jina=1; ${cookie.split('; ')[0]}; dalsi=2`))).toEqual(consent);
    expect(findConsentCookie('xcsl_consent=1')).toBeNull();
  });

  test.each([
    ['nic', null],
    ['poškozená', '%7B%22v%22'],
    ['špatné kódování', '%E0%A4%A'],
    ['null', 'null'],
    ['jiná verze', encodeURIComponent(JSON.stringify({ ...consent, v: 2 }))],
    ['volba není boolean', encodeURIComponent(JSON.stringify({ ...consent, embeds: 'ano' }))],
  ])('neplatná hodnota se bere, jako by volba nebyla: %s', (_, value) => {
    expect(parseConsent(value)).toBeNull();
  });
});

test('adresy přehrávačů', () => {
  expect(playerUrl({ provider: 'twitch', id: '1&x=2' }, 'dev.csleague.cz')).toBe('https://player.twitch.tv/?video=1%26x%3D2&parent=dev.csleague.cz&autoplay=false');
  expect(playerUrl({ provider: 'youtube', id: 'a/b' }, 'dev.csleague.cz')).toBe('https://www.youtube-nocookie.com/embed/a%2Fb');
  expect(watchUrl({ provider: 'twitch', id: '1' })).toBe('https://www.twitch.tv/videos/1');
  expect(watchUrl({ provider: 'youtube', id: 'x' })).toBe('https://www.youtube.com/watch?v=x');
});
