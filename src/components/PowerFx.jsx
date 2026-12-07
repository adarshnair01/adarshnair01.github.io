import { motion, useTransform } from 'framer-motion';

// Anime-style power-up effects drawn around the hero character: an aura, lightning
// sparks, rising rocks, an energy orb, and on release a beam toward the cursor, an
// impact flash and burst lines. All inline SVG and CSS; sizes are in stage percent so
// they fit any panel size. `power` is a MotionValue in 0..1.

const PALETTE = {
    color: { aura: ['#fff3a3', '#ffd23f', '#ff9f1c'], spark: '#fff7c2', orb: ['#ffffff', '#aef3ff', '#36c5ff'], beam: ['#36c5ff', '#aef3ff'] },
    ink: { aura: ['#ffe2b8', '#ff9a3c', '#ff5a00'], spark: '#111115', orb: ['#ffffff', '#ffd7b0', '#ff7a1a'], beam: ['#ff5a00', '#ffd7b0'] },
};

// The flame around the character: three layered tongues that flicker
const FLAME = 'M50 4 C58 18 72 20 70 36 C80 30 88 40 84 54 C92 58 94 72 86 82 C90 92 80 100 70 98 L30 98 C20 100 10 92 14 82 C6 72 8 58 16 54 C12 40 20 30 30 36 C28 20 42 18 50 4 Z';

export function Aura({ power, mode, phase }) {
    const p = PALETTE[mode];
    const opacity = useTransform(power, [0, 0.05, 1], [phase === 'idle' ? 0.12 : 0, 0.25, 0.95]);
    const scale = useTransform(power, [0, 1], [0.78, 1.12]);
    return (
        <motion.div aria-hidden="true" style={{ opacity, scale }} className="absolute inset-x-[6%] bottom-[2%] top-[4%] pointer-events-none origin-bottom">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
                <defs>
                    <radialGradient id={`aura-${mode}`} cx="50%" cy="70%" r="65%">
                        <stop offset="0%" stopColor={p.aura[0]} stopOpacity="0.95" />
                        <stop offset="55%" stopColor={p.aura[1]} stopOpacity="0.7" />
                        <stop offset="100%" stopColor={p.aura[2]} stopOpacity="0" />
                    </radialGradient>
                </defs>
                <path d={FLAME} fill={`url(#aura-${mode})`} className="fx-flicker" />
                <path d={FLAME} fill={`url(#aura-${mode})`} className="fx-flicker-2" transform="translate(10 8) scale(0.8)" opacity="0.8" />
                {mode === 'ink' && <path d={FLAME} fill="none" stroke="#111115" strokeWidth="1.2" className="fx-flicker" vectorEffect="non-scaling-stroke" />}
            </svg>
        </motion.div>
    );
}

const SPARKS = [
    { x: 14, y: 30, r: -20, d: 0 }, { x: 80, y: 24, r: 25, d: 0.35 }, { x: 22, y: 62, r: 10, d: 0.7 },
    { x: 78, y: 58, r: -15, d: 0.2 }, { x: 46, y: 12, r: 5, d: 0.55 }, { x: 60, y: 80, r: -30, d: 0.9 },
];
export function Sparks({ power, mode }) {
    const opacity = useTransform(power, [0, 0.3, 0.6], [0, 0, 1]);
    return (
        <motion.div aria-hidden="true" style={{ opacity }} className="absolute inset-0 pointer-events-none">
            {SPARKS.map((s, i) => (
                <svg key={i} viewBox="0 0 40 60" className="absolute w-[11%] fx-spark" style={{ left: `${s.x}%`, top: `${s.y}%`, transform: `rotate(${s.r}deg)`, animationDelay: `${s.d}s` }}>
                    <polyline points="22,0 12,24 24,26 8,60 30,20 18,18 28,0" fill={PALETTE[mode].spark} stroke={mode === 'ink' ? '#ffffff' : '#ffb000'} strokeWidth="2" strokeLinejoin="round" />
                </svg>
            ))}
        </motion.div>
    );
}

const ROCKS = [[12, 0], [24, 0.6], [36, 1.2], [64, 0.3], [76, 0.9], [88, 1.5], [52, 1.8], [30, 2.1]];
export function Debris({ power }) {
    const opacity = useTransform(power, [0, 0.45, 0.7], [0, 0, 1]);
    return (
        <motion.div aria-hidden="true" style={{ opacity }} className="absolute inset-0 pointer-events-none overflow-hidden">
            {ROCKS.map(([x, d], i) => (
                <span
                    key={i}
                    className="absolute bottom-[4%] block bg-ink border border-ink fx-rise"
                    style={{ left: `${x}%`, width: 8 + (i % 3) * 5, height: 6 + (i % 2) * 6, borderRadius: '30% 50% 40% 60%', animationDelay: `${d}s`, background: i % 2 ? '#6b6d7a' : '#3a3c48' }}
                />
            ))}
        </motion.div>
    );
}

