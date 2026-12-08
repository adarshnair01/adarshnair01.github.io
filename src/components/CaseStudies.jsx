// Case studies. Each system is drawn as the steps it takes, like an agent's trace: a
// pulse walks the pipeline while it is on screen, and any step can be opened.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Github } from 'lucide-react';
import { CASES } from '../data/profile';
import { Section } from './ui';

function Pipeline({ steps, caseId }) {
    const ref = useRef(null);
    const inView = useInView(ref, { margin: '-80px' });
    const reduce = useReducedMotion();
    const [active, setActive] = useState(0);
    const [held, setHeld] = useState(false);

    useEffect(() => {
        if (!inView || held || reduce) return undefined;
        const t = setInterval(() => setActive((a) => (a + 1) % steps.length), 2400);
        return () => clearInterval(t);
    }, [inView, held, reduce, steps.length]);

    const pick = (i) => { setActive(i); setHeld(true); };

    return (
        <div ref={ref} className="rounded-2xl border border-line bg-paper p-4 sm:p-5">
            <div className="flex items-center justify-between">
                <p className="eyebrow m-0">How it works</p>
                <p className="m-0 font-mono text-[11px] text-muted">step {active + 1} / {steps.length}</p>
            </div>
            <ol className="relative m-0 mt-4 grid list-none gap-2 p-0" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
                <span aria-hidden="true" className="absolute left-[8%] right-[8%] top-[18px] h-px bg-line" />
                <motion.span aria-hidden="true" className="absolute left-[8%] top-[18px] h-px origin-left bg-accent"
                    animate={{ width: `${(active / Math.max(1, steps.length - 1)) * 84}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
                {steps.map((s, i) => {
                    const on = i === active;
                    const done = i < active;
                    return (
                        <li key={s.name} className="relative flex flex-col items-center">
                            <button type="button" onClick={() => pick(i)} aria-pressed={on} aria-label={`Step ${i + 1}: ${s.name}`}
                                className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border font-mono text-xs transition-colors ${on ? 'border-accent bg-accent text-white' : done ? 'border-accent/40 bg-accent-soft text-accent-ink' : 'border-line bg-card text-muted hover:border-ink'}`}>
                                {i + 1}
                                {on && !reduce && <motion.span key={`${caseId}-${i}`} aria-hidden="true" className="absolute inset-0 rounded-full border border-accent" initial={{ scale: 1, opacity: 0.6 }} animate={{ scale: 1.7, opacity: 0 }} transition={{ duration: 1.2, repeat: Infinity }} />}
                            </button>
                            <span className={`mt-2 text-center text-[11px] font-semibold leading-tight sm:text-xs ${on ? 'text-ink' : 'text-muted'}`}>{s.name}</span>
                        </li>
                    );
                })}
            </ol>
            <div className="mt-4 min-h-[72px] rounded-xl border border-line bg-card px-4 py-3" aria-live="polite">
                <AnimatePresence mode="wait">
                    <motion.p key={`${caseId}-${active}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }} className="m-0 text-sm leading-relaxed">
                        <span className="font-semibold text-ink">{steps[active].name}. </span>{steps[active].detail}
                    </motion.p>
                </AnimatePresence>
            </div>
            <p className="m-0 mt-3 overflow-hidden text-ellipsis whitespace-nowrap rounded-lg bg-ink px-3 py-2 font-mono text-[11px] text-white/70 sm:text-xs" aria-hidden="true">
                <span className="text-white/40">[{active + 1}/{steps.length}]</span> {steps[active].name.toLowerCase().replace(/\s+/g, '_')}
                <span className="text-white/40"> → </span>
                {steps[active].log ? <span className="text-[#9fb2f5]">{steps[active].log}</span> : <span className="text-[#7fd1ae]">ok</span>}
            </p>
        </div>
    );
}

export default function CaseStudies() {
    const [id, setId] = useState(CASES[0].id);
    const c = CASES.find((x) => x.id === id);
    return (
        <Section id="work" eyebrow="Case studies" title="Seven systems, from the problem to the number that moved."
            intro="Pick one to see what it does, the results, and each step it takes, from the request coming in to the answer going out.">
            <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
                <div role="tablist" aria-label="Case studies" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
                    {CASES.map((x) => {
                        const on = x.id === id;
                        return (
                            <button key={x.id} type="button" role="tab" aria-selected={on} aria-controls="case-panel" onClick={() => setId(x.id)}
                                className={`shrink-0 rounded-xl border px-4 py-3 text-left transition-colors lg:w-full ${on ? 'border-ink bg-card shadow-card' : 'border-transparent hover:border-line hover:bg-card'}`}>
                                <span className={`block font-mono text-[10px] uppercase tracking-[0.14em] ${on ? 'text-accent' : 'text-muted'}`}>{x.kicker}</span>
                                <span className="mt-0.5 block whitespace-nowrap text-sm font-semibold text-ink lg:whitespace-normal">{x.title}</span>
                            </button>
                        );
                    })}
                </div>
                <div id="case-panel" role="tabpanel" aria-label={c.title} className="rounded-2xl border border-line bg-card p-5 shadow-card sm:p-8">
                    <AnimatePresence mode="wait">
                        <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                            <p className="eyebrow m-0">{c.kicker} · {c.org}</p>
                            <h3 className="mt-3 mb-0 font-serif text-3xl font-medium leading-tight">{c.title}</h3>
                            <p className="mt-3 mb-0 max-w-2xl leading-relaxed">{c.summary}</p>
                            <dl className="m-0 mt-6 grid grid-cols-3 gap-3">
                                {c.results.map((r) => (
                                    <div key={r.label} className="flex flex-col-reverse rounded-xl bg-paper px-3 py-3 sm:px-4">
                                        <dt className="mt-0.5 text-xs text-muted sm:text-sm">{r.label}</dt>
                                        <dd className="m-0 font-serif text-2xl font-medium text-ink sm:text-3xl">{r.value}</dd>
                                    </div>
                                ))}
                            </dl>
                            <div className="mt-6"><Pipeline steps={c.steps} caseId={c.id} /></div>
                            <div className="mt-6 flex flex-wrap gap-1.5">{c.stack.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                                {c.href && <a href={c.href} className="link inline-flex items-center gap-1">Read the full write-up <ArrowUpRight size={15} aria-hidden="true" /></a>}
                                {c.live && <a href={c.live} className="link inline-flex items-center gap-1">Try it <ArrowUpRight size={15} aria-hidden="true" /></a>}
                                {c.code && <a href={c.code} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-body hover:text-ink"><Github size={15} aria-hidden="true" /> Code</a>}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </Section>
    );
}
