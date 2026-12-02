// The intro film: Adarsh's story in 42 seconds (1920×1080, 30 fps), drawn live by
// Remotion in the page. Beats: cold open, origin, Bhavnagar → Allahabad → Hyderabad
// (map), Kvantum, Yum! Brands, side quests, end card.
import { AbsoluteFill, Img, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const C = { ink: '#07080c', paper: '#f4efe6', soft: '#cfc9bf', muted: '#9c968c', amber: '#ffb000', cyan: '#3fd7ff', card: '#12141b' };
const DISPLAY = '"Anton", "Impact", sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';
const SANS = '"Inter", system-ui, sans-serif';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const ease = (t) => 1 - (1 - t) ** 3;
const at = (f, a, b) => ease(interpolate(f, [a, b], [0, 1], clamp));
// fade a whole beat in over its first frames and out over its last
const beatOpacity = (f, dur, edge = 10) => interpolate(f, [0, edge, dur - edge, dur], [0, 1, 1, 0], clamp);

const Kicker = ({ children, color = C.cyan, style }) => (
    <div style={{ fontFamily: MONO, fontSize: 26, fontWeight: 700, letterSpacing: 7, color, textTransform: 'uppercase', ...style }}>{children}</div>
);

const Wipe = ({ f, start, children, style }) => (
    <div style={{ overflow: 'hidden' }}>
        <div style={{ transform: `translateY(${(1 - at(f, start, start + 16)) * 105}%)`, ...style }}>{children}</div>
    </div>
);

const Trail = ({ f, d, start, len = 40, color = C.cyan, width = 4 }) => (
    <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
        strokeDasharray="1 1" strokeDashoffset={1 - at(f, start, start + len)} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
);

const Grid = () => (
    <AbsoluteFill style={{ backgroundImage: 'linear-gradient(rgba(244,239,230,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(244,239,230,.04) 1px, transparent 1px)', backgroundSize: '96px 96px' }} />
);

// ---- Beats ------------------------------------------------------------------------

const ColdOpen = () => {
    const f = useCurrentFrame();
    return (
        <AbsoluteFill style={{ opacity: beatOpacity(f, 120) }}>
            <svg width="1920" height="1080" style={{ position: 'absolute' }}>
                <Trail f={f} start={0} len={50} d="M-20 820 C 360 820, 520 560, 860 600 S 1400 900, 1940 320" />
            </svg>
            <div style={{ position: 'absolute', left: 140, top: 250 }}>
                <Kicker style={{ opacity: at(f, 4, 14) }}>Adarsh Nair · the story so far</Kicker>
                <div style={{ fontFamily: DISPLAY, fontSize: 300, lineHeight: 0.86, textTransform: 'uppercase', marginTop: 24 }}>
                    <Wipe f={f} start={8}>Adarsh</Wipe>
                    <Wipe f={f} start={16} style={{ color: C.amber }}>Nair</Wipe>
                </div>
                <div style={{ marginTop: 30, height: 6, width: 760 * at(f, 34, 54), background: `linear-gradient(90deg, ${C.amber}, ${C.cyan})` }} />
                <div style={{ marginTop: 26, fontFamily: MONO, fontSize: 32, letterSpacing: 5, color: C.soft, opacity: at(f, 50, 64) }}>DATA SCIENCE LEADER · BENGALURU</div>
            </div>
        </AbsoluteFill>
    );
};

const DOTS = Array.from({ length: 48 }, (_, i) => {
    const s = Math.sin(i * 12.9898) * 43758.5453;
    const r = s - Math.floor(s);
    const s2 = Math.sin(i * 78.233) * 12345.678;
    const r2 = s2 - Math.floor(s2);
    return { sx: 900 + r * 900, sy: 160 + r2 * 760, tx: 980 + (i / 47) * 780, ty: 900 - (i / 47) * 620 + (r - 0.5) * 80 };
});

const Origin = () => {
    const f = useCurrentFrame();
    const words = ['Mathematics.', 'Finding patterns.', 'A tech freak.', 'Research.'];
    const pull = at(f, 20, 80);
    return (
        <AbsoluteFill style={{ opacity: beatOpacity(f, 120) }}>
            <div style={{ position: 'absolute', left: 140, top: 230 }}>
                <Kicker>Where it starts</Kicker>
                <div style={{ fontFamily: DISPLAY, fontSize: 118, lineHeight: 0.96, textTransform: 'uppercase', marginTop: 22 }}>
                    {words.map((w, i) => <Wipe key={w} f={f} start={8 + i * 18} style={{ color: i === 1 ? C.amber : C.paper }}>{w}</Wipe>)}
                </div>
            </div>
            <svg width="1920" height="1080" style={{ position: 'absolute' }}>
                {DOTS.map((d, i) => <circle key={i} cx={d.sx + (d.tx - d.sx) * pull} cy={d.sy + (d.ty - d.sy) * pull} r={7} fill={C.cyan} opacity={0.75} />)}
                <Trail f={f} start={82} len={22} color={C.amber} width={6} d="M960 920 L1790 260" />
            </svg>
        </AbsoluteFill>
    );
};

// A rough outline of India, in 1920×1080 film space (map on the right)
const LON = [67.5, 97.5];
const LAT = [6, 37.5];
const MAP = { x: 1040, y: 60, w: 830, h: 960 };
const proj = (lon, lat) => [MAP.x + ((lon - LON[0]) / (LON[1] - LON[0])) * MAP.w, MAP.y + ((LAT[1] - lat) / (LAT[1] - LAT[0])) * MAP.h];
const OUTLINE = [[68.2, 23.6], [70, 20.9], [72.8, 19], [73.7, 16], [74.8, 12.8], [76.3, 9.5], [77.5, 8.1], [78.2, 8.9], [79.9, 10.3], [80.2, 13], [80.3, 15.9], [82.3, 16.6], [84.9, 19.3], [87, 21.5], [88.7, 21.6], [89, 22.7], [88.1, 26.4], [92, 26.5], [95, 27.8], [97.1, 28.3], [96, 29.5], [91.5, 27.9], [88.2, 27.9], [84, 28.6], [81, 30.2], [79, 31.5], [78.8, 32.6], [77.2, 35.3], [74, 34.6], [75.5, 32.8], [74.6, 31.9], [73, 29.5], [70.2, 27.9], [69.5, 26.5], [70.6, 25.6], [68.8, 24.2]];
const OUTLINE_D = `M${OUTLINE.map(([a, b]) => proj(a, b).join(' ')).join(' L')} Z`;
const STOPS = [
    { name: 'Bhavnagar', lon: 72.15, lat: 21.76, years: '2009–13', title: 'B.Tech in Information Technology', place: 'Government Engineering College' },
    { name: 'Allahabad', lon: 81.85, lat: 25.43, years: '2014–16', title: "Master's in Information Technology", place: 'IIIT Allahabad' },
    { name: 'Hyderabad', lon: 78.49, lat: 17.39, years: '2016–17', title: 'Software Developer', place: 'MAQ Software' },
    { name: 'Gurgaon', lon: 77.03, lat: 28.46, years: '2017–21', title: 'Data Scientist → Principal', place: 'Kvantum Inc.' },
];
const legD = (a, b, bend) => {
    const [x1, y1] = proj(a.lon, a.lat); const [x2, y2] = proj(b.lon, b.lat);
    return `M${x1} ${y1} Q${(x1 + x2) / 2 - (y2 - y1) * bend} ${(y1 + y2) / 2 + (x2 - x1) * bend} ${x2} ${y2}`;
};

const Journey = () => {
    const f = useCurrentFrame();
    const per = 80; // frames per stop
    const idx = Math.min(STOPS.length - 1, Math.floor(f / per));
    const local = f - idx * per;
    const s = STOPS[idx];
    return (
        <AbsoluteFill style={{ opacity: beatOpacity(f, per * STOPS.length) }}>
            <svg width="1920" height="1080" style={{ position: 'absolute' }}>
                <path d={OUTLINE_D} fill="rgba(244,239,230,.035)" stroke="rgba(244,239,230,.32)" strokeWidth="2" strokeLinejoin="round" />
                {STOPS.slice(1).map((b, i) => <Trail key={b.name} f={f} start={(i + 1) * per - 26} len={24} d={legD(STOPS[i], b, i % 2 ? -0.2 : 0.2)} />)}
                {STOPS.map((c, i) => {
                    const [x, y] = proj(c.lon, c.lat);
                    const on = at(f, i * per, i * per + 8);
                    return (
                        <g key={c.name} opacity={0.25 + 0.75 * on}>
                            <circle cx={x} cy={y} r={34 * on} fill="rgba(255,176,0,.2)" />
                            <circle cx={x} cy={y} r={10} fill={C.amber} />
                            <text x={c.name === 'Hyderabad' ? x - 22 : x + 22} y={y + 9} textAnchor={c.name === 'Hyderabad' ? 'end' : 'start'} fontFamily={MONO} fontSize="26" fontWeight="700" letterSpacing="3" fill={C.amber}>{c.name.toUpperCase()}</text>
                        </g>
                    );
                })}
            </svg>
            <div style={{ position: 'absolute', left: 140, top: 300, width: 860, opacity: interpolate(local, [0, 10, per - 10, per], [0, 1, 1, idx === STOPS.length - 1 ? 1 : 0], clamp) }}>
                <Kicker>{`Chapter 0${idx + 1}`}</Kicker>
                <div style={{ fontFamily: MONO, fontSize: 34, color: C.amber, marginTop: 24, letterSpacing: 3 }}>{s.years}</div>
                <div style={{ fontFamily: DISPLAY, fontSize: 150, lineHeight: 0.92, textTransform: 'uppercase', marginTop: 10 }}><Wipe f={local} start={4}>{s.name}</Wipe></div>
                <div style={{ fontFamily: SANS, fontSize: 46, fontWeight: 600, marginTop: 22 }}>{s.title}</div>
                <div style={{ fontFamily: SANS, fontSize: 34, color: C.soft, marginTop: 8 }}>{s.place}</div>
            </div>
        </AbsoluteFill>
    );
};

const Kvantum = () => {
    const f = useCurrentFrame();
    const { fps } = useVideoConfig();
    const roles = ['Data Scientist', 'Senior Data Scientist', 'Principal Data Scientist'];
    const stores = Math.round(2000 * at(f, 70, 130));
    const stamp = spring({ frame: f - 140, fps, config: { damping: 10 } });
    return (
        <AbsoluteFill style={{ opacity: beatOpacity(f, 210) }}>
            <div style={{ position: 'absolute', left: 140, top: 170, width: 860 }}>
                <Kicker>Kvantum Inc. · Gurgaon · 2017–21</Kicker>
                <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {roles.map((r, i) => (
                        <div key={r} style={{ fontFamily: SANS, fontSize: 52, fontWeight: i === 2 ? 700 : 500, color: i === 2 ? C.paper : C.muted, opacity: at(f, 6 + i * 16, 18 + i * 16), transform: `translateX(${(1 - at(f, 6 + i * 16, 18 + i * 16)) * -60}px)` }}>{r}</div>
                    ))}
                </div>
                <div style={{ fontFamily: DISPLAY, fontSize: 200, lineHeight: 1, marginTop: 50 }}>{stores.toLocaleString('en-IN')}+</div>
                <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 5, color: C.soft }}>STORES FORECAST</div>
            </div>
            <svg width="1920" height="1080" style={{ position: 'absolute' }}>
                <g stroke="rgba(244,239,230,.07)">{[300, 450, 600, 750].map((y) => <line key={y} x1="1060" x2="1820" y1={y} y2={y} />)}</g>
                <path d="M1600 560 C 1660 540, 1720 490, 1800 460 L 1800 640 C 1720 660, 1660 690, 1600 680 Z" fill="rgba(255,176,0,.18)" opacity={at(f, 100, 130)} />
                <Trail f={f} start={40} len={60} d="M1060 780 C 1120 720, 1170 790, 1230 720 S 1340 640, 1400 680 S 1500 600, 1560 620 S 1590 590, 1600 610" />
                <Trail f={f} start={100} len={30} color={C.amber} d="M1600 610 C 1660 600, 1720 560, 1800 548" />
            </svg>
            <div style={{ position: 'absolute', right: 140, bottom: 170, transform: `scale(${1.8 - 0.8 * Math.min(1, stamp)}) rotate(-5deg)`, opacity: Math.min(1, stamp * 2), border: `5px solid ${C.amber}`, color: C.amber, fontFamily: DISPLAY, fontSize: 72, padding: '10px 26px', textTransform: 'uppercase' }}>25% more accurate</div>
        </AbsoluteFill>
    );
};

