export const dynamic = 'force-dynamic';

/** Ověření vlastnictví pro Riot Games. Obsah je v RIOT_VERIFICATION_TXT, bez něj 404. */
export function GET() {
  const text = process.env.RIOT_VERIFICATION_TXT?.trim();
  return new Response(text || 'Not found', {
    status: text ? 200 : 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
