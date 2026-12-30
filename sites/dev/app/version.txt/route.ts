export const dynamic = 'force-dynamic';

/** Která verze běží. Commit do obrazu vloží automatické nasazení (APP_COMMIT), jinde 404. */
export function GET() {
  const commit = process.env.APP_COMMIT?.trim();
  return new Response(commit ? `${commit}\nhttps://github.com/Dr0pyyyy/csleague-web/commit/${commit}\n` : 'Not found', {
    status: commit ? 200 : 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
