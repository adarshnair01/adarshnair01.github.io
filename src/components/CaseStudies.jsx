// Case studies. Behind them the pipeline tube: the current step's node lights up and the
// camera travels along the tube to it. Steps advance by themselves until someone picks one.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Github } from 'lucide-react';
import { CASES } from '../data/profile';
import { setFocus, setStep } from '../scene/bus';
import { Section } from './ui';

function useInView(ref) {
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '-25% 0px' });
        if (ref.current) io.observe(ref.current);
        return () => io.disconnect();
    }, [ref]);
    return inView;
}

export default function CaseStudies() {
    const [ci, setCi] = useState(0);
    const [step, setActive] = useState(0);
    const [held, setHeld] = useState(false);
    const ref = useRef(null);
    const inView = useInView(ref);
    const c = CASES[ci];

    useEffect(() => {
        if (!inView || held || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        const t = setInterval(() => setActive((a) => (a + 1) % c.steps.length), 2600);
        return () => clearInterval(t);
    }, [inView, held, c.steps.length]);

    useEffect(() => {
        setStep(step);
        setFocus('work', step);
    }, [step]);

    const openCase = (i) => { setCi(i); setActive(0); setHeld(false); };
    const pickStep = (i) => { setActive(i); setHeld(true); };
    const log = c.steps.slice(0, step + 1).filter((s) => s.log).map((s) => s.log);

    return (
        <Section id="work" n="03" eyebrow="Case studies" title="Seven systems, each drawn as the steps it takes.">
            <div ref={ref} className="grid max-w-[640px] gap-6 [&>*]:min-w-0">
                <div role="tablist" aria-label="Case studies" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                    {CASES.map((x, i) => (
                        <button key={x.id} type="button" role="tab" aria-selected={i === ci} aria-controls="case-panel" onClick={() => openCase(i)}
                            className={`shrink-0 rounded-full border px-3.5 py-2 text-left font-mono text-xs transition-colors ${i === ci ? 'border-light/60 bg-accent/20 text-white' : 'border-white/10 text-soft hover:border-white/30 hover:text-white'}`}>
                            {x.kicker}
                        </button>
                    ))}
                </div>
                <AnimatePresence mode="wait">
                    <motion.div key={c.id} id="case-panel" role="tabpanel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35 }} className="grid min-w-0 gap-5 [&>*]:min-w-0">
                        <div>
                            <p className="eyebrow m-0">{c.org}</p>
                            <h3 className="mt-2 mb-0 text-[26px] font-medium leading-tight tracking-[-0.01em]">{c.title}</h3>
                            <p className="mt-3 mb-0 text-[16px] leading-relaxed text-soft">{c.summary}</p>
                        </div>
                        <dl className="m-0 grid grid-cols-3 gap-2 sm:gap-3">
                            {c.results.map((r) => (
                                <div key={r.label} className="glass flex min-w-0 flex-col-reverse px-3 py-3 sm:px-4 sm:py-3.5">
                                    <dt className="mt-1.5 text-xs leading-snug text-muted">{r.label}</dt>
                                    <dd className="m-0 font-display text-[clamp(18px,2.4vw,28px)] font-medium leading-none text-white">{r.value}</dd>
                                </div>
                            ))}
                        </dl>
                        <div className="glass p-4 sm:p-5">
                            <div className="flex items-center justify-between">
                                <p className="eyebrow m-0">How it works</p>
                                <p className="m-0 font-mono text-[11px] text-muted">step {step + 1} / {c.steps.length}</p>
                            </div>
                            <ol className="m-0 mt-4 flex list-none gap-1.5 p-0">
                                {c.steps.map((s, i) => (
                                    <li key={s.name} className="min-w-0 flex-1">
                                        <button type="button" onClick={() => pickStep(i)} aria-pressed={i === step}
                                            className={`w-full rounded-lg border px-2 py-2 text-center font-mono text-[11px] leading-tight transition-colors ${i === step ? 'border-light bg-accent text-white' : i < step ? 'border-accent/40 bg-accent/10 text-light' : 'border-white/10 text-muted hover:border-white/30'}`}>
                                            <span className="block truncate">{s.name}</span>
                                        </button>
                                    </li>
                                ))}
                            </ol>
                            <p className="mt-4 mb-0 min-h-[3.2em] text-[15px] leading-relaxed text-text" aria-live="polite">{c.steps[step].detail}</p>
                            <pre className="m-0 mt-4 overflow-x-auto rounded-lg bg-black/40 px-3 py-2.5 font-mono text-xs leading-relaxed text-muted">
                                <span className="text-reco">$</span> run {c.id}{'\n'}
                                {c.steps.slice(0, step + 1).map((s, i) => <span key={s.name}>[{i + 1}/{c.steps.length}] {s.name.toLowerCase()} <span className="text-reco">ok</span>{'\n'}</span>)}
                                {log.map((l) => <span key={l} className="text-forecast">{l}{'\n'}</span>)}
                            </pre>
                        </div>
                        <div className="flex flex-wrap gap-1.5">{c.stack.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                        {(c.href || c.code || c.live) && (
                            <div className="flex flex-wrap gap-5 text-sm">
                                {c.href && <a href={c.href} className="link inline-flex items-center gap-1">Read the write-up <ArrowUpRight size={14} aria-hidden="true" /></a>}
                                {c.live && <a href={c.live} className="link inline-flex items-center gap-1">Open the tool <ArrowUpRight size={14} aria-hidden="true" /></a>}
                                {c.code && <a href={c.code} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1"><Github size={14} aria-hidden="true" /> Code</a>}
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </Section>
    );
}
