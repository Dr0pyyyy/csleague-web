import type { NextConfig } from 'next';
import { localePath } from './i18n/paths';
import createNextIntlPlugin from 'next-intl/plugin';
import { PLAYER_ORIGINS } from './lib/video';

const isDev = process.env.NODE_ENV === 'development';
const isProduction = process.env.SITE_ENV === 'production';
const isRiot = process.env.SITE_VARIANT === 'riot';
// Stránka s testovacími videi (page.e2e.tsx) jen pro Playwright a jen v next dev, do buildu se nedostane.
const isE2e = isDev && process.env.SITE_E2E === '1';

// Stránky jsou statické, proto inline skripty Next.js povoluje 'unsafe-inline' a ne nonce.
// Až přibude přihlášení a obsah od lidí (fáze 2), přejdi na nonce v middleware.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "media-src 'self'",
  `connect-src 'self'${isDev ? ' ws:' : ''}`,
  // Jen přehrávače, které umí VideoEmbed. Vkládají se až po souhlasu.
  `frame-src ${Object.values(PLAYER_ORIGINS).join(' ')}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  ...(isProduction ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }] : []),
  ...(isProduction && !isRiot ? [] : [{ key: 'X-Robots-Tag', value: 'noindex' }]),
];

const config: NextConfig = {
  poweredByHeader: false,
  ...(isE2e && { devIndicators: false }),
  // Varianta se do kódu vloží při buildu, takže ji zná i prohlížeč a middleware.
  env: { SITE_VARIANT: isRiot ? 'riot' : 'public' },
  // page.public.tsx existuje jen ve veřejném webu, page.riot.tsx jen ve verzi pro Riot, page.tsx v obou.
  pageExtensions: [...(isE2e ? ['e2e.tsx'] : []), isRiot ? 'riot.tsx' : 'public.tsx', 'tsx', 'ts'],
  // Jen pro obraz kontejneru (Dockerfile): složka se serverem a jen s potřebnými závislostmi.
  output: process.env.BUILD_STANDALONE === '1' ? 'standalone' : undefined,
  distDir: isE2e ? '.next-e2e' : isRiot ? '.next-riot' : '.next',
  outputFileTracingRoot: import.meta.dirname,
  // Obrázky jsou připravené předem; tím se vypne i veřejný endpoint /_next/image.
  images: { unoptimized: true },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        source: '/assets/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
  async redirects() {
    return (['cs', 'en'] as const).map((locale) => ({
      source: localePath('/kdo-jsme', locale),
      destination: localePath('/#kdo-jsme', locale),
      permanent: false,
    }));
  },
};

export default createNextIntlPlugin('./i18n/request.ts')(config);
