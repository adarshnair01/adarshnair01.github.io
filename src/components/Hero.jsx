import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useTransform } from 'framer-motion';
import { FileText, Zap, Sparkles, ArrowDownRight } from 'lucide-react';
import { RESUME_URL } from '../siteConfig';
import { SpeechBubble, SfxBadge } from './MangaUI';
import useCursorFollow from '../hooks/useCursorFollow';
import useCursorEnergy from '../hooks/useCursorEnergy';
import { Aura, Sparks, Debris, Orb, Release, Afterimages } from './PowerFx';

const tickerItems = [
    'RECOMMENDATION ENGINES',
    '5M+ DAILY USERS',
    'TIME-SERIES FORECASTING',
    '2,000+ STORES',
    'PROPENSITY & CHURN',
    'GENERATIVE AI & LLMS',
    'DATA SCIENCE LEADERSHIP',
];

// Poses for each moment of the power-up, in colour and in ink.
// release: firing toward the cursor (by side, or upward); dash: a fast swipe.
const POSES = {
    color: {
        idle: '/character/color-center.webp',
        charging: '/character/color-action.webp',
        releaseLeft: '/character/color-far-left.webp',
        releaseRight: '/character/color-far-right.webp',
        releaseUp: '/character/color-look-up.webp',
        dashLeft: '/character/color-action.webp',
        dashRight: '/character/color-action.webp',
    },
    ink: {
        idle: '/character/ink-guard-right.webp',
        charging: '/character/ink-power-center.webp',
        releaseLeft: '/character/ink-dash-left.webp',
        releaseRight: '/character/ink-strike-right.webp',
        releaseUp: '/character/ink-uppercut.webp',
        dashLeft: '/character/ink-dash-left.webp',
        dashRight: '/character/ink-strike-right.webp',
    },
};

// The move names: original, data-science flavoured
const MOVES = {
    color: { idle: 'READY…', low: 'ゴゴゴ…', high: 'POWER UP!!', release: 'BACKPROP BEAM!!', dash: 'OVERFIT OVERDRIVE!', form: 'GOLDEN GRADIENT', tag: 'GOLDEN GRADIENT FORM' },
    ink: { idle: 'FOCUS…', low: 'ドドド…', high: 'SAGE MODE!!', release: 'GRADIENT BURST!!', dash: 'OVERFIT OVERDRIVE!', form: 'SAGE OF STATISTICS', tag: 'SAGE OF STATISTICS' },
};

const poseFor = (set, phase, aim) => {
    if (phase === 'release') return aim.up ? set.releaseUp : aim.side === 'left' ? set.releaseLeft : set.releaseRight;
    if (phase === 'dash') return aim.dir < 0 ? set.dashLeft : set.dashRight;
    return phase === 'charging' ? set.charging : set.idle;
};