const HUB = [1440, 540];
const RING = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 2; return [HUB[0] + Math.cos(a) * 250, HUB[1] + Math.sin(a) * 250]; });
const OUTER = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 - Math.PI / 2 + 0.2; return [HUB[0] + Math.cos(a) * 420, HUB[1] + Math.sin(a) * 420]; });

const Yum = () => {
    const f = useCurrentFrame();
    const users = (5 * at(f, 110, 170)).toFixed(at(f, 110, 170) < 1 ? 1 : 0);
    const chips = ['+15% revenue', '+10% conversion', '+10% marketing effectiveness'];
    return (
        <AbsoluteFill style={{ opacity: beatOpacity(f, 270) }}>
            <AbsoluteFill style={{ background: 'radial-gradient(50% 60% at 75% 50%, rgba(255,176,0,.16), transparent)' }} />
            <svg width="1920" height="1080" style={{ position: 'absolute' }}>
                {[1, 2, 3].map((k) => <circle key={k} cx={HUB[0]} cy={HUB[1]} r={k * 170 * at(f, 6 + k * 6, 50 + k * 6)} fill="none" stroke={C.amber} strokeWidth="2" opacity={0.5 - k * 0.12} strokeDasharray={k > 1 ? '6 12' : undefined} />)}
                {RING.map(([x, y], i) => <line key={`r${i}`} x1={HUB[0]} y1={HUB[1]} x2={HUB[0] + (x - HUB[0]) * at(f, 50 + i * 5, 64 + i * 5)} y2={HUB[1] + (y - HUB[1]) * at(f, 50 + i * 5, 64 + i * 5)} stroke={C.amber} strokeWidth="2.5" opacity=".7" />)}
                {OUTER.map(([x, y], i) => { const [mx, my] = RING[Math.floor(i * 8 / 12)]; const t = at(f, 90 + i * 4, 104 + i * 4); return <line key={`o${i}`} x1={mx} y1={my} x2={mx + (x - mx) * t} y2={my + (y - my) * t} stroke={C.cyan} strokeWidth="2" opacity=".55" />; })}
                <circle cx={HUB[0]} cy={HUB[1]} r={46 * at(f, 40, 52)} fill={C.amber} />
                {RING.map(([x, y], i) => <circle key={`rn${i}`} cx={x} cy={y} r={18 * at(f, 58 + i * 5, 66 + i * 5)} fill={C.paper} />)}
                {OUTER.map(([x, y], i) => <circle key={`on${i}`} cx={x} cy={y} r={11 * at(f, 100 + i * 4, 108 + i * 4)} fill={C.cyan} />)}
            </svg>
            <div style={{ position: 'absolute', left: 140, top: 190, width: 860 }}>
                <Kicker color={C.amber}>Yum! Brands · remote · 2021–now</Kicker>
                <div style={{ fontFamily: SANS, fontSize: 50, fontWeight: 700, marginTop: 28, opacity: at(f, 10, 24) }}>Senior Data Science Manager</div>
                <div style={{ fontFamily: DISPLAY, fontSize: 240, lineHeight: 1, marginTop: 30 }}>{users}M+</div>
                <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 5, color: C.soft }}>DAILY USERS · RECOMMENDATIONS</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 36 }}>
                    {chips.map((c, i) => (
                        <div key={c} style={{ fontFamily: MONO, fontSize: 28, fontWeight: 700, padding: '12px 22px', borderRadius: 999, background: i ? 'transparent' : C.amber, color: i ? C.paper : C.ink, border: i ? '2px solid rgba(244,239,230,.35)' : 'none', opacity: at(f, 175 + i * 20, 190 + i * 20), transform: `translateY(${(1 - at(f, 175 + i * 20, 190 + i * 20)) * 30}px)` }}>{c.toUpperCase()}</div>
                    ))}
                </div>
            </div>
        </AbsoluteFill>
    );
};

