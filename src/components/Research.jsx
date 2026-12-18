// Research and credentials, over Voronoi cells with a planned path through them.
import { ArrowUpRight, Award, BadgeCheck, GraduationCap } from 'lucide-react';
import { AWARDS, CERTIFICATIONS, EDUCATION, PUBLICATIONS } from '../data/profile';
import { setFocus } from '../scene/bus';
import { Reveal, Section } from './ui';

const Head = ({ icon: Icon, children }) => (
    <h3 className="m-0 flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.1em] text-muted"><Icon size={15} aria-hidden="true" />{children}</h3>
);

export default function Research() {
    return (
        <Section id="credentials" n="05" eyebrow="Research & credentials" title="Published, certified and recognised.">
            <ul className="m-0 grid max-w-[660px] list-none gap-4 p-0 sm:grid-cols-2">
                {PUBLICATIONS.map((p, i) => (
                    <Reveal as="li" key={p.title} delay={i * 0.06}>
                        <a href={p.href} target="_blank" rel="noopener noreferrer"
                            onMouseEnter={() => setFocus('credentials', p.title.startsWith('Voronoi') ? 0 : -1)} onMouseLeave={() => setFocus('credentials', -1)}
                            className="glass group flex h-full flex-col p-5 transition-colors hover:border-white/20">
                            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-forecast">{p.venue}</span>
                            <span className="mt-3 text-[17px] font-semibold leading-snug text-white">{p.title}</span>
                            <span className="mt-2 text-sm text-muted">{p.authors}</span>
                            <span className="mt-3 text-[15px] leading-relaxed text-soft">{p.line}</span>
                            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-light group-hover:text-white">Read the paper <ArrowUpRight size={15} aria-hidden="true" /></span>
                        </a>
                    </Reveal>
                ))}
            </ul>
            <div className="mt-10 grid max-w-[660px] gap-8 sm:grid-cols-2">
                <Reveal>
                    <Head icon={BadgeCheck}>Certifications</Head>
                    <ul className="m-0 mt-4 list-none space-y-3 p-0">
                        {CERTIFICATIONS.map((c) => <li key={c.name}><p className="m-0 font-semibold text-white">{c.name}</p><p className="m-0 text-sm text-muted">{c.issuer} · {c.year}</p></li>)}
                    </ul>
                    <div className="mt-8"><Head icon={GraduationCap}>Education</Head></div>
                    <ul className="m-0 mt-4 list-none space-y-3 p-0">
                        {EDUCATION.map((e) => <li key={e.degree}><p className="m-0 font-semibold text-white">{e.degree}</p><p className="m-0 text-sm text-muted">{e.school} · {e.years}</p></li>)}
                    </ul>
                </Reveal>
                <Reveal delay={0.06}>
                    <Head icon={Award}>Awards</Head>
                    <ul className="m-0 mt-4 list-none space-y-3 p-0">
                        {AWARDS.map((a) => <li key={a.name}><p className="m-0 font-semibold text-white">{a.name}</p><p className="m-0 text-sm text-muted">{a.by} · {a.note}</p></li>)}
                    </ul>
                </Reveal>
            </div>
        </Section>
    );
}
