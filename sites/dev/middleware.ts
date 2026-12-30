import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { isForeignPath, localeOf } from './i18n/paths';
import { routing } from './i18n/routing';
import { isRiot } from './lib/variant';

const intl = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  // next-intl by /en/kontakt přesměroval na /en/contact. České slovo v anglické adrese ale
  // nemá fungovat vůbec, a naopak, proto stránka 404 v jazyce adresy.
  const { pathname } = request.nextUrl;
  if (isForeignPath(pathname)) {
    return NextResponse.rewrite(new URL(`/${localeOf(pathname)}/404/404`, request.url));
  }
  if (isRiot && pathname === '/') return NextResponse.redirect(new URL('/en', request.url));
  // Česká úvodní stránka verze pro Riot; next-intl by ji přesměroval zpátky na /.
  if (isRiot && pathname === '/cs') return NextResponse.next();
  return intl(request);
}

export const config = {
  matcher: ['/((?!_next/|_vercel/|assets/|api/|riot\\.txt$|version\\.txt$|robots\\.txt$|sitemap\\.xml$).*)'],
};