const SideQuests = () => {
    const f = useCurrentFrame();
    const cards = [
        { title: 'Travelator', img: '/tools/travelator.webp', x: 1000, y: 160, r: -5, at: 16 },
        { title: 'Lyric Studio', img: '/tools/lyrics-studio.webp', x: 1310, y: 420, r: 6, at: 34 },
    ];
    const tags = ['Travel blog', 'Books', 'Photography', 'Soccer', 'Reading'];
    return (
        <AbsoluteFill style={{ opacity: beatOpacity(f, 150) }}>
            <div style={{ position: 'absolute', left: 140, top: 300, width: 760 }}>
                <Kicker>Side quests</Kicker>
                <div style={{ fontFamily: DISPLAY, fontSize: 170, lineHeight: 0.92, textTransform: 'uppercase', marginTop: 20 }}><Wipe f={f} start={4}>Side</Wipe><Wipe f={f} start={10}>quests</Wipe></div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 34 }}>
                    {tags.map((t, i) => <div key={t} style={{ fontFamily: MONO, fontSize: 26, padding: '10px 20px', borderRadius: 999, border: '2px solid rgba(244,239,230,.35)', opacity: at(f, 40 + i * 10, 52 + i * 10) }}>{t.toUpperCase()}</div>)}
                </div>
            </div>
            {cards.map((c) => {
                const t = at(f, c.at, c.at + 22);
                return (
                    <div key={c.title} style={{ position: 'absolute', left: c.x, top: c.y, width: 640, padding: 14, borderRadius: 26, background: C.card, boxShadow: '0 40px 80px rgba(0,0,0,.6)', opacity: t, transform: `translateY(${(1 - t) * 300}px) rotate(${c.r * t}deg)` }}>
                        <Img src={c.img} style={{ width: '100%', height: 360, objectFit: 'cover', objectPosition: 'top', borderRadius: 16, display: 'block' }} />
                        <div style={{ fontFamily: SANS, fontSize: 34, fontWeight: 700, padding: '14px 6px 4px' }}>{c.title}</div>
                    </div>
                );
            })}
        </AbsoluteFill>
    );
};

