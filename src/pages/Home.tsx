import { Helmet } from 'react-helmet-async';
import Navigation from '../components/Navigation';
import Hero from '../components/Hero';
import Features from '../components/Features';
import TryApp from '../components/TryApp';
import EveryMorning from '../components/EveryMorning';
import HowItWorksAndPreview from '../components/HowItWorksAndPreview';
import TestimonialsAndFAQ from '../components/TestimonialsAndFAQ';
import FinalCTA from '../components/FinalCTA';
import Footer from '../components/Footer';
import facts from '../data/facts.json';
import en from '../data/i18n/en/home.json';
import { useHomeFaq } from '../data/homeFaq';
import { useVerseSerif } from '../data/showcaseVerses';
import { SITE } from '../i18n/langs';
import { useCopy, useIsLocalized, useLang, useLangSite, usePagePath } from '../i18n/LangContext';
import { fill } from '../i18n/format';
import '../components/home/home-wide.css';

// A hairline that fades out at both ends, so neighbouring sections meet softly instead of at a hard edge.
function Seam() {
    return <div aria-hidden="true" className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />;
}

export default function Home() {
    const t = useCopy('home', en);
    const localized = useIsLocalized();
    const lang = useLang();
    const site = useLangSite();
    const pathOf = usePagePath();
    const faq = useHomeFaq();
    const verseSerif = useVerseSerif();
    // English keeps its root URL; a translated home page is canonical at its own path.
    const url = localized ? `${SITE}${pathOf('home') ?? lang.path}` : 'https://faithwall.app/';
    const storeUrl = localized ? site.store.url : facts.storeUrl;
    const inLanguage = localized ? { inLanguage: lang.htmlLang } : {};

    const mobileApplicationSchema = {
      '@context': 'https://schema.org',
      '@type': 'MobileApplication',
      name: facts.brand,
      alternateName: ['Faith Wall', localized ? site.store.name : facts.storeName],
      operatingSystem: fill(t.schema.operatingSystem, { minIOS: facts.minIOS }),
      applicationCategory: 'LifestyleApplication',
      description: t.schema.appDescription,
      url,
      ...inLanguage,
      downloadUrl: storeUrl,
      installUrl: storeUrl,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        description: t.schema.offerDescription,
      },
      screenshot: [
        'https://faithwall.app/app/screens/lock-screen-verse.webp',
        'https://faithwall.app/app/screens/change-your-verse.webp',
        'https://faithwall.app/app/screens/daily-verse.webp',
        'https://faithwall.app/app/screens/faith-wallpapers.webp',
        'https://faithwall.app/app/screens/lock-screen-widget.webp',
      ],
      author: {
        '@type': 'Person',
        name: 'Karol Billik',
        url: 'https://faithwall.app/about/karol-billik',
      },
    };

    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      ...inLanguage,
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    };

    return (
        <div className="fw-home min-h-screen">
            <Helmet>
                <title>{t.meta.title}</title>
                <meta name="description" content={t.meta.description} />
                <link rel="canonical" href={url} />
                {/* Lora subset: the Lock Screen verse in the hero phone is only in the first viewport on wide screens, so the
                    preload is wide-only and low priority; on phones the font loads when the verse is laid out.
                    Only the Latin file: other scripts load theirs when the verse is laid out (see useVerseSerif). */}
                {verseSerif && (
                    <link rel="preload" as="font" type="font/woff2" href="/fonts/lora-semibold-latin.woff2" crossOrigin="anonymous" media="(min-width: 768px)" {...{ fetchpriority: 'low' }} />
                )}
                {/* From 744px the sunset on the hero phone is the largest thing painted; phones never load it. */}
                <link rel="preload" as="image" type="image/webp" href="/app/hero/shore.webp" media="(min-width: 744px)" {...{ fetchpriority: 'high' }} />
                <meta property="og:type" content="website" />
                <meta property="og:url" content={url} />
                <meta property="og:title" content={t.meta.title} />
                <meta property="og:description" content={t.meta.description} />
                <meta property="og:image" content="https://faithwall.app/og-card.jpg" />
                <meta property="og:image:width" content="1200" />
                <meta property="og:image:height" content="630" />
                <meta property="og:image:alt" content={t.meta.imageAlt} />
                <meta name="twitter:title" content={t.meta.title} />
                <meta name="twitter:description" content={t.meta.description} />
                <meta name="twitter:image" content="https://faithwall.app/og-card.jpg" />
                <meta name="twitter:image:alt" content={t.meta.imageAlt} />
                <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
                <script type="application/ld+json">{JSON.stringify(mobileApplicationSchema)}</script>
            </Helmet>
            <Navigation />
            <Hero />
            {/* The hero draws its own hairline at the bottom, so no Seam here. */}
            {/* Below the fold: skipped by the renderer until near the viewport (hash jumps to #features, #how-it-works and
                #faq still render their target). Never on FinalCTA (holds the install card). */}
            <div className="cv-section cv-features"><Features /></div>
            <Seam />
            <TryApp />
            <Seam />
            <div className="cv-section cv-morning"><EveryMorning /></div>
            <Seam />
            <div className="cv-section cv-how"><HowItWorksAndPreview /></div>
            <Seam />
            <div className="cv-section cv-faq"><TestimonialsAndFAQ /></div>
            <Seam />
            <FinalCTA />
            <Footer />
        </div>
    );
}
