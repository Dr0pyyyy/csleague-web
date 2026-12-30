import cs from '@/messages/cs.json';
import en from '@/messages/en.json';

/** Jen pro adresy mimo jazykové stránky (třeba chybějící soubor v /assets), proto oba jazyky. */
export default function RootNotFound() {
  return (
    <html lang="cs">
      <body>
        <title>{`${cs.notFound.title} · CSL`}</title>
        <main className="wrap py-16">
          {([
            { lang: 'cs', href: '/', Heading: 'h1', text: cs.notFound },
            { lang: 'en', href: '/en', Heading: 'h2', text: en.notFound },
          ] as const).map(({ lang, href, Heading, text }) => (
            <div key={lang} lang={lang} className="mb-14">
              <Heading className="h1">{text.title}</Heading>
              <p className="mt-6 text-mu">{text.text}</p>
              <a href={href} className="btn btn-ghost mt-8">
                {text.back}
              </a>
            </div>
          ))}
        </main>
      </body>
    </html>
  );
}
