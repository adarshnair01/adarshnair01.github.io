// Chapter 07: the next chapter, i.e. contact. The light trail loops in behind the call
// to action as it scrolls into view.
import { motion, useReducedMotion } from 'framer-motion';
import { Github, Instagram, Linkedin, Mail } from 'lucide-react';
import { LINKS, RESUME_URL } from '../siteConfig';
import { COLORS, EDUCATION } from './data';
import { Kicker } from './motion';

export default function NextChapter({ onPlay }) {
    const reduce = useReducedMotion();
    const email = LINKS.email.replace('mailto:', '');
    return (
        <footer id="contact" aria-label="Contact" className="relative max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-14 pt-16 pb-12">
            <div className="relative overflow-hidden rounded-[32px] bg-[#0c0e14] border border-paper/10 px-5 py-20 sm:py-28 flex flex-col items-center text-center gap-6">
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-2/3" style={{ background: 'radial-gradient(60% 80% at 50% 0%, rgba(255,176,0,.16), transparent)' }} />
                <svg aria-hidden="true" viewBox="0 0 1200 400" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
                    <motion.path
                        d="M-10 330 C 300 330, 420 160, 600 190 S 900 350, 1210 110"
                        fill="none" stroke={COLORS.cyan} strokeWidth="2" strokeLinecap="round" opacity=".6"
                        initial={reduce ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2, ease: [0.65, 0, 0.35, 1] }}
                    />
                </svg>
                <Kicker className="relative">Chapter 07</Kicker>
                <motion.h2
                    className="relative m-0 font-display uppercase leading-[0.9] text-[clamp(56px,8vw,132px)]"
                    initial={reduce ? false : { opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
                >Next <span className="text-amber">chapter?</span></motion.h2>
                <p className="relative m-0 max-w-xl text-lg text-soft">Have a data science problem, a role, or an idea you&apos;d like to talk through? My inbox is open.</p>
                <div className="relative flex flex-wrap justify-center gap-3">
                    <a href={LINKS.email} className="inline-flex items-center gap-2 min-h-[52px] px-6 rounded-full bg-amber text-ink font-bold hover:bg-[#ffc233]"><Mail size={18} aria-hidden="true" /> {email}</a>
                    <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-[52px] px-6 rounded-full border border-paper/35 text-paper hover:border-paper/70">Résumé</a>
                    <button type="button" onClick={onPlay} className="inline-flex items-center min-h-[52px] px-6 rounded-full border border-paper/35 text-paper hover:border-paper/70">Replay my story</button>
                </div>
                <div className="relative flex gap-3 pt-2">
                    {[
                        { href: LINKS.github, label: 'GitHub', Icon: Github },
                        { href: LINKS.linkedin, label: 'LinkedIn', Icon: Linkedin },
                        { href: LINKS.instagram, label: 'Instagram', Icon: Instagram },
                    ].map(({ href, label, Icon }) => (
                        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="w-12 h-12 rounded-full border border-paper/20 flex items-center justify-center text-paper hover:border-amber hover:text-amber transition-colors"><Icon size={20} /></a>
                    ))}
                </div>
            </div>
            <div className="mt-10 flex flex-wrap justify-between gap-6 text-sm text-muted">
                <div className="flex flex-col gap-1">
                    {EDUCATION.map((e) => <span key={e.degree}>{e.degree} · {e.school} · {e.years}</span>)}
                </div>
                <div className="flex flex-col gap-1 sm:items-end">
                    <span>© {new Date().getFullYear()} Adarsh Nair</span>
                    <span className="flex gap-4"><a href={LINKS.blog} className="hover:text-paper">Blog</a><a href={LINKS.books} className="hover:text-paper">Books</a><a href={LINKS.travel} className="hover:text-paper">Travel</a></span>
                </div>
            </div>
        </footer>
    );
}
