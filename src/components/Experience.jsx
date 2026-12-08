import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { EXPERIENCE } from '../data/profile';
import { Reveal, Section } from './ui';

// Labels for the git-log style rail, by company.
const REFS = {
    'Yum! Digital & Technology': { text: 'HEAD → yum', head: true },
    'Kvantum Inc.': { text: 'merged into yum · acquired by Yum! Brands' },
    'MAQ Software': { text: 'first commit' },
};

function Company({ job, open, onToggle }) {
    const shown = open ? job.highlights : job.highlights.slice(0, 3);
    return (
        <Reveal as="li" className="relative grid gap-4 border-t border-line py-8 first:border-t-0 first:pt-0 md:grid-cols-[220px_1fr] md:gap-12">
            <div className="relative">
                <span aria-hidden="true" className={`absolute -left-[24px] top-1 h-3.5 w-3.5 rounded-full border-2 border-accent sm:-left-[32px] ${REFS[job.company]?.head ? 'bg-accent' : 'bg-paper'}`} />
                {REFS[job.company] && (
                    <p className={`m-0 mb-2 inline-block rounded px-1.5 py-0.5 font-mono text-[10px] ${REFS[job.company].head ? 'bg-accent-soft text-accent-ink' : 'bg-line/60 text-muted'}`}>{REFS[job.company].text}</p>
                )}
                <p className="m-0 font-mono text-xs text-muted">{job.period}</p>
                <h3 className="mt-2 mb-0 font-serif text-2xl font-medium leading-tight">{job.company}</h3>
                <p className="mt-1 mb-0 text-sm text-muted">{job.note}</p>
            </div>
            <div>
                <ol className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label={`Roles at ${job.company}`}>
                    {job.roles.map((r, i) => (
                        <li key={r.title} className={`rounded-full border px-3 py-1.5 text-sm ${i === 0 ? 'border-ink bg-ink text-white' : 'border-line bg-card text-ink'}`}>
                            <span className="font-semibold">{r.title}</span> <span className={i === 0 ? 'text-white/70' : 'text-muted'}>· {r.period}</span>
                        </li>
                    ))}
                </ol>
                {job.roles[0].note && <p className="mt-2 mb-0 text-xs text-muted">{job.roles[0].note}</p>}
                <ul className="mt-5 mb-0 space-y-2.5 pl-0">
                    {shown.map((h) => (
                        <li key={h} className="flex gap-3 leading-relaxed"><span aria-hidden="true" className="mt-[11px] h-1 w-1 shrink-0 rounded-full bg-accent" />{h}</li>
                    ))}
                </ul>
                {job.highlights.length > 3 && (
                    <button type="button" onClick={onToggle} aria-expanded={open} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:text-accent-ink">
                        {open ? 'Show less' : `Show all ${job.highlights.length} highlights`}
                        <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`} />
                    </button>
                )}
            </div>
        </Reveal>
    );
}

export default function Experience() {
    const [open, setOpen] = useState({});
    return (
        <Section id="experience" eyebrow="Experience" title="Ten years, three companies, one direction: from code to models to teams."
            intro="Kvantum Inc. was acquired by Yum! Brands; I led part of the integration and have led data science at Yum! since.">
            <ol className="relative m-0 list-none py-0 pl-6 pr-0 sm:pl-8">
                <span aria-hidden="true" className="absolute bottom-0 left-[6px] top-2 w-0.5 bg-gradient-to-b from-accent via-accent/40 to-line sm:left-[6px]" />
                {EXPERIENCE.map((job) => (
                    <Company key={job.company} job={job} open={!!open[job.company]} onToggle={() => setOpen((o) => ({ ...o, [job.company]: !o[job.company] }))} />
                ))}
            </ol>
        </Section>
    );
}
