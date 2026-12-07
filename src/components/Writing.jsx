import { ArrowUpRight } from 'lucide-react';
import { INTERESTS, WRITING } from '../data/profile';
import { Reveal, Section } from './ui';

export default function Writing() {
    return (
        <Section id="writing" eyebrow="Writing and life" title="I write about what I learn, and where I go.">
            <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-3">
                {WRITING.map((w, i) => (
                    <Reveal as="li" key={w.title} delay={i * 0.05}>
                        <a href={w.href} className="group flex h-full flex-col rounded-2xl border border-line bg-card p-6 shadow-card transition-shadow hover:shadow-lift">
                            <span className="flex items-center justify-between font-serif text-2xl font-medium text-ink">{w.title}<ArrowUpRight size={20} aria-hidden="true" className="text-muted transition-colors group-hover:text-accent" /></span>
                            <span className="mt-3 leading-relaxed">{w.line}</span>
                        </a>
                    </Reveal>
                ))}
            </ul>
            <Reveal className="mt-10 flex flex-wrap items-center gap-2">
                <span className="eyebrow mr-2">Away from the keyboard</span>
                {INTERESTS.map((x) => <span key={x} className="chip">{x}</span>)}
            </Reveal>
        </Section>
    );
}
