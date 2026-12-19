import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import Breadcrumbs from '../components/Breadcrumbs';
import VerseEmbedBox, { EMBED_HEIGHT, EMBED_SRC } from '../components/VerseEmbedBox';

const URL = 'https://faithwall.app/bible-verse-of-the-day/embed';
const TITLE = 'Bible Verse of the Day for Your Website (KJV Embed) | FaithWall';
const DESC =
  'Add a daily KJV Bible verse to your church or blog website with one line of code. No account, no cookies, no setup. Paste the code and the verse changes every day.';

const faqs = [
  {
    question: 'Do I need an account or a key?',
    answer: 'No. Paste the code and it works. There is nothing to sign up for.',
  },
  {
    question: 'Does it track my visitors?',
    answer:
      'No. The verse box sets no cookies and loads no analytics, ads or fonts. After the box loads it makes no further requests.',
  },
  {
    question: 'Which translation is it?',
    answer: 'The King James Version (KJV). The verse is the same one shown on the FaithWall verse of the day page.',
  },
  {
    question: 'When does the verse change?',
    answer: "At midnight in your visitor's own time zone. Everyone on the same date sees the same verse.",
  },
  {
    question: 'What if faithwall.app is slow or down?',
    answer:
      'The box loads lazily inside a frame of fixed height, so your page never waits for it and the layout never jumps. If it cannot load, the frame stays empty and the rest of your page works as normal.',
  },
];

export default function VerseOfTheDayEmbed() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://faithwall.app/' },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Bible Verse of the Day',
        item: 'https://faithwall.app/bible-verse-of-the-day',
      },
      { '@type': 'ListItem', position: 3, name: 'Embed on your website', item: URL },
    ],
  };
  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: TITLE,
    description: DESC,
    url: URL,
    inLanguage: 'en',
  };

  return (
    <div className="min-h-screen bg-surface">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href={URL} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:image" content="https://faithwall.app/og-card.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content="https://faithwall.app/og-card.jpg" />
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(pageSchema)}</script>
      </Helmet>
      <Navigation />

      <main className="container-main pt-28 md:pt-32 pb-20">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <Breadcrumbs
              crumbs={[
                { label: 'Home', to: '/' },
                { label: 'Bible Verse of the Day', to: '/bible-verse-of-the-day' },
                { label: 'Embed' },
              ]}
            />
          </div>

          <header className="mb-10">
            <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
              Add the Bible Verse of the Day to Your Website
            </h1>
            <p className="mt-5 text-lg text-white/75 leading-relaxed">
              One line of code puts a daily King James Version verse on your church, blog or ministry website.
              No account, no cookies and nothing to set up.
            </p>
          </header>

          <section>
            <h2 className="text-2xl font-bold text-white tracking-tight mb-4">What it looks like</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <iframe
                src={EMBED_SRC}
                title="Bible verse of the day, light"
                width="100%"
                height={EMBED_HEIGHT}
                loading="lazy"
                className="rounded-xl border border-surface-border bg-white"
                style={{ border: 0 }}
              />
              <iframe
                src={`${EMBED_SRC}?theme=dark`}
                title="Bible verse of the day, dark"
                width="100%"
                height={EMBED_HEIGHT}
                loading="lazy"
                className="rounded-xl border border-surface-border"
                style={{ border: 0, background: '#111' }}
              />
            </div>
          </section>

          <section className="mt-14 prose prose-invert max-w-none">
            <h2>How to add it</h2>
            <ol>
              <li>Copy the code below.</li>
              <li>
                Open the page of your site where the verse should go. In WordPress, add a Custom HTML block.
                In Squarespace, add a Code block. In Wix, add Embed Code (Embed HTML). On any other site, paste
                it into the page HTML.
              </li>
              <li>Paste the code, save and publish. The verse appears and changes by itself every day.</li>
            </ol>
          </section>

          <div className="mt-4">
            <VerseEmbedBox showDocsLink={false} />
          </div>

          <section className="mt-10 prose prose-invert max-w-none">
            <p>
              For a dark site, use the dark version: add <code>?theme=dark</code> to the end of the address
              inside the code, like this:
            </p>
          </section>
          <div className="mt-4">
            <VerseEmbedBox showDocsLink={false} dark />
          </div>

          <section className="mt-10 prose prose-invert max-w-none">
            <h2>Good to know</h2>
            <ul>
              <li>
                The box is {EMBED_HEIGHT} pixels tall and fills the width it is given, up to 480 pixels. Change{' '}
                <code>max-width</code> in the code to make it narrower or wider.
              </li>
              <li>
                The box ends with the line &quot;Daily verse by FaithWall&quot;. Please keep it; it is the only
                thing we ask in return.
              </li>
              <li>
                The verse is the same as on the <Link to="/bible-verse-of-the-day">Bible verse of the day</Link>{' '}
                page, so visitors who want more can read the week's verses there.
              </li>
            </ul>
          </section>

          <section className="mt-14">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-5">
              Frequently asked questions
            </h2>
            <div className="space-y-4">
              {faqs.map((item) => (
                <div key={item.question} className="p-5 rounded-xl bg-surface-card border border-surface-border">
                  <p className="font-bold text-white mb-2">{item.question}</p>
                  <p className="text-white/75 leading-relaxed text-sm">{item.answer}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
