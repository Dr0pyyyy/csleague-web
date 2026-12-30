import { getTranslations } from 'next-intl/server';
import type { Video } from '@/lib/video';
import { VideoPlayer } from './VideoPlayer';

/** Záznam z Twitche nebo YouTube. Přehrávač se načte až po souhlasu, do té doby je tu jen text a odkaz. */
export async function VideoEmbed({ video, title }: { video: Video; title: string }) {
  const t = await getTranslations('cookies.embed');
  const { provider } = video;
  return <VideoPlayer video={video} title={title} texts={{ blockedText: t('blockedText', { provider }), load: t('load'), open: t('open', { provider }) }} />;
}
