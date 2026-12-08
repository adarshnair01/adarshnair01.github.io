// "My work as an embedding space": skills and projects as points in 2D, grouped by theme.
// Picking a point joins it to its three nearest neighbours. Positions are placed by hand.
import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EMBEDDING } from '../data/profile';
import Parallax from './Parallax';

const COLORS = { genai: '#2446c6', reco: '#1f7a5a', forecast: '#b45309', mmm: '#7c3aed', research: '#6b7280' };

const neighbours = (p) => EMBEDDING.points
    .filter((q) => q !== p)
    .map((q) => ({ q, d: Math.hypot(q.x - p.x, q.y - p.y) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3)
    .map((n) => n.q);

export default function EmbeddingMap() {
    const reduce = useReducedMotion();
    const [active, setActive] = useState(EMBEDDING.points[0]);
    const near = useMemo(() => neighbours(active), [active]);

    return (
        <div className="rounded-2xl border border-line bg-card p-5 shadow-card sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="m-0 font-mono text-xs text-muted"><span className="text-accent">In [*]:</span> plot(work.embed(), k=3)</p>
                <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-muted">
                    {EMBEDDING.groups.map((g) => (
                        <li key={g.id} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: COLORS[g.id] }} />{g.label}</li>
                    ))}
                </ul>
            </div>
            <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-xl border border-line bg-paper sm:aspect-[16/8]">
                <div aria-hidden="true" className="graph-paper absolute inset-0 opacity-70" />
                <Parallax speed={0.06} className="absolute inset-0">
                    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                        {near.map((q) => (
                            <motion.line key={`${active.label}-${q.label}`} x1={active.x} y1={active.y} x2={q.x} y2={q.y}
                                stroke={COLORS[active.group]} strokeWidth="0.35" strokeDasharray="1 0.8" vectorEffect="non-scaling-stroke"
                                initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4 }} />
                        ))}
                    </svg>
                    {EMBEDDING.points.map((p) => {
                        const on = p === active;
                        const isNear = near.includes(p);
                        return (
                            <button key={p.label} type="button" onClick={() => setActive(p)} onMouseEnter={() => setActive(p)} onFocus={() => setActive(p)}
                                aria-pressed={on} aria-label={p.label}
                                className="group absolute -translate-x-1/2 -translate-y-1/2 p-2" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
                                <span className={`block rounded-full transition-transform ${on ? 'h-3.5 w-3.5 ring-4' : 'h-2.5 w-2.5 group-hover:scale-125'}`}
                                    style={{ background: COLORS[p.group], '--tw-ring-color': `${COLORS[p.group]}33` }} />
                                {(on || isNear) && (
                                    <span className={`pointer-events-none absolute left-1/2 top-full -translate-x-1/2 whitespace-nowrap rounded-md px-1.5 py-0.5 font-mono text-[10px] sm:text-[11px] ${on ? 'z-10 bg-ink text-white' : 'hidden bg-card/90 text-ink sm:block'}`}>{p.label}</span>
                                )}
                            </button>
                        );
                    })}
                </Parallax>
            </div>
            <p className="mt-3 mb-0 text-sm text-body">
                <span className="font-semibold text-ink">{active.label}</span> sits closest to {near.map((q) => q.label).join(', ')}.
                <span className="text-muted"> Positions are placed by hand to show how my work clusters; they are not computed embeddings.</span>
            </p>
        </div>
    );
}
