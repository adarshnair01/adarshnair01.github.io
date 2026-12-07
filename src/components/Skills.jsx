import { SKILLS } from '../data/profile';
import { Reveal, Section } from './ui';

export default function Skills() {
    return (
        <Section id="skills" eyebrow="Toolkit" title="The tools I reach for.">
            <dl className="m-0 divide-y divide-line rounded-2xl border border-line bg-card">
                {SKILLS.map((s, i) => (
                    <Reveal key={s.group} delay={i * 0.03} className="grid gap-3 px-5 py-5 sm:grid-cols-[200px_1fr] sm:px-6">
                        <dt className="font-semibold text-ink">{s.group}</dt>
                        <dd className="m-0 flex flex-wrap gap-1.5">{s.items.map((t) => <span key={t} className={`chip ${s.group === 'GenAI' ? 'border-accent/25 bg-accent-soft text-accent-ink' : ''}`}>{t}</span>)}</dd>
                    </Reveal>
                ))}
            </dl>
        </Section>
    );
}
