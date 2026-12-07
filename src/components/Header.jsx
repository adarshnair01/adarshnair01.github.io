import { useEffect, useState } from 'react';
import { Menu, Sparkles, X } from 'lucide-react';
import { RESUME_URL } from '../siteConfig';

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
        const on = () => setScrolled(window.scrollY > 8);
        on();
        window.addEventListener('scroll', on, { passive: true });
        return () => window.removeEventListener('scroll', on);
    }, []);
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    return (
        <header className={`fixed inset-x-0 top-0 z-40 transition-colors ${scrolled || open ? 'border-b border-line bg-paper/90 backdrop-blur' : 'bg-transparent'}`}>
            <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-5 sm:px-8">
                <a href="#top" className="font-serif text-xl font-semibold tracking-tight text-ink">Adarsh Nair</a>
                <nav aria-label="Sections" className="hidden items-center gap-1 lg:flex">
                    {NAV.map((n) => (
                        <a key={n.id} href={`#${n.id}`} className="rounded-full px-3 py-2 text-sm font-medium text-body hover:text-ink">{n.label}</a>
                    ))}
                </nav>
                <div className="flex items-center gap-2">
                    <button type="button" onClick={onAsk} className="btn min-h-[40px] border border-accent/25 bg-accent-soft px-4 text-accent-ink hover:border-accent">
                        <Sparkles size={15} aria-hidden="true" /> Ask about me
                    </button>
                    <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn-primary hidden min-h-[40px] px-4 sm:inline-flex">Résumé</a>
                    <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card text-ink lg:hidden">
                        {open ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>
            </div>
            {open && (
                <nav id="mobile-nav" aria-label="Sections" className="border-t border-line bg-paper px-5 pb-6 pt-2 lg:hidden">
                    {NAV.map((n) => (
                        <a key={n.id} href={`#${n.id}`} onClick={() => setOpen(false)} className="block border-b border-line py-3 font-serif text-2xl text-ink">{n.label}</a>
                    ))}
                    <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5 w-full">Résumé</a>
                </nav>
            )}
        </header>
    );
}