const EndCard = () => {
    const f = useCurrentFrame();
    return (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', opacity: interpolate(f, [0, 10], [0, 1], clamp) }}>
            <svg width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
                <Trail f={f} start={0} len={40} d="M-20 900 C 460 900, 600 600, 960 630 S 1440 960, 1940 520" />
            </svg>
            <Kicker>Chapter 07</Kicker>
            <div style={{ fontFamily: DISPLAY, fontSize: 190, lineHeight: 1, textTransform: 'uppercase', marginTop: 20 }}>
                <Wipe f={f} start={8}>Next <span style={{ color: C.amber }}>chapter?</span></Wipe>
            </div>
            <div style={{ fontFamily: SANS, fontSize: 40, color: C.soft, marginTop: 30, opacity: at(f, 30, 45) }}>adarshnair.in · Let&apos;s build something with data.</div>
        </AbsoluteFill>
    );
};

const IntroFilm = () => (
    <AbsoluteFill style={{ background: C.ink, color: C.paper, fontFamily: SANS, overflow: 'hidden' }}>
        <Grid />
        <Sequence durationInFrames={120}><ColdOpen /></Sequence>
        <Sequence from={120} durationInFrames={120}><Origin /></Sequence>
        <Sequence from={240} durationInFrames={320}><Journey /></Sequence>
        <Sequence from={560} durationInFrames={210}><Kvantum /></Sequence>
        <Sequence from={770} durationInFrames={270}><Yum /></Sequence>
        <Sequence from={1040} durationInFrames={150}><SideQuests /></Sequence>
        <Sequence from={1190} durationInFrames={70}><EndCard /></Sequence>
    </AbsoluteFill>
);

export default IntroFilm;
