// Chapter 05: case studies. Cards slide in one after another, their headline number
// counts up when it comes into view, and each opens a full write-up.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Github, X } from 'lucide-react';
import { PROJECTS } from './data';
import { Count, Kicker } from './motion';

function Card({ project, index, onOpen }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-15% 0px' });
    const reduce = useReducedMotion();
    const t = useMotionValue(reduce ? 1 : 0);
    useEffect(() => {
        if (!inView || reduce) return undefined;
        const c = animate(t, 1, { duration: 1.4, delay: 0.25 + index * 0.12, ease: 'easeOut' });
        return () => c.stop();
    }, [inView, reduce, t, index]);
    const m = project.metric;
    return (
        <motion.button
            ref={ref}
            type="button"
            onClick={() => onOpen(project)}
            initial={reduce ? false : { opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.8, delay: index * 0.12, ease: [0.2, 0.8, 0.2, 1] }}
            className="group text-left flex flex-col rounded-3xl overflow-hidden bg-card border border-paper/10 hover:border-paper/30 transition-colors"
        >
            <span className="relative block overflow-hidden aspect-video">
                <img src={project.image} alt="" loading="lazy" decoding="async" width="1024" height="1024" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
            </span>
            <span className="px-5 pt-5 font-display text-5xl leading-none" style={{ color: project.accent }}><Count p={t} at={[0, 1]} to={m.value} prefix={m.prefix} suffix={m.suffix} /></span>
            <span className="px-5 font-mono text-[11px] tracking-[0.14em] uppercase text-muted">{m.label}</span>
            <span className="px-5 pt-3 text-xl font-bold">{project.title}</span>
            <span className="px-5 pb-5 pt-1 text-sm text-muted">{project.summary}</span>
            <span className="mt-auto px-5 pb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-amber">Read the case study <ArrowUpRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
        </motion.button>
    );
}

function Dialog({ project, onClose }) {
    const close = useRef(null);
    useEffect(() => {
        const prev = document.activeElement;
        close.current?.focus();
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.(); };
    }, [onClose]);
    return (
        <motion.div
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-ink/80 backdrop-blur-sm p-0 sm:p-6"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <motion.div
                role="dialog" aria-modal="true" aria-labelledby="case-title"
                initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                className="relative w-full max-w-3xl max-h-[92svh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0e1016] border border-paper/10"
            >
                <img src={project.image} alt="" className="w-full aspect-[21/9] object-cover" />
                <button ref={close} type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 w-11 h-11 rounded-full bg-ink/70 border border-paper/20 flex items-center justify-center text-paper"><X size={18} /></button>
                <div className="p-6 sm:p-8 flex flex-col gap-5">
                    <Kicker color={project.accent}>{project.org}</Kicker>
                    <h3 id="case-title" className="m-0 font-display uppercase text-4xl sm:text-5xl leading-none">{project.title}</h3>
                    <p className="m-0 text-soft leading-relaxed">{project.detail}</p>
                    <div className="grid grid-cols-3 gap-4">
                        {project.stats.map(([v, l]) => (
                            <div key={l} className="rounded-2xl bg-card p-4"><div className="font-display text-3xl leading-none">{v}</div><div className="mt-1 font-mono text-[10px] tracking-[0.12em] uppercase text-muted">{l}</div></div>
                        ))}
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div><div className="font-mono text-xs tracking-[0.16em] text-muted">THE CHALLENGE</div><p className="m-0 mt-1.5 leading-relaxed">{project.challenge}</p></div>
                        <div><div className="font-mono text-xs tracking-[0.16em] text-muted">THE FIX</div><p className="m-0 mt-1.5 leading-relaxed">{project.solution}</p></div>
                    </div>
                    <div className="flex flex-wrap gap-2">{project.tags.map((t) => <span key={t} className="px-3 py-1 rounded-full border border-paper/15 font-mono text-xs">{t}</span>)}</div>
                    {project.link
                        ? <a href={project.link} target="_blank" rel="noopener noreferrer" className="self-start inline-flex items-center gap-2 min-h-[48px] px-5 rounded-full bg-amber text-ink font-bold"><Github size={17} aria-hidden="true" /> View the code</a>
                        : <p className="m-0 font-mono text-xs text-dim">Internal project · {project.org}</p>}
                </div>
            </motion.div>
        </motion.div>
    );
}

export default function CaseStudies() {
    const [open, setOpen] = useState(null);
    const close = useCallback(() => setOpen(null), []);
    return (
        <section id="work" aria-label="Case studies" className="relative max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-14 py-24 sm:py-32">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                <div>
                    <Kicker>Chapter 05 · The work</Kicker>
                    <motion.h2
                        className="m-0 mt-3 font-display uppercase leading-[0.9] text-[clamp(52px,7vw,112px)]"
                        initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
                    >Case studies</motion.h2>
                </div>
                <p className="m-0 max-w-md text-soft">Three systems, from the problem to the number that moved. Open one for the whole story.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-5">
                {PROJECTS.map((p, i) => <Card key={p.id} project={p} index={i} onOpen={setOpen} />)}
            </div>
            <AnimatePresence>{open && <Dialog key={open.id} project={open} onClose={close} />}</AnimatePresence>
        </section>
    );
}
