// The hero's backdrop: graph paper and a few formulas, plus a notebook output cell with a
// training run drawing itself, tucked behind the demo card. Each layer scrolls at its own
// speed. Purely decorative; the curves are illustrative, not a real run.
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

const W = 640;
const H = 300;
const X0 = 56;
const Y0 = 270;

// A smooth, made-up training run: train loss falls fast, validation levels off above it.
const curve = (gap, wobble) => {
    const pts = [];
    for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        const loss = 0.88 * Math.exp(-t / 0.17) + 0.05 + gap * (1 - Math.exp(-t / 0.3)) + wobble * Math.sin(i * 1.7) * (1 - t);
        pts.push([X0 + t * (W - X0 - 24), Y0 - loss * (Y0 - 40)]);
    }
    return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
};
const TRAIN = curve(0, 0.012);
const VALID = curve(0.07, 0.02);

const NOTES = [
    { text: 'loss ↓ 0.051', className: 'right-[6%] top-[14%]' },
    { text: '∇θ L', className: 'left-[47%] top-[9%]' },
    { text: 'softmax(QKᵀ/√d)·V', className: 'right-[3%] bottom-[30%]' },
    { text: 'p < 0.05', className: 'left-[52%] bottom-[24%]' },
    { text: 'ŷ = σ(Wx + b)', className: 'left-[2%] bottom-[6%]' },
];

export default function HeroPlot() {
    const reduce = useReducedMotion();
    const { scrollY } = useScroll();
    const slow = useTransform(scrollY, [0, 900], [0, 90]);
    const fast = useTransform(scrollY, [0, 900], [0, -140]);
    const style = (v) => (reduce ? undefined : { y: v });

    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <motion.div className="graph-paper absolute inset-0" style={style(slow)} />
            <motion.div className="absolute inset-0 hidden font-mono text-[12px] text-accent/60 lg:block" style={style(fast)}>
                {NOTES.map((n) => <span key={n.text} className={`absolute ${n.className}`}>{n.text}</span>)}
            </motion.div>
        </div>
    );
}

export function TrainingFigure() {
    const reduce = useReducedMotion();
    const { scrollY } = useScroll();
    const y = useTransform(scrollY, [0, 900], [0, 160]);
    return (
        <motion.figure aria-hidden="true" style={reduce ? undefined : { y }}
            className="pointer-events-none absolute -left-24 -top-32 m-0 hidden w-[86%] rounded-2xl border border-line bg-card/90 p-4 shadow-card lg:block">
            <p className="m-0 font-mono text-[11px] text-muted"><span className="text-accent">Out[1]:</span> model.fit(X, y, epochs=60)</p>
            <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 block w-full text-accent">
                <g stroke="currentColor" strokeOpacity="0.3" fill="none">
                    <path d={`M${X0} 30 V${Y0} H${W - 10}`} />
                    {[1, 2, 3].map((i) => <path key={i} d={`M${X0} ${Y0 - i * 75} H${W - 10}`} strokeDasharray="2 6" />)}
                </g>
                <g fill="currentColor" fillOpacity="0.6" fontFamily="JetBrains Mono, monospace" fontSize="17">
                    <text x={X0 - 6} y="20">loss</text>
                    <text x={W - 190} y="34">— train</text>
                    <text x={W - 190} y="58" fillOpacity="0.45">┄ validation</text>
                </g>
                <motion.path d={VALID} fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="6 6"
                    initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.4, delay: 0.6, ease: 'easeOut' }} />
                <motion.path d={TRAIN} fill="none" stroke="currentColor" strokeWidth="2.6"
                    initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.2, delay: 0.4, ease: 'easeOut' }} />
            </svg>
        </motion.figure>
    );
}
