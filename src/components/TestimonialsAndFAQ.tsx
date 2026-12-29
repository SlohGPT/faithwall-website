import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useHomeFaq } from '../data/homeFaq';
import en from '../data/i18n/en/home.json';
import Near, { Picture } from './home/Near';
import { useCopy } from '../i18n/LangContext';
import CrossPattern from './ui/CrossPattern';
import GlowDisc from './ui/GlowDisc';
import GlassCard from './ui/GlassCard';
import Reveal from './ui/Reveal';
import SectionHeading from './ui/SectionHeading';
import { FaqHeaderVisual, FaqIcon, HomeFaqSetupDiagram } from './visual-pages/HomeFaqVisuals';

export default function TestimonialsAndFAQ() {
    const t = useCopy('home', en).faq;
    const homeFaq = useHomeFaq();
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section id="testimonials-faq" className="section-space relative overflow-hidden bg-surface">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <GlowDisc className="-right-40 top-1/4 h-[520px] w-[520px]" rx={260} sigma={100} alpha={0.04} />
                <CrossPattern focus="50% 10%" opacity={0.04} />
            </div>

            <Near className="fw-faq-photo">
                <Picture src="scenes/steeple" widths={[800, 1320]} sizes="40vw" />
            </Near>

            <div className="container-main relative">
                <div id="faq" className="mx-auto max-w-3xl">
                    <FaqHeaderVisual />
                    <SectionHeading eyebrow={t.eyebrow} title={t.title} align="center" className="mb-12" />

                    <div className="space-y-3">
                        {homeFaq.map((faq) => {
                            // The item's position in the language file: its icon and ids stay put when another item is left out.
                            const index = faq.index;
                            const open = openIndex === index;
                            return (
                                <Reveal key={index} delay={Math.min(index, 3) * 0.06} y={12}>
                                    <GlassCard
                                        className={`overflow-hidden !rounded-2xl transition-colors duration-300 ${
                                            open ? '!border-brand/40 !bg-white/[0.05]' : 'hover:!border-white/15'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setOpenIndex(open ? null : index)}
                                            className="group flex min-h-[3.5rem] w-full items-center justify-between gap-4 p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
                                            aria-expanded={open}
                                            aria-controls={`faq-answer-${index}`}
                                        >
                                            <span className={`flex items-center gap-3 font-medium transition-colors ${open ? 'text-white' : 'text-white/80 group-hover:text-white'}`}>
                                                <FaqIcon index={index} />
                                                {faq.q}
                                            </span>
                                            <span
                                                aria-hidden="true"
                                                className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition-[transform,background-color,color] duration-300 motion-reduce:transition-none ${
                                                    open ? 'rotate-45 bg-brand text-surface' : 'bg-white/[0.06] text-white/50 group-hover:bg-white/10 group-hover:text-white'
                                                }`}
                                            >
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 4v16m8-8H4" />
                                                </svg>
                                            </span>
                                        </button>
                                        <div
                                            id={`faq-answer-${index}`}
                                            role="region"
                                            className="grid motion-reduce:!transition-none"
                                            style={{
                                                gridTemplateRows: open ? '1fr' : '0fr',
                                                opacity: open ? 1 : 0,
                                                visibility: open ? 'visible' : 'hidden',
                                                transition: `grid-template-rows 260ms cubic-bezier(.22,1,.36,1), opacity 200ms ease-out, visibility 0s linear ${open ? '0s' : '260ms'}`,
                                            }}
                                        >
                                            <div className="min-h-0 overflow-hidden">
                                                <p className="px-5 pb-6 text-base leading-relaxed text-white/60">
                                                    {faq.a}
                                                    {faq.link && (
                                                        <>
                                                            {' '}
                                                            <Link to={faq.link.to} className="text-brand underline underline-offset-2 hover:text-brand-light">
                                                                {faq.link.text}
                                                            </Link>
                                                        </>
                                                    )}
                                                </p>
                                                {faq.visual === 'setup' && <HomeFaqSetupDiagram />}
                                            </div>
                                        </div>
                                    </GlassCard>
                                </Reveal>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
