// Chapter 04: Yum! Brands, working remotely. Rings spread out from Bengaluru, then the
// map gives way to a recommendation network that wires itself while the numbers count up.
import { motion, useTransform } from 'framer-motion';
import { COLORS, YUM_ROLES } from './data';
import IndiaMap from './IndiaMap';
import { Count, Draw, Fade, Kicker, Scene, Wipe } from './motion';

// Customers around the centre, menu items around them
const HUB = [300, 300];
const MID = [[300, 130], [447, 215], [447, 385], [300, 470], [153, 385], [153, 215]];
const OUTER = [[300, 50], [517, 175], [550, 300], [517, 425], [300, 550], [83, 425], [50, 300], [83, 175]];
const LINKS = [[0, 0], [1, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [0, 7]];

function Node({ p, at, x, y, r, fill }) {
    const scale = useTransform(p, [at, at + 0.03], [0, 1]);
    return <motion.circle cx={x} cy={y} r={r} fill={fill} style={{ scale, transformOrigin: `${x}px ${y}px` }} />;
}

function Network({ p }) {
    const start = 0.42;
    const step = 0.025;
    return (
        <svg viewBox="0 0 600 600" className="w-full h-auto" role="img" aria-label="A recommendation network wiring customers to menu items">
            <g stroke="rgba(244,239,230,.07)" fill="none"><circle cx="300" cy="300" r="250" /><circle cx="300" cy="300" r="170" /></g>
            {MID.map(([x, y], i) => <Draw key={`m${i}`} p={p} at={[start + i * step, start + i * step + 0.05]} d={`M${HUB[0]} ${HUB[1]} L${x} ${y}`} stroke={COLORS.amber} strokeOpacity="0.65" strokeWidth="1.6" />)}
            {LINKS.map(([m, o], i) => {
                const a = start + 0.15 + i * step;
                return <Draw key={`l${i}`} p={p} at={[a, a + 0.05]} d={`M${MID[m][0]} ${MID[m][1]} L${OUTER[o][0]} ${OUTER[o][1]}`} stroke={COLORS.cyan} strokeOpacity="0.5" strokeWidth="1.3" />;
            })}
            <Node p={p} at={start - 0.03} x={HUB[0]} y={HUB[1]} r={26} fill={COLORS.amber} />
            {MID.map(([x, y], i) => <Node key={`n${i}`} p={p} at={start + i * step} x={x} y={y} r={11} fill={COLORS.paper} />)}
            {OUTER.map(([x, y], i) => <Node key={`o${i}`} p={p} at={start + 0.15 + i * step} x={x} y={y} r={7} fill={COLORS.cyan} />)}
        </svg>
    );
}

export default function YumScene() {
    return (
        <Scene id="yum" vh={340} label="Yum! Brands">
            {(p) => (
                <div className="h-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-14 flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-14">
                    <div aria-hidden="true" className="absolute -right-[10%] -top-[15%] w-[70%] h-[80%] rounded-full blur-3xl pointer-events-none" style={{ background: 'radial-gradient(closest-side, rgba(255,176,0,.14), transparent)' }} />
                    <div className="relative flex-1 min-w-0 w-full flex flex-col gap-4 sm:gap-5">
                        <Fade p={p} at={[0, 0.05]}><Kicker color={COLORS.amber}>Chapter 04 · Remote · 2021–now</Kicker></Fade>
                        <h2 className="m-0 font-display uppercase leading-[0.9] text-[clamp(52px,7vw,112px)]">
                            <Wipe p={p} at={[0.02, 0.1]}>Yum!</Wipe>
                            <Wipe p={p} at={[0.05, 0.13]}>Brands</Wipe>
                        </h2>
                        <div className="flex flex-col gap-2">
                            {YUM_ROLES.map((r, i) => (
                                <Fade key={r.title} p={p} at={[0.12 + i * 0.1, 0.18 + i * 0.1]} className="flex flex-wrap items-baseline gap-x-4">
                                    <span className="font-mono text-xs sm:text-sm w-24 text-amber">{r.years}</span>
                                    <span className="text-lg sm:text-xl font-semibold">{r.title}</span>
                                    <span className="basis-full sm:ml-28 text-sm text-muted">{r.note}</span>
                                </Fade>
                            ))}
                        </div>
                        <div className="grid grid-cols-2 gap-x-6 gap-y-4 pt-4 border-t border-paper/10">
                            {[
                                { at: [0.5, 0.64], to: 5, suffix: 'M+', decimals: 1, label: 'Daily users', cls: '' },
                                { at: [0.58, 0.72], to: 15, prefix: '+', suffix: '%', label: 'Revenue lift', cls: 'text-amber' },
                                { at: [0.66, 0.8], to: 10, prefix: '+', suffix: '%', label: 'Conversion · propensity', cls: '' },
                                { at: [0.74, 0.88], to: 10, prefix: '+', suffix: '%', label: 'Marketing effectiveness', cls: '' },
                            ].map((s) => (
                                <Fade key={s.label} p={p} at={[s.at[0] - 0.04, s.at[0]]}>
                                    <div className={`font-display text-4xl sm:text-5xl leading-none ${s.cls}`}><Count p={p} {...s} /></div>
                                    <div className="font-mono text-[10px] sm:text-xs tracking-[0.14em] uppercase text-muted">{s.label}</div>
                                </Fade>
                            ))}
                        </div>
                    </div>
                    <div className="relative flex-1 min-w-0 w-full max-w-[560px] hidden sm:block aspect-square">
                        <Fade p={p} at={[0.04, 0.1, 0.34, 0.4]} className="absolute inset-0 flex items-center justify-center">
                            <IndiaMap p={p} stops={[{ city: 'bengaluru', at: 0.1 }]} rings={{ city: 'bengaluru', at: [0.12, 0.34] }} className="w-[86%] h-auto" />
                            <span className="absolute bottom-[8%] font-mono text-xs tracking-[0.2em] text-amber">WORKING REMOTELY</span>
                        </Fade>
                        <Fade p={p} at={[0.38, 0.44]} className="absolute inset-0"><Network p={p} /></Fade>
                    </div>
                </div>
            )}
        </Scene>
    );
}