export function Orb({ power, mode }) {
    const p = PALETTE[mode];
    const size = useTransform(power, [0, 0.15, 1], [0, 18, 92]);
    const opacity = useTransform(power, [0, 0.12, 0.3], [0, 0, 1]);
    return (
        <motion.div
            aria-hidden="true"
            style={{ width: size, height: size, opacity, background: `radial-gradient(circle, ${p.orb[0]} 0%, ${p.orb[1]} 45%, ${p.orb[2]}00 72%)` }}
            className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none fx-orb mix-blend-screen"
        />
    );
}

/** The release: a beam from the hands to the cursor, a flash and burst lines. */
export function Release({ aim, mode }) {
    const p = PALETTE[mode];
    const ox = aim.w / 2;
    const oy = aim.h * 0.52;
    // Extend the beam past the cursor to the edge of the stage
    const dx = aim.x - ox;
    const dy = aim.y - oy;
    const len = Math.hypot(dx, dy) || 1;
    const reach = Math.hypot(aim.w, aim.h);
    const ex = ox + (dx / len) * reach;
    const ey = oy + (dy / len) * reach;
    const id = `beam-${mode}`;
    return (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-30">
            <svg width={aim.w} height={aim.h} className="absolute inset-0 overflow-visible">
                <defs>
                    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={ox} y1={oy} x2={ex} y2={ey}>
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="35%" stopColor={p.beam[1]} />
                        <stop offset="100%" stopColor={p.beam[0]} />
                    </linearGradient>
                </defs>
                {/* burst lines from the hands */}
                {Array.from({ length: 18 }, (_, i) => {
                    const a = (i / 18) * Math.PI * 2;
                    return (
                        <motion.line
                            key={i}
                            x1={ox + Math.cos(a) * 40} y1={oy + Math.sin(a) * 40}
                            x2={ox + Math.cos(a) * reach} y2={oy + Math.sin(a) * reach}
                            stroke={mode === 'ink' ? '#111115' : '#ffffff'} strokeWidth={i % 3 ? 2 : 4}
                            initial={{ opacity: 0 }} animate={{ opacity: [0, 0.8, 0] }} transition={{ duration: 0.6, ease: 'easeOut' }}
                        />
                    );
                })}
                <motion.line
                    x1={ox} y1={oy} x2={ex} y2={ey} stroke={`url(#${id})`} strokeWidth={46} strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0.9 }} animate={{ pathLength: 1, opacity: [0.95, 0.95, 0] }}
                    transition={{ pathLength: { duration: 0.28, ease: 'easeOut' }, opacity: { duration: 1.1, times: [0, 0.7, 1] } }}
                    style={{ filter: `drop-shadow(0 0 18px ${p.beam[0]})` }}
                />
                <motion.line
                    x1={ox} y1={oy} x2={ex} y2={ey} stroke="#ffffff" strokeWidth={14} strokeLinecap="round"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1, opacity: [1, 1, 0] }}
                    transition={{ pathLength: { duration: 0.28, ease: 'easeOut' }, opacity: { duration: 1.1, times: [0, 0.7, 1] } }}
                />
                <motion.circle cx={ox} cy={oy} fill="#ffffff" initial={{ r: 10, opacity: 1 }} animate={{ r: [10, 70, 90], opacity: [1, 0.8, 0] }} transition={{ duration: 0.7 }} />
            </svg>
            <motion.div className="absolute inset-0 bg-white" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.85, 0] }} transition={{ duration: 0.35, times: [0, 0.2, 1] }} />
        </div>
    );
}

/** Fading copies of the pose behind it, for a dash. */
export function Afterimages({ src, dir }) {
    return (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
            {[0.45, 0.28, 0.14].map((o, i) => (
                <div key={i} className="absolute inset-0 flex items-end justify-center">
                    <motion.img
                        src={src}
                        alt=""
                        className="h-full w-auto max-w-[94%] object-contain object-bottom"
                        style={{ filter: 'saturate(0) brightness(1.6)' }}
                        initial={{ opacity: o, x: 0 }}
                        animate={{ opacity: 0, x: -dir * (28 + i * 26) }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                </div>
            ))}
        </div>
    );
}
