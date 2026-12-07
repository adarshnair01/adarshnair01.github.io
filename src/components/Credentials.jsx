import { ArrowUpRight, Award, BadgeCheck, FileText, GraduationCap } from 'lucide-react';
import { AWARDS, CERTIFICATIONS, EDUCATION, PUBLICATIONS } from '../data/profile';
import { Reveal, Section } from './ui';

const Head = ({ icon: Icon, children }) => (
    <h3 className="m-0 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-muted"><Icon size={16} aria-hidden="true" />{children}</h3>
);

export default function Credentials() {
    return (
        <Section id="credentials" eyebrow="Research and credentials" title="Published, certified and recognised.">
            <Reveal>
                <Head icon={FileText}>Publications · IEEE</Head>
                <ul className="m-0 mt-4 grid list-none gap-4 p-0 md:grid-cols-2">
                    {PUBLICATIONS.map((p) => (
                        <li key={p.title}>
                            <a href={p.href} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col rounded-2xl border border-line bg-card p-6 shadow-card transition-shadow hover:shadow-lift">
                                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">{p.venue}</span>
                                <span className="mt-3 font-serif text-xl font-medium leading-snug text-ink group-hover:text-accent-ink">{p.title}</span>
                                <span className="mt-2 text-sm text-muted">{p.authors}</span>
                                <span className="mt-3 text-[15px] leading-relaxed">{p.line}</span>
                                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-accent">Read the paper <ArrowUpRight size={15} aria-hidden="true" /></span>
                            </a>
                        </li>
                    ))}
                </ul>
            </Reveal>
            <div className="mt-12 grid gap-10 md:grid-cols-3">
                <Reveal>
                    <Head icon={BadgeCheck}>Certifications</Head>
                    <ul className="m-0 mt-4 list-none space-y-4 p-0">
                        {CERTIFICATIONS.map((c) => (
                            <li key={c.name}><p className="m-0 font-semibold text-ink">{c.name}</p><p className="m-0 text-sm text-muted">{c.issuer} · {c.year}</p></li>
                        ))}
                    </ul>
                </Reveal>
                <Reveal delay={0.05}>
                    <Head icon={Award}>Awards</Head>
                    <ul className="m-0 mt-4 list-none space-y-4 p-0">
                        {AWARDS.map((a) => (
                            <li key={a.name}><p className="m-0 font-semibold text-ink">{a.name}</p><p className="m-0 text-sm text-muted">{a.by} · {a.note}</p></li>
                        ))}
                    </ul>
                </Reveal>
                <Reveal delay={0.1}>
                    <Head icon={GraduationCap}>Education</Head>
                    <ul className="m-0 mt-4 list-none space-y-4 p-0">
                        {EDUCATION.map((e) => (
                            <li key={e.degree}><p className="m-0 font-semibold text-ink">{e.degree}</p><p className="m-0 text-sm text-muted">{e.school} · {e.years}</p></li>
                        ))}
                    </ul>
                </Reveal>
            </div>
        </Section>
    );
}
