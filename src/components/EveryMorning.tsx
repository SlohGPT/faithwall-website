import { Link } from 'react-router-dom';
import { LifeBuoy, HeartHandshake, Image as ImageIcon, Smartphone, type LucideIcon } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import Reveal from './ui/Reveal';
import { glassCardClass } from './ui/GlassCard';
import SectionIcon from './visual-pages/SectionIcon';
import PhotoLockScreens from './showcase/PhotoLockScreens';
import en from '../data/i18n/en/home.json';
import { useCopy, useIsLocalized } from '../i18n/LangContext';

const ICONS: LucideIcon[] = [Smartphone, LifeBuoy, HeartHandshake, ImageIcon];

/**
 * Home section for FaithWall 3.0: the daily verse on iOS 27, the drawn set-up, the help that names the reason, the four
 * lists and the photographs. Facts: docs/app-facts.md. The two page links are English pages, so only the English home has them.
 */
export default function EveryMorning() {
  const t = useCopy('home', en).everyMorning;
  const localized = useIsLocalized();
  const link = 'font-semibold text-brand transition-colors hover:text-brand-light';
  return (
    <section id="every-morning" className="section-space bg-surface">
      <div className="container-main">
        <SectionHeading align="center" eyebrow={t.eyebrow} title={t.title.lead} muted={t.title.accent} className="mb-10 sm:mb-14">
          {t.text}
        </SectionHeading>

        <Reveal kind="group">
          <PhotoLockScreens photos={['firmly-rooted', 'three-crosses', 'one-candle']} verses={[2, 5, 3]} />
        </Reveal>

        <p className="mx-auto mt-8 max-w-xl text-center text-sm leading-relaxed text-white/60">{t.note}</p>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2">
          {t.cards.map((card, i) => (
            <Reveal as="li" kind="card" key={i} delay={(i % 2) * 0.075} className={`${glassCardClass} !rounded-2xl p-6`}>
              <SectionIcon icon={ICONS[i]} size="sm" className="lc-draw" />
              <h3 className="mt-4 text-lg font-bold tracking-tight text-white">{card.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-white/60">{card.text}</p>
            </Reveal>
          ))}
        </ul>

        {!localized && (
          <p className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3 text-center">
            <Link to="/features" className={link}>{t.links.features} →</Link>
            <Link to="/help" className={link}>{t.links.help} →</Link>
          </p>
        )}
      </div>
    </section>
  );
}
