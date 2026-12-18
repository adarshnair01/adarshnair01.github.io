// The opening. The stage behind it plays the intro (noise → name → embedding clusters);
// the copy sits bottom-left, the stats terminal bottom-right.
import { motion } from 'framer-motion';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';
import { METRICS, PERSON } from '../data/profile';
import { replayIntro } from '../scene/bus';
import { Decode } from './ui';

const up = (delay) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] } });

export default function Hero({ onReel }) {
    return (
        <section id="top" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col justify-end pt-[46svh] lg:pt-28">
            <div className="mx-auto grid w-full max-w-page gap-8 px-4 pb-10 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-end lg:pb-14">
                <div className="max-w-[720px]">
                    <motion.p {...up(0.2)} className="eyebrow m-0">{PERSON.title} · Yum! · Bengaluru</motion.p>
                    <motion.h1 {...up(0.3)} id="hero-title"
                        className="mt-4 mb-0 text-balance font-display text-[clamp(34px,4.4vw,62px)] font-medium leading-[1.03] tracking-[-0.03em] text-white">
                        I lead teams that put <span className="text-light">machine learning</span> and <span className="text-light">LLM agents</span> into production.
                    </motion.h1>
                    <motion.div {...up(0.45)} className="mt-7 flex flex-wrap items-center gap-3">
                        <a href="#about" className="btn-primary">Explore the work <ArrowRight size={16} aria-hidden="true" /></a>
                        <button type="button" onClick={onReel} className="btn-ghost"><Play size={15} aria-hidden="true" /> Watch the 40 s reel</button>
                        <button type="button" onClick={replayIntro} className="inline-flex min-h-[44px] items-center gap-1.5 px-2 font-mono text-xs text-muted hover:text-white">
                            <RotateCcw size={13} aria-hidden="true" /> replay intro
                        </button>
                    </motion.div>
                </div>
                <motion.div {...up(0.6)} className="glass w-full overflow-hidden lg:w-[400px]">
                    <div className="flex items-center gap-2 border-b border-line px-4 py-2.5 font-mono text-xs text-muted">
                        <span aria-hidden="true" className="flex gap-1.5"><i className="h-2 w-2 rounded-full bg-white/15" /><i className="h-2 w-2 rounded-full bg-white/15" /><i className="h-2 w-2 rounded-full bg-white/15" /></span>
                        <span className="ml-2"><span className="text-reco">$</span> adarsh --stats</span><span aria-hidden="true" className="cursor-blink">▍</span>
                    </div>
                    <dl className="m-0 grid grid-cols-2 gap-px bg-line">
                        {METRICS.map((m) => (
                            <div key={m.label} className="flex flex-col-reverse bg-[#0b0e16]/90 px-4 py-3 sm:py-4">
                                <dd className="m-0 mt-0 font-display text-[24px] font-medium sm:text-[28px] leading-none tracking-tight text-white"><Decode value={m.value} /><span className="text-lg text-muted">{m.suffix}</span></dd>
                                <dt className="mt-2 text-xs leading-snug text-muted">{m.label}</dt>
                            </div>
                        ))}
                    </dl>
                </motion.div>
            </div>
            <p className="pointer-events-none absolute right-4 top-24 m-0 hidden font-mono text-[11px] text-faint sm:right-8 lg:block" aria-hidden="true">hover a cluster · click to open</p>
        </section>
    );
}
