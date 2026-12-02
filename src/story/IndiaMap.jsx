// A simple outline of India with the cities of the story. The light trail is drawn
// leg by leg as `p` passes through each leg's slice; a city lights up when reached.
import { motion, useTransform } from 'framer-motion';
import { CITIES, COLORS } from './data';
import { Draw } from './motion';

const W = 520;
const H = 600;
const LON = [67.5, 97.5];
const LAT = [6, 37.5];
const project = (lon, lat) => [((lon - LON[0]) / (LON[1] - LON[0])) * W, ((LAT[1] - lat) / (LAT[1] - LAT[0])) * H];

// A rough outline, good enough to read as India at a glance (not for navigation)
const OUTLINE = [
    [68.2, 23.6], [70, 20.9], [72.8, 19], [73.7, 16], [74.8, 12.8], [76.3, 9.5], [77.5, 8.1], [78.2, 8.9], [79.9, 10.3],
    [80.2, 13], [80.3, 15.9], [82.3, 16.6], [84.9, 19.3], [87, 21.5], [88.7, 21.6], [89, 22.7], [88.1, 26.4], [92, 26.5],
    [95, 27.8], [97.1, 28.3], [96, 29.5], [91.5, 27.9], [88.2, 27.9], [84, 28.6], [81, 30.2], [79, 31.5], [78.8, 32.6],
    [77.2, 35.3], [74, 34.6], [75.5, 32.8], [74.6, 31.9], [73, 29.5], [70.2, 27.9], [69.5, 26.5], [70.6, 25.6], [68.8, 24.2],
];
const OUTLINE_D = `M${OUTLINE.map(([lo, la]) => project(lo, la).map((v) => v.toFixed(1)).join(' ')).join(' L')} Z`;

// A gently curved leg between two cities
function leg(a, b, bend = 0.18) {
    const [x1, y1] = project(a.lon, a.lat);
    const [x2, y2] = project(b.lon, b.lat);
    const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
    const my = (y1 + y2) / 2 + (x2 - x1) * bend;
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function City({ p, city, at, label = true, align = 'right' }) {
    const [x, y] = project(city.lon, city.lat);
    const lit = useTransform(p, [at - 0.02, at], [0.25, 1]);
    const halo = useTransform(p, [at - 0.02, at, at + 0.08], [0, 26, 14]);
    return (
        <g>
            <motion.circle cx={x} cy={y} r={halo} fill="rgba(255,176,0,0.18)" />
            <motion.circle cx={x} cy={y} r={6} fill={COLORS.amber} style={{ opacity: lit }} />
            {label && (
                <motion.text
                    x={align === 'right' ? x + 14 : x - 14} y={y + 4} textAnchor={align === 'right' ? 'start' : 'end'}
                    fontFamily="JetBrains Mono, monospace" fontSize="13" fontWeight="700" letterSpacing="1.5" fill={COLORS.amber}
                    style={{ opacity: lit }}
                >
                    {city.name.toUpperCase()}
                </motion.text>
            )}
        </g>
    );
}

// Rings spreading out from a city: working remotely, reaching everywhere
function Rings({ p, city, at }) {
    const [x, y] = project(city.lon, city.lat);
    const r1 = useTransform(p, at, [0, 120]);
    const r2 = useTransform(p, at, [0, 240]);
    const r3 = useTransform(p, at, [0, 380]);
    const o = useTransform(p, [at[0], at[0] + 0.02, at[1]], [0, 0.8, 0.35]);
    return (
        <g fill="none" stroke={COLORS.amber} strokeWidth="1.5">
            <motion.circle cx={x} cy={y} r={r1} style={{ opacity: o }} />
            <motion.circle cx={x} cy={y} r={r2} style={{ opacity: o }} strokeDasharray="4 8" />
            <motion.circle cx={x} cy={y} r={r3} style={{ opacity: o }} strokeDasharray="2 10" />
        </g>
    );
}

/**
 * stops: [{ city key, at }] in order; the leg into stop i draws over [stops[i-1].at, stops[i].at].
 */
export default function IndiaMap({ p, stops, rings, className = '' }) {
    const pts = stops.map((s) => ({ ...s, c: CITIES[s.city] }));
    return (
        <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={`Map of India tracing ${pts.map((s) => s.c.name).join(', then ')}`}>
            <path d={OUTLINE_D} fill="rgba(244,239,230,0.035)" stroke="rgba(244,239,230,0.3)" strokeWidth="1.3" strokeLinejoin="round" />
            {pts.slice(1).map((s, i) => (
                <Draw
                    key={s.city}
                    p={p}
                    at={[pts[i].at, s.at]}
                    d={leg(pts[i].c, s.c, i % 2 ? -0.2 : 0.2)}
                    fill="none" stroke={COLORS.cyan} strokeWidth="2.5" strokeLinecap="round"
                    style={{ filter: `drop-shadow(0 0 6px ${COLORS.cyan})` }}
                />
            ))}
            {rings && <Rings p={p} city={CITIES[rings.city]} at={rings.at} />}
            {pts.map((s) => <City key={s.city} p={p} city={s.c} at={s.at} align={s.align || 'right'} />)}
        </svg>
    );
}
