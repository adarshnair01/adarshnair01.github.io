// Experience over the 3D git graph: MAQ on main, the Kvantum branch, merged into Yum!
// (the acquisition), HEAD at today's role. Hovering a company lights up its commits.
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { EXPERIENCE } from '../data/profile';
import { setFocus } from '../scene/bus';
import { Reveal, Section } from './ui';

const META = {
    'Yum! Digital & Technology': { ref: 'HEAD → yum', part: 2, color: 'text-genai' },
    'Kvantum Inc.': { ref: 'branch kvantum · merged into yum (acquisition)', part: 1, color: 'text-reco' },
    'MAQ Software': { ref: 'first commit', part: 0, color: 'text-research' },
};

export default function Experience() {
    const [open, setOpen] = useState({ 'Yum! Digital & Technology': true });
    return (
        <Section id="experience" n="04" eyebrow="Experience" title="Ten years, three companies, one direction."
            intro="From code to models to teams. Kvantum Inc. was acquired by Yum! Brands; I stayed through the merge and have led data science at Yum! since 2021.">
            <ol className="m-0 grid max-w-[640px] list-none gap-4 p-0" onMouseLeave={() => setFocus('experience', -1)}>
                {EXPERIENCE.map((job) => {
                    const m = META[job.company] || { ref: '', part: -1, color: 'text-light' };
                    const isOpen = !!open[job.company];
                    const shown = isOpen ? job.highlights : job.highlights.slice(0, 2);
                    return (
                        <Reveal as="li" key={job.company} onMouseEnter={() => setFocus('experience', m.part)} onFocusCapture={() => setFocus('experience', m.part)}
                            className="glass p-5 sm:p-6">
                            <p className={`m-0 font-mono text-[11px] ${m.color}`}>● {m.ref}</p>
                            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h3 className="m-0 text-[22px] font-medium tracking-[-0.01em]">{job.company}</h3>
                                <p className="m-0 font-mono text-xs text-muted">{job.period}</p>
                            </div>
                            <p className="mt-1 mb-0 text-sm text-muted">{job.note}</p>
                            <ol className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0" aria-label={`Roles at ${job.company}`}>
                                {job.roles.map((r, i) => (
                                    <li key={r.title} className={`rounded-full px-3 py-1.5 text-sm ${i === 0 ? 'bg-accent/20 text-white' : 'bg-white/[0.05] text-soft'}`}>
                                        <span className="font-semibold">{r.title}</span> <span className="text-muted">· {r.period}</span>
                                    </li>
                                ))}
                            </ol>
                            {job.roles[0].note && <p className="mt-2 mb-0 text-xs text-muted">{job.roles[0].note}</p>}
                            <ul className="mt-4 mb-0 space-y-2 pl-0">
                                {shown.map((h) => (
                                    <li key={h} className="flex list-none gap-3 text-[15px] leading-relaxed text-soft"><span aria-hidden="true" className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-light" />{h}</li>
                                ))}
                            </ul>
                            {job.highlights.length > 2 && (
                                <button type="button" onClick={() => setOpen((o) => ({ ...o, [job.company]: !o[job.company] }))} aria-expanded={isOpen}
                                    className="mt-3 inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-light hover:text-white">
                                    {isOpen ? 'Show less' : `Show all ${job.highlights.length} highlights`}
                                    <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                                </button>
                            )}
                        </Reveal>
                    );
                })}
            </ol>
        </Section>
    );
}
