// The top bar: name, a chapter rail that tracks where you are, a thin progress line
// for the whole story, and the outside links. On phones the chapters open in a sheet.
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { LINKS, RESUME_URL } from '../siteConfig';
import { CHAPTERS, COLORS } from './data';

const OUTSIDE = [
    { label: 'Blog', href: LINKS.blog },
    { label: 'Books', href: LINKS.books },
    { label: 'Travel', href: LINKS.travel },
    { label: 'Résumé', href: RESUME_URL, external: true },
];

export default function TopBar() {
    const { scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
    const [active, setActive] = useState('top');
    const [open, setOpen] = useState(false);

    // The chapter whose section crosses the middle of the screen
    useEffect(() => {
        const els = CHAPTERS.map((c) => document.getElementById(c.id)).filter(Boolean);
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
        }, { rootMargin: '-50% 0px -50% 0px' });
        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    return (
        <header className="fixed inset-x-0 top-0 z-50">
            <div className="bg-gradient-to-b from-ink/90 to-ink/0 backdrop-blur-[2px]">
                <div className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-14 h-16 flex items-center justify-between gap-4">
                    <a href="#top" className="whitespace-nowrap font-mono text-[13px] font-bold tracking-[0.2em] text-paper">ADARSH NAIR</a>
                    <nav aria-label="Chapters" className="hidden xl:flex items-center gap-1">
                        {CHAPTERS.map((c) => (
                            <a
                                key={c.id} href={`#${c.id}`} aria-current={active === c.id ? 'step' : undefined}
                                className={`whitespace-nowrap px-2 py-1.5 rounded-full font-mono text-[11px] tracking-[0.1em] uppercase transition-colors ${active === c.id ? 'bg-paper text-ink' : 'text-muted hover:text-paper'}`}
                            ><span className="hidden 2xl:inline">{c.n} </span>{c.label}</a>
                        ))}
                    </nav>
                    <div className="flex items-center gap-1">
                        <nav aria-label="Elsewhere" className="hidden md:flex items-center gap-1">
                            {OUTSIDE.map((l) => (
                                <a key={l.label} href={l.href} {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="px-3 py-2 text-sm font-semibold text-soft hover:text-paper">{l.label}</a>
                            ))}
                        </nav>
                        <button type="button" onClick={() => setOpen(true)} aria-label="Open the chapter list" aria-expanded={open} className="xl:hidden w-11 h-11 rounded-full border border-paper/20 flex items-center justify-center text-paper"><Menu size={18} /></button>
                    </div>
                </div>
            </div>
            <motion.div aria-hidden="true" className="h-[2px] origin-left" style={{ scaleX: progress, background: `linear-gradient(90deg, ${COLORS.amber}, ${COLORS.cyan})` }} />

            <AnimatePresence>
                {open && (
                    <motion.div className="fixed inset-0 z-50 bg-ink/95 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <div role="dialog" aria-modal="true" aria-label="Chapters" className="h-full max-w-[1400px] mx-auto px-6 py-6 flex flex-col">
                            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="self-end w-11 h-11 rounded-full border border-paper/20 flex items-center justify-center text-paper"><X size={18} /></button>
                            <nav aria-label="Chapters" className="flex-1 flex flex-col justify-center gap-1">
                                {CHAPTERS.map((c, i) => (
                                    <motion.a
                                        key={c.id} href={`#${c.id}`} onClick={() => setOpen(false)}
                                        initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                                        className={`flex items-baseline gap-4 py-1.5 font-display uppercase text-4xl sm:text-5xl ${active === c.id ? 'text-amber' : 'text-paper'}`}
                                    ><span className="font-mono text-sm text-muted">{c.n}</span>{c.label}</motion.a>
                                ))}
                            </nav>
                            <div className="flex flex-wrap gap-4 text-soft">
                                {OUTSIDE.map((l) => <a key={l.label} href={l.href} className="font-semibold">{l.label}</a>)}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
