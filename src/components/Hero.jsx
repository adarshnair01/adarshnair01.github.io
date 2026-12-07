// The opening: who Adarsh is, the numbers that prove it, and a live demo of the
// assistant answering a question from the site's own content.
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Search, Sparkles } from 'lucide-react';
import { METRICS, PERSON } from '../data/profile';
import { PASSAGE_COUNT, search } from '../lib/ask';
import HeroPlot, { TrainingFigure } from './HeroPlot';

const DEMO = ['What has he built with LLMs and agents?', 'How big is the team he leads?', 'Which papers has he published?'];

function AgentDemo({ onAsk }) {
    const reduce = useReducedMotion();
    const [n, setN] = useState(0);
    const [stage, setStage] = useState(reduce ? 3 : 0);
    const question = DEMO[n % DEMO.length];
    const hit = useMemo(() => search(question, 1)[0], [question]);

    useEffect(() => {
        if (reduce) return undefined;
        const timers = [700, 1500, 2300].map((ms, i) => setTimeout(() => setStage(i + 1), ms));
        timers.push(setTimeout(() => { setStage(0); setN((v) => v + 1); }, 9000));
        return () => timers.forEach(clearTimeout);
    }, [n, reduce]);

    const steps = [
        { icon: Search, text: `Searching ${PASSAGE_COUNT} passages on this site` },
        { icon: Check, text: `Best match: ${hit?.title ?? '—'}` },
    ];

    return (
        <div className="relative rounded-2xl border border-line bg-card p-5 shadow-lift sm:p-6">
            <div className="flex items-center justify-between">
                <p className="m-0 flex items-center gap-2 text-sm font-semibold text-ink"><Sparkles size={16} className="text-accent" aria-hidden="true" /> Ask about me</p>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Live demo</span>
            </div>
            <div aria-live="polite" className="mt-5 min-h-[260px]">
                <AnimatePresence mode="wait">
                    <motion.div key={n} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                        <div className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-sm text-white">{question}</div>
                        <ol className="m-0 mt-4 list-none space-y-2 p-0">
                            {steps.map((s, i) => stage > i && (
                                <motion.li key={s.text} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 font-mono text-[11px] text-muted">
                                    <s.icon size={13} className="text-moss" aria-hidden="true" /> {s.text}
                                </motion.li>
                            ))}
                        </ol>
                        {stage > 2 && hit && (
                            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl rounded-bl-md border border-line bg-paper px-4 py-3 text-sm leading-relaxed text-body">
                                <span className="line-clamp-4">{hit.text}</span>
                            </motion.div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
            <button type="button" onClick={onAsk} className="mt-2 flex w-full items-center justify-between rounded-xl border border-line bg-paper px-4 py-3 text-left text-sm text-muted hover:border-accent hover:text-ink">
                Ask your own question… <ArrowRight size={16} aria-hidden="true" />
            </button>
        </div>
    );
}

// A number that counts up once when it scrolls into view: "7M+" counts 0 → 7 and keeps "M+".
function CountUp({ value }) {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const inView = useInView(ref, { once: true });
    const [, num, rest] = value.match(/^(\d+)(.*)$/) || [null, null, value];
    const [n, setN] = useState(reduce || !num ? Number(num) : 0);
    useEffect(() => {
        if (!inView || reduce || !num) return undefined;
        const c = animate(0, Number(num), { duration: 1.2, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) });
        return () => c.stop();
    }, [inView, reduce, num]);
    if (!num) return <span>{value}</span>;
    return <span ref={ref}>{n}{rest}</span>;
}

export default function Hero({ onAsk }) {
    return (
        <section id="top" className="relative isolate overflow-hidden pt-28 sm:pt-36">
            <HeroPlot />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20" style={{ background: 'radial-gradient(60% 50% at 85% 10%, rgba(36,70,198,.08), transparent), radial-gradient(40% 40% at 0% 0%, rgba(31,122,90,.06), transparent)' }} />
            <div className="mx-auto grid max-w-page gap-12 px-5 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-16">
                <div>
                    <motion.p className="eyebrow m-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        {PERSON.title} · Yum! · {PERSON.location}
                    </motion.p>
                    <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
                        className="mt-5 mb-0 font-serif text-[clamp(40px,5.6vw,68px)] font-medium leading-[1.04] tracking-[-0.02em]">
                        I lead teams that put <em className="font-normal text-accent">machine learning</em> and <em className="font-normal text-accent">LLM agents</em> into production.
                    </motion.h1>
                    <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
                        className="mt-6 mb-0 max-w-xl text-lg leading-relaxed text-body">
                        Ten years from software engineer to data science leader. Today I run a team of nine at Yum! Digital &amp; Technology building GenAI agents, recommendation and operations analytics for KFC and Yum! markets around the world.
                    </motion.p>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-8 flex flex-wrap gap-3">
                        <a href="#work" className="btn-primary">See the case studies <ArrowRight size={16} aria-hidden="true" /></a>
                        <a href="#contact" className="btn-ghost">Get in touch</a>
                    </motion.div>
                </div>
                <div className="relative">
                    <TrainingFigure />
                    <motion.div className="relative" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }}>
                        <AgentDemo onAsk={onAsk} />
                    </motion.div>
                </div>
            </div>
            <div className="mx-auto mt-16 max-w-page px-5 pb-16 sm:px-8 sm:pb-20">
                <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
                    <div className="flex items-center gap-2 border-b border-line bg-paper px-4 py-2.5 font-mono text-xs text-muted">
                        <span aria-hidden="true" className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-line" /><i className="h-2.5 w-2.5 rounded-full bg-line" /><i className="h-2.5 w-2.5 rounded-full bg-line" /></span>
                        <span className="ml-2"><span className="text-moss">$</span> adarsh --stats</span><span aria-hidden="true" className="cursor-blink">▍</span>
                    </div>
                    <dl className="m-0 grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
                        {METRICS.map((m) => (
                            <div key={m.label} className="bg-card px-5 py-6">
                                <dt className="sr-only">{m.label}</dt>
                                <dd className="m-0 font-serif text-4xl font-medium tracking-tight text-ink tabular-nums"><CountUp value={m.value} /><span className="text-2xl text-muted">{m.suffix}</span></dd>
                                <p className="m-0 mt-1 text-sm text-muted" aria-hidden="true">{m.label}</p>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </section>
    );
}
