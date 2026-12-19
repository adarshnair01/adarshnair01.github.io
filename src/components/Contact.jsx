// The end: writing and life, then everything converges to one point. Loss → 0.
import { ArrowUpRight, Github, Instagram, Linkedin, Mail, Sparkles } from 'lucide-react';
import { INTERESTS, WRITING } from '../data/profile';
import { LINKS, RESUME_URL } from '../siteConfig';
import { Reveal, Sting } from './ui';

export function Writing() {
    return (
        <section id="writing" aria-labelledby="writing-title" className="relative">
            <div className="mx-auto max-w-page px-4 pb-10 sm:px-8">
                <p id="writing-title" className="eyebrow m-0">Writing and life</p>
                <ul className="m-0 mt-5 grid list-none gap-4 p-0 md:grid-cols-3">
                    {WRITING.map((w, i) => (
                        <Reveal as="li" key={w.title} delay={i * 0.05}>
                            <a href={w.href} className="glass group flex h-full flex-col p-5 transition-colors hover:border-white/20">
                                <span className="flex items-center justify-between text-lg font-semibold text-white">{w.title}<ArrowUpRight size={18} aria-hidden="true" className="text-muted transition-colors group-hover:text-light" /></span>
                                <span className="mt-2 text-sm leading-relaxed text-soft">{w.line}</span>
                            </a>
                        </Reveal>
                    ))}
                </ul>
                <Reveal className="mt-6 flex flex-wrap items-center gap-2">
                    <span className="eyebrow mr-2">Away from the keyboard</span>
                    {INTERESTS.map((x) => <span key={x} className="chip">{x}</span>)}
                </Reveal>
            </div>
        </section>
    );
}

export default function Contact({ onAsk }) {
    const email = LINKS.email.replace('mailto:', '');
    return (
        <footer id="contact" aria-labelledby="contact-title" className="relative flex min-h-[100svh] flex-col justify-between">
            <div className="mx-auto flex w-full max-w-page flex-1 flex-col items-center justify-center px-4 pt-[120px] text-center sm:px-8">
                <div className="[&_.eyebrow]:mx-auto [&_.h2]:mx-auto">
                    <Sting n="07" eyebrow="Contact" id="contact-title" className="max-w-none text-[clamp(40px,6vw,80px)] leading-[1.02] tracking-[-0.03em]">Let&apos;s build something.</Sting>
                </div>
                <p className="mx-auto mt-6 mb-0 max-w-xl text-[17px] leading-relaxed text-soft">Happy to talk about data science and GenAI leadership roles, advisory work, research collaborations or speaking.</p>
                <div className="mt-9 flex flex-wrap justify-center gap-3">
                    <a href={LINKS.email} className="btn-primary"><Mail size={16} aria-hidden="true" /> {email}</a>
                    <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Linkedin size={16} aria-hidden="true" /> LinkedIn</a>
                    <a href={LINKS.github} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Github size={16} aria-hidden="true" /> GitHub</a>
                    <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost">Résumé <ArrowUpRight size={15} aria-hidden="true" /></a>
                    <button type="button" onClick={onAsk} className="btn-ghost"><Sparkles size={16} aria-hidden="true" /> Ask about me</button>
                </div>
                <p className="mt-10 mb-0 font-mono text-xs text-faint" aria-hidden="true">loss → 0.000 · converged</p>
            </div>
            <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-6 border-t border-line px-4 py-8 text-sm text-muted sm:px-8">
                <p className="m-0">© {new Date().getFullYear()} Adarsh Nair · Bengaluru</p>
                <nav aria-label="Elsewhere" className="flex flex-wrap items-center gap-5">
                    <a href={LINKS.blog} className="hover:text-white">Blog</a>
                    <a href={LINKS.books} className="hover:text-white">Books</a>
                    <a href={LINKS.travel} className="hover:text-white">Travel</a>
                    <a href={LINKS.life} className="hover:text-white">Off the clock</a>
                    <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-white"><Instagram size={18} /></a>
                </nav>
            </div>
        </footer>
    );
}
