// Chapter 03: Kvantum, the forecasting years. The role ladder lights rung by rung while
// a sales line draws and a forecast band grows ahead of it.
import { motion, useTransform } from 'framer-motion';
import { COLORS, KVANTUM_ROLES } from './data';
import { Count, Draw, Fade, Kicker, Scene, Wipe } from './motion';

function Rung({ p, at, role, last }) {
    const color = useTransform(p, [at - 0.04, at], [COLORS.dim, last ? COLORS.paper : COLORS.soft]);
    const bar = useTransform(p, [at - 0.04, at], [0, 1]);
    return (
        <li className="relative pl-5">
            <motion.span aria-hidden="true" className="absolute left-0 top-1.5 bottom-1.5 w-[3px] origin-top rounded-full" style={{ scaleY: bar, background: last ? COLORS.amber : COLORS.cyan }} />
            <motion.div style={{ color }} className="flex flex-wrap items-baseline gap-x-4">
                <span className="font-mono text-xs sm:text-sm w-20">{role.years}</span>
                <span className={`text-lg sm:text-xl ${last ? 'font-semibold' : ''}`}>{role.title}</span>
            </motion.div>
            <motion.div style={{ color }} className="text-sm opacity-80 sm:ml-24">{role.note}</motion.div>
        </li>
    );
}

function Forecast({ p }) {
    const band = useTransform(p, [0.5, 0.68], [0, 1]);
    const stamp = useTransform(p, [0.72, 0.78], [1.6, 1]);
    const stampOp = useTransform(p, [0.72, 0.76], [0, 1]);
    return (
        <figure className="relative m-0 w-full aspect-[4/3] rounded-3xl border border-paper/10 bg-[linear-gradient(180deg,rgba(63,215,255,.06),rgba(7,8,12,0))]">
            <svg viewBox="0 0 600 450" className="w-full h-full" role="img" aria-label="Weekly sales drawn as a line, then a forecast band extends ahead of it">
                <g stroke="rgba(244,239,230,.06)">{[90, 180, 270, 360].map((y) => <line key={y} x1="40" x2="570" y1={y} y2={y} />)}</g>
                <motion.path d="M420 190 C 460 180, 500 150, 560 130 L 560 220 C 500 236, 460 250, 420 236 Z" fill="rgba(255,176,0,.16)" style={{ opacity: band }} />
                <Draw p={p} at={[0.08, 0.5]} d="M40 330 C 80 300, 110 340, 150 300 S 220 250, 260 280 S 320 230, 360 240 S 400 200, 420 210" fill="none" stroke={COLORS.cyan} strokeWidth="3" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${COLORS.cyan})` }} />
                <Draw p={p} at={[0.5, 0.7]} d="M420 210 C 460 204, 500 180, 560 174" fill="none" stroke={COLORS.amber} strokeWidth="3" strokeDasharray="8 7" strokeLinecap="round" />
                <motion.line x1="420" x2="420" y1="60" y2="380" stroke="rgba(244,239,230,.3)" strokeDasharray="3 4" style={{ opacity: band }} />
                <motion.text x="428" y="74" fill={COLORS.muted} fontFamily="JetBrains Mono, monospace" fontSize="12" letterSpacing="1" style={{ opacity: band }}>FORECAST →</motion.text>
                <text x="40" y="420" fill={COLORS.dim} fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1">ILLUSTRATIVE SHAPE, NOT CLIENT DATA</text>
            </svg>
            <motion.div style={{ scale: stamp, opacity: stampOp, rotate: -4 }} className="absolute right-[6%] bottom-[16%] px-3 py-1.5 border-2 border-amber text-amber font-display text-2xl sm:text-3xl uppercase">25% more accurate</motion.div>
        </figure>
    );
}

export default function KvantumScene() {
    const rungs = [0.18, 0.36, 0.54];
    return (
        <Scene id="kvantum" vh={320} label="Kvantum Inc.">
            {(p) => (
                <div className="h-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-14 flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-14">
                    <div className="flex-1 min-w-0 w-full flex flex-col gap-4 sm:gap-5">
                        <Fade p={p} at={[0, 0.05]}><Kicker>Chapter 03 · Gurgaon · 2017–21</Kicker></Fade>
                        <h2 className="m-0 font-display uppercase leading-[0.9] text-[clamp(52px,7vw,112px)]">
                            <Wipe p={p} at={[0.02, 0.1]}>Kvantum</Wipe>
                            <Wipe p={p} at={[0.05, 0.13]} className="text-muted">Inc.</Wipe>
                        </h2>
                        <ol className="list-none m-0 p-0 flex flex-col gap-3">
                            {KVANTUM_ROLES.map((r, i) => <Rung key={r.title} p={p} at={rungs[i]} role={r} last={i === KVANTUM_ROLES.length - 1} />)}
                        </ol>
                        <Fade p={p} at={[0.58, 0.66]} className="flex flex-wrap gap-8 pt-4 border-t border-paper/10">
                            <div><div className="font-display text-5xl sm:text-6xl leading-none"><Count p={p} at={[0.6, 0.8]} to={2000} suffix="+" /></div><div className="font-mono text-xs tracking-[0.14em] text-muted">STORES FORECAST</div></div>
                            <div><div className="font-display text-5xl sm:text-6xl leading-none text-amber"><Count p={p} at={[0.64, 0.82]} to={25} suffix="%" /></div><div className="font-mono text-xs tracking-[0.14em] text-muted">MORE ACCURATE</div></div>
                        </Fade>
                    </div>
                    <div className="flex-1 min-w-0 w-full max-w-[640px] hidden sm:block"><Forecast p={p} /></div>
                </div>
            )}
        </Scene>
    );
}
