import { useEffect, useState } from 'react';
import { Menu, Sparkles, X } from 'lucide-react';
import { LINKS, RESUME_URL } from '../siteConfig';

const NAV = [
    { id: 'ai', label: 'GenAI' },
    { id: 'work', label: 'Case studies' },
    { id: 'experience', label: 'Experience' },
    { id: 'credentials', label: 'Research' },
    { id: 'built', label: 'Built' },
    { id: 'contact', label: 'Contact' },
];

export default function Header({ onAsk }) {
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    useEffect(() => {
        const on = () => setScrolled(window.scrollY > 40);
        on();
        window.addEventListener('scroll', on, { passive: true });
        return () => window.removeEventListener('scroll', on);
    }, []);
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
    }, [open]);

    return (
        <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${scrolled && !open ? 'border-b border-line bg-stage/70 backdrop-blur-[14px]' : 'border-b border-transparent'}`}>
            <div className="mx-auto flex h-[72px] max-w-page items-center justify-between gap-4 px-4 sm:px-8">
                <a href="#top" className="font-display text-xl font-medium tracking-tight text-white">Adarsh Nair<span className="text-accent">.</span></a>
                <nav aria-label="Sections" className="hidden items-center gap-1 lg:flex">
                    {NAV.map((n) => (
                        <a key={n.id} href={`#${n.id}`} className="rounded-full px-3 py-2 text-sm font-medium text-soft transition-colors hover:text-white">{n.label}</a>
                    ))}
                    <a href={LINKS.life} className="rounded-full px-3 py-2 text-sm font-medium text-light transition-colors hover:text-white">Off the clock</a>
                </nav>
                <div className="flex items-center gap-2">
                    <button type="button" onClick={onAsk} className="btn min-h-[40px] border border-accent/40 bg-accent/10 px-4 text-sm text-light hover:bg-accent/20">
                        <Sparkles size={15} aria-hidden="true" /> <span className="hidden sm:inline">Ask about me</span><span className="sm:hidden">Ask</span>
                    </button>
                    <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost hidden min-h-[40px] px-4 text-sm sm:inline-flex">Résumé</a>
                    <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'}
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white lg:hidden">
                        {open ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>
            </div>
            {open && (
                <nav id="mobile-nav" aria-label="Sections" className="fixed inset-x-0 bottom-0 top-[72px] overflow-y-auto bg-stage/95 px-4 pb-10 pt-4 backdrop-blur-xl lg:hidden">
                    {NAV.map((n, i) => (
                        <a key={n.id} href={`#${n.id}`} onClick={() => setOpen(false)} className="flex items-baseline gap-4 border-b border-line py-4 font-display text-[32px] font-medium text-white">
                            <span className="font-mono text-xs text-light">0{i + 2}</span>{n.label}
                        </a>
                    ))}
                    <a href={LINKS.life} className="flex items-baseline gap-4 border-b border-line py-4 font-display text-[32px] font-medium text-white">
                        <span className="font-mono text-xs text-light">↗</span>Off the clock
                    </a>
                    <div className="mt-8 grid gap-3">
                        <button type="button" onClick={() => { setOpen(false); onAsk(); }} className="btn-primary w-full"><Sparkles size={16} aria-hidden="true" /> Ask about me</button>
                        <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full">Résumé</a>
                    </div>
                </nav>
            )}
        </header>
    );
}
