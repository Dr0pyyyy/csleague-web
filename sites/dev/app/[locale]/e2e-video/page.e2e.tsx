import { VideoEmbed } from '@/components/consent/VideoEmbed';
import { Main } from '@/components/page';
import { pageLocale, type PageProps } from '@/lib/page-props';

/** Jen pro tests/e2e/video-embed.spec.ts (SITE_E2E=1 a next dev). V žádném buildu není a ID nejsou skutečná videa. */
export default async function VideoTestPage(props: PageProps) {
  await pageLocale(props);
  return (
    <Main>
      <h1 className="wrap h1">Test</h1>
      <div className="wrap mt-6 grid gap-6 md:grid-cols-2">
        <VideoEmbed video={{ provider: 'twitch', id: '1' }} title="Twitch" />
        <VideoEmbed video={{ provider: 'youtube', id: 'test', poster: '/assets/img/og.png' }} title="YouTube" />
      </div>
    </Main>
  );
}
