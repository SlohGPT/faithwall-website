import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import en from '../data/i18n/en/ui.json';
import { useCopy } from '../i18n/LangContext';

export default function NotFound() {
    const t = useCopy('ui', en).notFound;
    return (
        <div className="min-h-screen bg-surface">
            <Helmet>
                <title>{t.title}</title>
                <meta name="description" content={t.description} />
                <meta name="robots" content="noindex, follow" />
            </Helmet>
            <Navigation />
            <main className="container-main pt-32 pb-16 flex flex-col items-center justify-center min-h-[60vh] text-center">
                <h1 className="text-6xl sm:text-8xl font-bold text-white mb-4">404</h1>
                <p className="text-xl text-white/60 mb-8 max-w-md">
                    {t.text}
                </p>
                <Link
                    to="/"
                    className="inline-flex items-center justify-center px-8 py-3 bg-brand text-white font-bold rounded-xl hover:bg-brand-light transition-colors"
                >
                    {t.back}
                </Link>
            </main>
            <Footer />
        </div>
    );
}
