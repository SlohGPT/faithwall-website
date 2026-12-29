import AppStoreButton, { CTA_BUTTON_CLASS } from './AppStoreButton';
import InstallHandoff from './InstallHandoff';
import { USER_COUNT, USER_COUNT_TEXT } from '../data/userCount';
import en from '../data/i18n/en/home.json';
import Near, { Picture } from './home/Near';
import { LastPhone } from './home/scenes';
import { useShowcaseVerses } from '../data/showcaseVerses';
import { useAppStoreUrl, useCopy, useNumberFormat } from '../i18n/LangContext';
import { localNumber, splitAt } from '../i18n/format';
import AppLockScreen from './showcase/AppLockScreen';
import CrossPattern from './ui/CrossPattern';
import GlowDisc from './ui/GlowDisc';
import Reveal from './ui/Reveal';

export default function FinalCTA() {
  const home = useCopy('home', en);
  const t = home.finalCta;
  const verses = useShowcaseVerses();
  const storeUrl = useAppStoreUrl()('web-site');
  const [usedByBefore, usedByAfter] = splitAt(home.usedBy, 'users');
  const nf = useNumberFormat();
  const users = `${nf ? localNumber(USER_COUNT, 0, nf) : USER_COUNT_TEXT}+`;
  return (
    <section className="fw-final section-space relative bg-surface">
      <div className="container-main">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-brand/30 bg-surface-elevated">
            <Near className="fw-sunrise">
              <Picture src="scenes/sunrise" />
            </Near>

            {/* coded backdrop: brand glow, faint crosses, a Lock Screen on the right */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute inset-0 bg-gradient-to-br from-brand/20 via-surface-card to-surface-elevated" />
              <GlowDisc className="-right-24 top-1/2 h-[520px] w-[520px] -translate-y-1/2" rx={260} sigma={110} alpha={0.25} />
              <CrossPattern focus="80% 50%" opacity={0.07} />
              <div className="absolute inset-0 bg-gradient-to-r from-surface/90 via-surface/55 to-transparent" />
            </div>

            <div className="fw-final-grid relative grid items-center gap-10 px-8 pt-16 sm:px-12 sm:pt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-6 lg:px-20 lg:py-24">
              <div className="max-w-xl">
                <h2 className="mb-6 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {t.title.lead}
                  <br />
                  <span className="text-white/40">{t.title.accent}</span>
                </h2>
                <p className="mb-8 text-lg leading-relaxed text-white/60">
                  {t.text}
                </p>

                <div className="flex flex-col gap-6 2xl:flex-row 2xl:items-center 2xl:gap-8">
                  <div className="flex flex-row flex-wrap items-center gap-3">
                    <AppStoreButton size="cta" href={storeUrl} />
                    <a
                      href={storeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={CTA_BUTTON_CLASS}
                    >
                      {home.getFaithWall}
                    </a>
                  </div>
                  <InstallHandoff />
                </div>

                <p className="mt-8 text-sm text-white/60">
                  {usedByBefore}<span className="font-semibold text-white">{users}</span>{usedByAfter}
                </p>
              </div>

              {/* the phone is cropped by the card's bottom edge */}
              <div aria-hidden="true" className="fw-narrow relative mx-auto h-[19rem] w-full max-w-[15rem] overflow-hidden sm:h-[22rem] lg:mx-0 lg:ml-auto lg:h-[26rem] lg:self-end lg:-mb-24 lg:max-w-[16rem]">
                <div className="absolute inset-x-0 top-0 lg:top-4">
                  <AppLockScreen verse={verses[4]} wallpaper="night" />
                </div>
              </div>
              <Near className="fw-last-box">
                <LastPhone />
              </Near>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
