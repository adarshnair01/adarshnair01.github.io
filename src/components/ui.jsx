// Shared building blocks. A Section is copy on the left over the 3D stage; its heading
// plays a short sting (number in, title wiped on, a scan line) the first time it's seen.
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import useInViewOnce from '../hooks/useInViewOnce';

export function Sting({ n, eyebrow, id, children, className = '' }) {
    const ref = useRef(null);
    const seen = useInViewOnce(ref);
    return (
        <div ref={ref} className={`sting ${seen ? 'in' : ''}`}>
            <p className="eyebrow relative m-0 inline-block">
                <span className="sting-num text-light">{n}</span> <span className="sting-num" style={{ transitionDelay: '80ms' }}>· {eyebrow}</span>
                <span className="sting-scan" aria-hidden="true" />
            </p>
            <h2 id={id} className={`h2 mt-4 ${className}`}><span className="sting-title">{children}</span></h2>
        </div>
    );
}

export function Section({ id, n, eyebrow, title, intro, children, className = '', titleClass = '' }) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className={`relative ${className}`}>
            <div className="mx-auto max-w-page px-4 pb-[72px] pt-[88px] sm:px-8 lg:pb-[120px] lg:pt-[140px]">
                <Sting n={n} eyebrow={eyebrow} id={`${id}-title`} className={titleClass}>{title}</Sting>
                {intro && <p className="lede">{intro}</p>}
                <div className="mt-10">{children}</div>
            </div>
        </section>
    );
}

export function Reveal({ children, delay = 0, className = '', as = 'div', ...rest }) {
    const M = motion[as];
    return (
        <M className={className} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }} {...rest}>
            {children}
        </M>
    );
}

// A number that scrambles through digits, then settles ("decode"), once it's seen.
export function Decode({ value, className = '' }) {
    const ref = useRef(null);
    const seen = useInViewOnce(ref, '0px');
    const [text, setText] = useState(value);
    useEffect(() => {
        if (!seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        const start = performance.now();
        let raf = 0;
        const tick = (now) => {
            const t = Math.min(1, (now - start) / 900);
            const settled = Math.floor(t * value.length);
            setText(value.split('').map((ch, i) => (i < settled || !/\d/.test(ch) ? ch : String(Math.floor(Math.random() * 10)))).join(''));
            if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [seen, value]);
    return <span ref={ref} className={`tabular-nums ${className}`} aria-label={value}><span aria-hidden="true">{text}</span></span>;
}
