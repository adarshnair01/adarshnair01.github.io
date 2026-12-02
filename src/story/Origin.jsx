// Chapter 01: where it starts. Four words land one by one while scattered dots pull
// themselves into a pattern: noise becoming a trend line.
import { motion, useTransform } from 'framer-motion';
import { COLORS, ORIGIN_WORDS } from './data';
import { Fade, Kicker, Scene, Wipe } from './motion';

// Fixed pseudo-random dots (seeded, so the picture is the same every visit)
function seeded(seed) {
    let s = seed;
    return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
const rnd = seeded(42);
const DOTS = Array.from({ length: 64 }, (_, i) => {
    const t = i / 63;
    const tx = 40 + t * 520;
    const ty = 380 - t * 300 + (rnd() - 0.5) * 46;
    return { sx: rnd() * 600, sy: rnd() * 440, tx, ty, r: 3 + rnd() * 3 };
});

function Dot({ p, d }) {
    const cx = useTransform(p, [0.1, 0.62], [d.sx, d.tx]);
    const cy = useTransform(p, [0.1, 0.62], [d.sy, d.ty]);
    return <motion.circle cx={cx} cy={cy} r={d.r} fill={COLORS.cyan} opacity={0.75} />;
}

function Pattern({ p }) {
    const line = useTransform(p, [0.6, 0.78], [0, 1]);
    const labelOp = useTransform(p, [0.74, 0.8], [0, 1]);
    return (
        <svg viewBox="0 0 600 440" className="w-full h-auto" role="img" aria-label="Scattered points line up into a clear upward trend">
            <g stroke="rgba(244,239,230,.06)">{[80, 160, 240, 320, 400].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} />)}</g>
            {DOTS.map((d, i) => <Dot key={i} p={p} d={d} />)}
            <motion.path d="M30 388 L570 72" stroke={COLORS.amber} strokeWidth="3" strokeLinecap="round" fill="none" style={{ pathLength: line, filter: `drop-shadow(0 0 8px ${COLORS.amber})` }} />
            <motion.text x="420" y="64" fill={COLORS.amber} fontFamily="JetBrains Mono, monospace" fontSize="14" fontWeight="700" letterSpacing="2" style={{ opacity: labelOp }}>PATTERN FOUND</motion.text>
        </svg>
    );
}

export default function Origin() {
    const slices = [[0.06, 0.16], [0.24, 0.34], [0.42, 0.52], [0.6, 0.7]];
    return (
        <Scene id="origin" vh={280} label="Origin">
            {(p) => (
                <div className="h-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-14 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16">
                    <div className="flex-1 min-w-0 w-full">
                        <Fade p={p} at={[0, 0.06]}><Kicker>Chapter 01 · Origin</Kicker></Fade>
                        <h2 className="m-0 mt-4 font-display uppercase leading-[0.92] text-[clamp(44px,7vw,104px)]">
                            {ORIGIN_WORDS.map((w, i) => (
                                <Wipe key={w} p={p} at={slices[i]} className={i === 1 ? 'text-amber' : ''}>{w}</Wipe>
                            ))}
                        </h2>
                        <Fade p={p} at={[0.72, 0.82]} className="mt-6 max-w-[520px] text-lg leading-relaxed text-soft">
                            It started with maths and a habit of looking for patterns: the tech freak who has to know how things work, and the researcher who has to prove it.
                        </Fade>
                    </div>
                    <div className="flex-1 min-w-0 w-full max-w-[620px]"><Pattern p={p} /></div>
                </div>
            )}
        </Scene>
    );
}
