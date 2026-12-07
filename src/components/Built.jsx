import { ArrowUpRight, Github } from 'lucide-react';
import { BUILT } from '../data/profile';
import { Reveal, Section } from './ui';

export default function Built() {
    return (
        <Section id="built" eyebrow="Built on weekends" title="Open tools I design, build and ship myself."
            intro="Small products that keep my engineering sharp, from in-browser speech recognition to Bayesian modelling.">
            <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
                {BUILT.map((b, i) => (
                    <Reveal as="li" key={b.title} delay={(i % 3) * 0.05} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card">
                        {b.image && (
                            <a href={b.href} tabIndex={-1} aria-hidden="true" className="block aspect-[16/9] overflow-hidden border-b border-line bg-paper">
                                <img src={b.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
                            </a>
                        )}
                        <div className="flex flex-1 flex-col p-5">
                            <h3 className="m-0 text-lg font-semibold">
                                {b.href ? <a href={b.href} className="inline-flex items-center gap-1 hover:text-accent">{b.title}<ArrowUpRight size={16} aria-hidden="true" /></a> : b.title}
                            </h3>
                            <p className="mt-2 mb-0 text-[15px] leading-relaxed">{b.line}</p>
                            <div className="mt-4 flex flex-wrap gap-1.5">{b.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                            <a href={b.source} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-muted hover:text-ink"><Github size={15} aria-hidden="true" /> Source code</a>
                        </div>
                    </Reveal>
                ))}
            </ul>
        </Section>
    );
}