const Hero = () => {
    const [mangaMode, setMangaMode] = useState(false);
    const stageRef = useRef(null);
    const { smoothX, smoothY } = useCursorFollow(stageRef);

    // 60fps spring-driven parallax & 3D lean toward cursor
    const charX = useTransform(smoothX, [-1, 1], [-18, 18]);
    const charY = useTransform(smoothY, [-1, 1], [-8, 10]);
    const charRotateY = useTransform(smoothX, [-1, 1], [-12, 12]);
    const charRotateX = useTransform(smoothY, [-1, 1], [7, -7]);
    const auraX = useTransform(smoothX, [-1, 1], [16, -16]);
    const auraY = useTransform(smoothY, [-1, 1], [12, -12]);

    const mode = mangaMode ? 'ink' : 'color';
    const reduce = useReducedMotion();
    const { power, phase, aim, tapCharge } = useCursorEnergy(stageRef);
    const [powerHigh, setPowerHigh] = useState(false);
    useMotionValueEvent(power, 'change', (v) => { const hi = v > 0.55; if (hi !== powerHigh) setPowerHigh(hi); });
    const meter = useTransform(power, (v) => `${Math.round(v * 100)}%`);
    const set = POSES[mode];
    const activeSrc = poseFor(set, phase, aim);
    const moves = MOVES[mode];
    const sfx = phase === 'release' ? moves.release : phase === 'dash' ? moves.dash : phase === 'charging' ? (powerHigh ? moves.high : moves.low) : moves.idle;
    const pointerType = useRef('mouse');
    const onStageClick = (e) => {
        // A tap on a touch screen charges; a mouse click switches form
        if (pointerType.current === 'touch') tapCharge(e.clientX, e.clientY);
        else setMangaMode((v) => !v);
    };

    return (
        <section className="min-h-screen flex flex-col justify-center pt-28 pb-10 relative">
            {/* Double-page Manga Cover Spread */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

                {/* Left / Main Title Panel (7 cols) */}
                <motion.div
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.65 }}
                    className="lg:col-span-7 space-y-6"
                >
                    {/* Magazine Issue Strip */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        <SfxBadge text="CHAPTER 00" subtext="// PROLOGUE" color="ink" />
                        <span className="px-3 py-1 bg-manga-gold border-[2.5px] border-ink shadow-manga-sm font-mono text-xs font-bold uppercase tracking-widest text-ink">
                            BENGALURU · INDIA
                        </span>
                        <span className="px-2.5 py-1 bg-paper-card border-2 border-ink font-display font-black text-xs text-crimson tracking-widest">
                            週刊データサイエンス
                        </span>
                    </div>

                    {/* Main Manga Cover Masthead */}
                    <div className="relative">
                        <div className="inline-block bg-paper-card border-[4px] border-ink shadow-manga-lg px-6 py-5 md:px-9 md:py-7 relative overflow-hidden">
                            <div className="absolute inset-0 speed-lines opacity-40 pointer-events-none" aria-hidden="true" />
                            <div className="absolute top-0 right-0 w-24 h-24 halftone-dots-red opacity-60 pointer-events-none" aria-hidden="true" />

                            <p className="relative z-10 font-mono text-xs md:text-sm font-bold uppercase tracking-[0.25em] text-crimson mb-1">
                                STARRING // PROTAGONIST
                            </p>
                            <h1
                                className="relative z-10 text-6xl sm:text-7xl md:text-8xl font-manga tracking-wider uppercase text-ink leading-[0.95]"
                                style={{ textShadow: '5px 5px 0 #ffbe0b' }}
                            >
                                Adarsh Nair
                            </h1>
                            <div className="relative z-10 mt-4 inline-flex flex-wrap items-center gap-2 bg-ink text-paper-card px-4 py-2 border-2 border-ink">
                                <span className="font-display font-bold text-base sm:text-xl md:text-2xl tracking-wide">
                                    Data Science Manager
                                </span>
                                <span className="text-manga-gold font-manga text-xl md:text-2xl">&amp;</span>
                                <span className="font-display font-extrabold text-base sm:text-xl md:text-2xl text-manga-gold uppercase tracking-wide">
                                    ML Engineer
                                </span>
                            </div>
                        </div>

                        {/* Floating Comic SFX */}
                        <div className="hidden sm:block absolute -top-4 -right-2 md:right-6 z-20 rotate-6">
                            <SfxBadge text="BAM!" subtext="ML POWER" color="crimson" />
                        </div>
                    </div>

                    {/* Speech Bubble Bio */}
                    <SpeechBubble tail="bottom" className="max-w-2xl">
                        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-crimson mb-1.5">
                            ▸ CHARACTER INTRO
                        </p>
                        <p className="text-ink text-base md:text-lg font-semibold leading-relaxed">
                            I lead data science teams that build predictive models and recommendation engines
                            used by millions of customers every day, turning complex data into measurable business impact.
                        </p>
                    </SpeechBubble>

                    {/* Action Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25, duration: 0.45 }}
                        className="flex flex-wrap gap-3 sm:gap-4 pt-1"
                    >
                        <a href="#projects" className="manga-btn-primary">
                            View My Work <ArrowDownRight size={17} aria-hidden="true" />
                        </a>
                        <a
                            href={RESUME_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="manga-btn-gold"
                        >
                            <FileText size={16} aria-hidden="true" /> Résumé
                        </a>
                        <a href="#contact" className="manga-btn-light">
                            Get in Touch
                        </a>
                    </motion.div>
                </motion.div>

                {/* Right / Interactive Character Standee Manga Panel (5 cols) */}
                <motion.div
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, delay: 0.1 }}
                    className="lg:col-span-5"
                >
                    <div
                        className={`relative border-[4px] border-ink shadow-manga-lg overflow-hidden transition-colors duration-300 ${
                            mangaMode ? 'bg-paper-card' : 'bg-gradient-to-b from-panel-grey-light to-panel-grey'
                        }`}
                    >
                        {/* Top Panel Bar */}
                        <div className="flex items-center justify-between px-4 py-2.5 bg-panel-grey text-paper-card border-b-[3px] border-ink relative z-20">
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-crimson" />
                                <span className="font-mono text-[11px] font-bold uppercase tracking-widest">
                                    {mangaMode ? 'INK MODE // SAGE FORM' : 'ANIME COLOR // GOLDEN FORM'}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMangaMode((v) => !v)}
                                className="px-2.5 py-1 bg-manga-gold text-ink font-mono text-[10px] font-bold uppercase tracking-wider border-2 border-paper-card hover:bg-crimson hover:text-paper-card transition-colors inline-flex items-center gap-1"
                            >
                                {mangaMode ? <Sparkles size={11} /> : <Zap size={11} />}
                                {mangaMode ? 'Color Form' : 'Awaken Ink'}
                            </button>
                        </div>

                        {/* Character Stage */}
                        <div
                            ref={stageRef}
                            onPointerDown={(e) => { pointerType.current = e.pointerType; }}
                            onClick={onStageClick}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMangaMode((v) => !v); } }}
                            aria-label="Character: move your cursor over it to power up, click to switch between colour and ink form"
                            style={{ perspective: 900 }}
                            className="relative h-[430px] sm:h-[490px] overflow-hidden cursor-pointer select-none group"
                        >
                          {/* Everything in the stage shakes on a release */}
                          <motion.div
                            className="absolute inset-0 flex items-end justify-center"
                            animate={phase === 'release' && !reduce ? { x: [0, -12, 10, -8, 6, -3, 0], y: [0, 6, -5, 4, -2, 0, 0] } : { x: 0, y: 0 }}
                            transition={{ duration: 0.45 }}
                          >
                            {/* Speed lines + halftone background */}
                            <div
                                className={`absolute inset-0 ${
                                    mangaMode ? 'speed-lines opacity-75' : 'speed-lines-light opacity-50'
                                }`}
                                aria-hidden="true"
                            />
                            <div
                                className={`absolute inset-0 ${
                                    mangaMode ? 'halftone-dots opacity-35' : 'halftone-dots-red opacity-45'
                                }`}
                                aria-hidden="true"
                            />

                            {/* Geometric Shattered Motif echoing the graphic on Adarsh's T-shirt */}
                            <motion.svg
                                viewBox="0 0 300 300"
                                style={{ x: auraX, y: auraY }}
                                className={`absolute top-6 right-4 w-44 h-44 pointer-events-none transition-transform duration-500 group-hover:scale-110 ${
                                    mangaMode ? 'text-crimson/25' : 'text-manga-gold/25'
                                }`}
                                aria-hidden="true"
                            >
                                <polygon points="150,20 185,115 280,105 200,165 235,260 150,200 75,265 105,170 25,110 120,115" fill="currentColor" />
                                <path d="M150 10 L175 140 L290 95 M150 290 L135 160 L20 210" stroke="currentColor" strokeWidth="3" fill="none" />
                            </motion.svg>

                            {/* Dynamic Pose SFX Callout */}
                            <motion.div
                                style={{ x: auraX, y: auraY, textShadow: '3px 3px 0 #e62429' }}
                                className={`absolute top-5 left-4 font-manga text-3xl sm:text-4xl tracking-wider pointer-events-none select-none z-20 ${
                                    mangaMode ? 'text-ink' : 'text-paper-card'
                                }`}
                                aria-hidden="true"
                            >
                                <motion.span
                                    key={sfx}
                                    className={`inline-block ${phase === 'release' ? 'text-5xl sm:text-6xl' : ''}`}
                                    initial={reduce ? false : { scale: 1.6, rotate: -6, opacity: 0 }}
                                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                                    transition={{ type: 'spring', stiffness: 380, damping: 16 }}
                                >
                                    {sfx}
                                </motion.span>
                            </motion.div>

                            {/* Power-up: aura and rising rocks behind the character */}
                            <Aura power={power} mode={mode} phase={phase} />
                            <Debris power={power} />
                            {phase === 'dash' && !reduce && <Afterimages key={`dash-${aim.dir}`} src={activeSrc} dir={aim.dir} />}

                            {/* Stacked Bottom-Aligned Character Sprites (Zero Flicker Crossfade) */}
                            <motion.div
                                style={{
                                    x: charX,
                                    y: charY,
                                    rotateX: charRotateX,
                                    rotateY: charRotateY,
                                    transformStyle: 'preserve-3d',
                                }}
                                className="relative z-10 w-full h-[90%] flex items-end justify-center pointer-events-none"
                            >
                                {[...new Set(Object.values(set))].map((src) => {
                                    const isActive = activeSrc === src;
                                    return (
                                        <img
                                            key={src}
                                            src={src}
                                            alt={isActive ? `Adarsh Nair as an anime character, ${phase === 'idle' ? 'standing ready' : 'powering up'}` : ''}
                                            aria-hidden={!isActive}
                                            className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-full w-auto max-w-[94%] object-contain object-bottom drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)] transition-all duration-150 ease-out ${
                                                isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'
                                            }`}
                                        />
                                    );
                                })}
                            </motion.div>

                            {/* Power-up: sparks and the energy orb in front; the release beam */}
                            <Sparks power={power} mode={mode} />
                            <Orb power={power} mode={mode} />
                            {phase === 'release' && !reduce && <Release key={`${aim.x},${aim.y}`} aim={aim} mode={mode} />}

                            {/* Corner Stat Callouts */}
                            <div className="absolute bottom-3 left-3 z-20 bg-paper-card border-2 border-ink px-2.5 py-1.5 shadow-[3px_3px_0_#111115]">
                                <div className="font-manga text-lg leading-none text-crimson">5M+</div>
                                <div className="font-mono text-[9px] font-bold uppercase text-ink">Daily Users</div>
                            </div>
                            <div className="absolute bottom-3 right-3 z-20 bg-manga-gold border-2 border-ink px-2.5 py-1.5 shadow-[3px_3px_0_#111115]">
                                <div className="font-manga text-lg leading-none text-ink">2,000+</div>
                                <div className="font-mono text-[9px] font-bold uppercase text-ink">Stores ML</div>
                            </div>
                          </motion.div>
                        </div>

                        {/* Panel Caption Strip */}
                        <div className="px-4 py-2 bg-crimson text-paper-card border-t-[3px] border-ink flex items-center justify-between gap-3 text-[11px] font-mono font-bold uppercase tracking-wider">
                            <span className="hidden sm:inline">MOVE YOUR CURSOR TO POWER UP · CLICK TO SWITCH FORM</span>
                            <span className="sm:hidden">TAP TO POWER UP</span>
                            <span className="flex items-center gap-2 shrink-0" aria-hidden="true">
                                <span>{moves.form}</span>
                                <span className="relative block w-20 h-2.5 bg-ink border border-paper-card overflow-hidden">
                                    <motion.span className="absolute inset-y-0 left-0 bg-manga-gold" style={{ width: meter }} />
                                </span>
                            </span>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Bottom Manga Marquee Strip */}
            <div className="mt-14 border-y-[3px] border-ink bg-panel-grey text-paper-card py-2.5 overflow-hidden shadow-manga-sm">
                <div className="flex w-max animate-marquee">
                    {[0, 1].map((dup) => (
                        <div key={dup} className="flex items-center gap-6 px-3 shrink-0">
                            {tickerItems.map((item) => (
                                <span key={`${dup}-${item}`} className="inline-flex items-center gap-3 font-manga tracking-widest text-lg md:text-xl text-paper-card">
                                    <span className="text-manga-gold">★</span>
                                    <span>{item}</span>
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Hero;
