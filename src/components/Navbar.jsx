import { Menu, X, Github, Linkedin } from 'lucide-react';
import { useState } from 'react';
import { RESUME_URL, LINKS } from '../siteConfig';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);

    const navLinks = [
        { name: 'About', href: '/#about' },
        { name: 'Journey', href: '/#experience' },
        { name: 'Projects', href: '/#projects' },
        { name: 'Tools', href: '/#tools' },
        { name: 'Games', href: '/#games' },
        { name: 'Blog', href: LINKS.blog, external: true },
        { name: 'Books', href: LINKS.books, external: true },
        { name: 'Travel', href: LINKS.travel, external: true },
        { name: 'Résumé', href: RESUME_URL, external: true },
        { name: 'Contact', href: '/#contact' },
    ];

    return (
        <nav className="fixed w-[94%] max-w-[1400px] z-50 top-3 left-1/2 -translate-x-1/2">
            <div className="bg-paper-card border-[3px] border-ink shadow-manga">
                <div className="w-full flex flex-wrap items-center justify-between mx-auto px-4 py-2.5">
                    <a href="#top" className="flex items-center gap-2.5 group" aria-label="Adarsh Nair, back to top">
                        <span className="w-9 h-9 bg-manga-gold border-2 border-ink overflow-hidden flex items-end justify-center shrink-0 shadow-[2px_2px_0_#111115] group-hover:-rotate-6 transition-transform">
                            <img src="/character/expr-calm.webp" alt="" className="w-8 h-8 object-contain" />
                        </span>
                        <div className="leading-none">
                            <span className="block text-xl md:text-2xl font-manga tracking-wider text-ink group-hover:text-crimson transition-colors">
                                ADARSH NAIR
                            </span>
                            <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-text-muted">
                                VOL.01 // ISSUE #2026
                            </span>
                        </div>
                    </a>

                    <div className="flex lg:order-2 items-center gap-2.5">
                        <div className="hidden lg:flex gap-2">
                            <a
                                href={LINKS.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="GitHub"
                                className="w-9 h-9 border-2 border-ink bg-paper flex items-center justify-center text-ink hover:bg-crimson hover:text-paper-card hover:-translate-y-0.5 transition-all shadow-[2px_2px_0_#111115]"
                            >
                                <Github size={18} />
                            </a>
                            <a
                                href={LINKS.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="LinkedIn"
                                className="w-9 h-9 border-2 border-ink bg-paper flex items-center justify-center text-ink hover:bg-manga-gold hover:text-ink hover:-translate-y-0.5 transition-all shadow-[2px_2px_0_#111115]"
                            >
                                <Linkedin size={18} />
                            </a>
                        </div>
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            type="button"
                            aria-expanded={isOpen}
                            className="inline-flex items-center p-2 w-10 h-10 justify-center text-ink bg-manga-gold border-2 border-ink lg:hidden hover:bg-crimson hover:text-paper-card transition-colors shadow-[2px_2px_0_#111115]"
                        >
                            <span className="sr-only">Open main menu</span>
                            {isOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>

                    <div className={`items-center justify-between w-full lg:flex lg:w-auto lg:order-1 ${isOpen ? 'block' : 'hidden'}`}>
                        <ul className="flex flex-col p-3 lg:p-0 mt-3 border-t-2 border-ink lg:border-0 lg:gap-5 lg:flex-row lg:mt-0">
                            {navLinks.map((link) => (
                                <li key={link.name}>
                                    <a
                                        href={link.href}
                                        {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                                        className="relative block py-2 px-3 lg:px-1 lg:py-1 text-sm font-display font-bold uppercase tracking-wider text-ink hover:bg-manga-gold lg:hover:bg-transparent lg:hover:text-crimson transition-colors after:hidden lg:after:block after:absolute after:left-0 after:-bottom-0.5 after:h-[3px] after:w-0 after:bg-crimson hover:after:w-full after:transition-all"
                                        onClick={() => setIsOpen(false)}
                                    >
                                        {link.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
