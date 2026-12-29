import SectionHeading from './ui/SectionHeading';
import { DemoAppPhone, DemoLockPhone, WidePhoto } from './app-demo/AppDemo';
import { useAppDemo } from './app-demo/useAppDemo';
import en from '../data/i18n/en/app-demo.json';
import { useCopy } from '../i18n/LangContext';

/** The usable app beside the Lock Screen it sets, and the line under them. */
export function TryStage() {
  const demo = useAppDemo();
  const t = useCopy('app-demo', en).section;
  return (
    <div>
      <div className="fwd-stage" data-front={demo.front}>
        <div className="fwd-stage-app"><DemoAppPhone demo={demo} /></div>
        <div className="fwd-stage-lock"><DemoLockPhone demo={demo} /></div>
      </div>
      <div className="fwd-under" data-front={demo.front}>
        <p aria-live="polite">{demo.hint ? t.onlyInApp : ''}</p>
        <button type="button" onClick={demo.change}>{t.again}</button>
      </div>
    </div>
  );
}

/** Home section: the app's page "Change your verse", drawn and usable, beside the Lock Screen it sets. */
export default function TryApp() {
  const t = useCopy('app-demo', en).section;
  return (
    <section id="try-it" className="section-space overflow-hidden bg-surface">
      <div className="container-main">
        <SectionHeading align="center" eyebrow={t.eyebrow} title={t.title} muted={t.accent}>
          {t.text}
        </SectionHeading>
        {/* from 744px its own photograph: the sunset sea is kept for the hero and the end of the page */}
        <WidePhoto.Provider value="steadfast">
          <TryStage />
        </WidePhoto.Provider>
      </div>
    </section>
  );
}
