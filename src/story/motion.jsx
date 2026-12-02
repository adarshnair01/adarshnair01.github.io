// Motion building blocks for the story. Scenes are scroll-linked: a tall section with a
// sticky stage reports its progress (0..1) as a MotionValue, and pieces inside map
// slices of that progress to their own motion, so scrolling back rewinds them.
// With reduced motion, scenes are ordinary sections and progress stays at 1.
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion';

const useNarrow = () => {
    const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches);
    useEffect(() => {
        const mq = window.matchMedia('(max-width: 767px)');
        const on = () => setNarrow(mq.matches);
        mq.addEventListener('change', on);
        return () => mq.removeEventListener('change', on);
    }, []);
    return narrow;
};

/** A tall section with a pinned stage; `flatOnPhone` lays it out as a plain section on small screens. */
export function Scene({ id, vh = 250, label, className = '', stageClassName = '', flatOnPhone = false, children }) {
    const ref = useRef(null);
    const narrow = useNarrow();
    const reduce = useReducedMotion() || (flatOnPhone && narrow);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.55', 'end end'] });
    const done = useMotionValue(1);
    const p = reduce ? done : scrollYProgress;
    return (
        <section id={id} ref={ref} aria-label={label} className={`relative ${className}`} style={{ height: reduce ? 'auto' : `${vh}vh` }}>
            <div className={`${reduce ? 'relative py-20' : 'sticky top-0 h-[100svh] overflow-hidden pt-16'} ${stageClassName}`}>
                {children(p)}
            </div>
        </section>
    );
}

/** Fades and slides in over progress [a, b]; with [c, d], fades out again. */
export function Fade({ p, at, y = 28, x = 0, className = '', style, children, as = 'div' }) {
    const [a, b, c, d] = at;
    const range = c == null ? [a, b] : [a, b, c, d];
    const opacity = useTransform(p, range, c == null ? [0, 1] : [0, 1, 1, 0]);
    const ty = useTransform(p, range, c == null ? [y, 0] : [y, 0, 0, -y]);
    const tx = useTransform(p, [a, b], [x, 0]);
    const M = motion[as];
    return <M className={className} style={{ ...style, opacity, y: ty, x: tx }}>{children}</M>;
}

/** A line of type wiping up from behind a mask over progress [a, b]. */
export function Wipe({ p, at, className = '', children }) {
    const y = useTransform(p, at, ['105%', '0%']);
    return (
        <span className="block overflow-hidden">
            <motion.span className={`block ${className}`} style={{ y }}>{children}</motion.span>
        </span>
    );
}

/** A number counting up over progress [a, b]. */
export function Count({ p, at, to, prefix = '', suffix = '', decimals = 0, className = '', locale = 'en-IN' }) {
    const [a, b] = at;
    const text = useTransform(p, (v) => {
        const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
        const n = to * (1 - (1 - t) ** 3);
        const shown = decimals ? n.toFixed(t < 1 ? decimals : 0) : Math.round(n).toLocaleString(locale);
        return `${prefix}${shown}${suffix}`;
    });
    return <motion.span className={`tabular-nums ${className}`}>{text}</motion.span>;
}

/** An SVG path that draws itself over progress [a, b]. */
export function Draw({ p, at, ...props }) {
    const pathLength = useTransform(p, at, [0, 1]);
    const opacity = useTransform(p, [at[0], at[0] + 0.001], [0, 1]);
    return <motion.path {...props} style={{ ...props.style, pathLength, opacity }} />;
}

/** A soft background glow that drifts with progress. */
export function Glow({ p, color, className = '', drift = 60 }) {
    const y = useTransform(p, [0, 1], [drift, -drift]);
    return <motion.div aria-hidden="true" className={`absolute pointer-events-none rounded-full blur-3xl ${className}`} style={{ y, background: color }} />;
}

export const Kicker = ({ children, color = '#3fd7ff', className = '' }) => (
    <p className={`m-0 font-mono text-xs sm:text-[13px] font-bold tracking-[0.24em] uppercase ${className}`} style={{ color }}>{children}</p>
);
