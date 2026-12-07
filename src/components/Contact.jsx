import { ArrowUpRight, Github, Instagram, Linkedin, Mail, Sparkles } from 'lucide-react';
import { LINKS, RESUME_URL } from '../siteConfig';

export default function Contact({ onAsk }) {
    const email = LINKS.email.replace('mailto:', '');
    return (
        <footer id="contact" className="dot-grid border-t border-line bg-ink text-white/80">
            <div className="mx-auto max-w-page px-5 py-20 sm:px-8 sm:py-24">
                <p className="m-0 font-mono text-xs text-white/50"><span className="text-[#9fb2f5]">In [9]:</span> contact()</p>
                <h2 className="mt-4 mb-0 max-w-3xl font-serif text-[clamp(34px,4.6vw,58px)] font-medium leading-[1.08] tracking-[-0.01em] text-white">
                    Building something with data or LLMs? Let&apos;s talk.
                </h2>
                <p className="mt-5 mb-0 max-w-xl text-lg text-white/70">I&apos;m happy to talk about data science and GenAI leadership roles, advisory work, research collaborations or speaking.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                    <a href={LINKS.email} className="btn bg-white text-ink hover:bg-accent-soft"><Mail size={16} aria-hidden="true" /> {email}</a>
                    <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" className="btn border border-white/25 text-white hover:border-white"><Linkedin size={16} aria-hidden="true" /> LinkedIn</a>
                    <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn border border-white/25 text-white hover:border-white">Résumé <ArrowUpRight size={15} aria-hidden="true" /></a>
                    <button type="button" onClick={onAsk} className="btn border border-white/25 text-white hover:border-white"><Sparkles size={16} aria-hidden="true" /> Ask about me</button>
                </div>
                <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-white/10 pt-8 text-sm text-white/50">
                    <p className="m-0">© {new Date().getFullYear()} Adarsh Nair · Bengaluru</p>
                    <nav aria-label="Elsewhere" className="flex flex-wrap items-center gap-5">
                        <a href={LINKS.blog} className="hover:text-white">Blog</a>
                        <a href={LINKS.books} className="hover:text-white">Books</a>
                        <a href={LINKS.travel} className="hover:text-white">Travel</a>
                        <a href={LINKS.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-white"><Github size={18} /></a>
                        <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-white"><Instagram size={18} /></a>
                    </nav>
                </div>
            </div>
        </footer>
    );
}
