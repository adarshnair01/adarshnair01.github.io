// Shared building blocks: page sections with an editorial header, and a gentle reveal.
// Each section's label reads like a notebook cell, In [n]: name, in page order.
import { motion } from 'framer-motion';
import Parallax from './Parallax';

const CELLS = ['about', 'ai', 'work', 'experience', 'credentials', 'skills', 'built', 'writing'];
const snake = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

export function Section({ id, eyebrow, title, intro, children, className = '' }) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className={`border-t border-line ${className}`}>
            <div className="mx-auto max-w-page px-5 py-20 sm:px-8 sm:py-24">
                <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-12">
                    <p className="m-0 font-mono text-xs lg:pt-3">
                        <span className="text-accent">In [{CELLS.indexOf(id) + 1}]:</span> <span className="text-muted">{snake(eyebrow)}</span>
                    </p>
                    <Parallax speed={0.08}>
                        <h2 id={`${id}-title`} className="m-0 max-w-3xl font-serif text-[clamp(30px,3.6vw,44px)] font-medium leading-[1.12] tracking-[-0.01em]">{title}</h2>
                        {intro && <p className="mt-4 mb-0 max-w-2xl text-[17px] leading-relaxed text-body">{intro}</p>}
                    </Parallax>
                </div>
                <div className="mt-12">{children}</div>
            </div>
        </section>
    );
}

export function Reveal({ children, delay = 0, className = '', as = 'div' }) {
    const M = motion[as];
    return (
        <M className={className} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}>
            {children}
        </M>
    );
}
