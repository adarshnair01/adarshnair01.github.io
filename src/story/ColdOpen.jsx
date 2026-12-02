// Chapter 00: the name, light trails and the headline numbers, played on load.
// Scrolling away pushes the title back and fades it.
import { useEffect, useRef } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Play } from 'lucide-react';
import { COLORS } from './data';
import { Count, Kicker } from './motion';

const ease = [0.2, 0.8, 0.2, 1];

export default function ColdOpen({ onPlay }) {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const titleY = useTransform(scrollYProgress, [0, 1], [0, -120]);
    const titleScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
    const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
    // Numbers count up once the title has landed
    const count = useMotionValue(reduce ? 1 : 0);
    useEffect(() => {
        if (reduce) return undefined;
        const c = animate(count, 1, { duration: 1.6, delay: 2.1, ease: 'easeOut' });
        return () => c.stop();
    }, [count, reduce]);
    const enter = (delay) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay, ease } });

    return (
        <section id="top" ref={ref} aria-label="Cold open" className="relative min-h-[100svh] flex items-center overflow-hidden">
            <div aria-hidden="true" className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(244,239,230,.04)_1px,transparent_1px),linear-gradient(90deg,rgba(244,239,230,.04)_1px,transparent_1px)] [background-size:64px_64px]" />
            <div aria-hidden="true" className="absolute -left-[10%] top-[30%] w-[70%] h-[70%] rounded-full blur-3xl" style={{ background: 'radial-gradient(closest-side, rgba(63,215,255,.16), transparent)' }} />
            <div aria-hidden="true" className="absolute -right-[8%] -top-[10%] w-[55%] h-[60%] rounded-full blur-3xl" style={{ background: 'radial-gradient(closest-side, rgba(255,176,0,.14), transparent)' }} />

            <svg aria-hidden="true" viewBox="0 0 1440 800" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
                <motion.path
                    d="M-20 620 C 260 620, 380 400, 640 430 S 1040 690, 1460 240"
                    fill="none" stroke={COLORS.cyan} strokeWidth="2.5" strokeLinecap="round"
                    style={{ filter: `drop-shadow(0 0 8px ${COLORS.cyan})` }}
                    initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1] }}
                />
                <motion.path
                    d="M-20 690 C 300 710, 520 500, 760 530 S 1180 740, 1460 340"
                    fill="none" stroke={COLORS.amber} strokeWidth="1.5" strokeLinecap="round" opacity=".7"
                    initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.6, delay: 0.4, ease: [0.65, 0, 0.35, 1] }}
                />
            </svg>

            <motion.div style={reduce ? undefined : { y: titleY, scale: titleScale, opacity: fade }} className="relative w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-14 pt-28 pb-24 flex flex-col gap-6 sm:gap-7">
                <motion.div {...enter(0.2)}><Kicker>Chapter 00 · Cold open</Kicker></motion.div>
                <h1 className="m-0 font-display uppercase leading-[0.86] tracking-[0.01em] text-[clamp(84px,15vw,220px)]">
                    {['Adarsh', 'Nair'].map((w, i) => (
                        <span key={w} className="block overflow-hidden">
                            <motion.span
                                className="block" style={{ color: i ? COLORS.amber : COLORS.paper }}
                                initial={reduce ? false : { y: '105%' }} animate={{ y: '0%' }} transition={{ duration: 0.8, delay: 0.35 + i * 0.2, ease }}
                            >{w}</motion.span>
                        </span>
                    ))}
                </h1>
                <motion.span
                    aria-hidden="true" className="block h-1 w-[min(560px,80%)] origin-left"
                    style={{ background: `linear-gradient(90deg, ${COLORS.amber}, ${COLORS.cyan})` }}
                    initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: 1.3, ease: [0.65, 0, 0.35, 1] }}
                />
                <motion.p {...enter(1.5)} className="m-0 max-w-[640px] text-lg sm:text-xl leading-relaxed text-soft">
                    Senior Data Science Manager at Yum! Brands, Bengaluru. I lead teams that build predictive models and recommendation engines used by millions of customers every day.
                </motion.p>
                <motion.div {...enter(1.8)} className="flex flex-wrap items-center gap-3.5">
                    <button type="button" onClick={onPlay} className="group inline-flex items-center gap-3 min-h-[56px] pl-2.5 pr-6 rounded-full bg-amber text-ink font-bold text-base hover:bg-[#ffc233] transition-colors">
                        <span className="w-10 h-10 rounded-full bg-ink flex items-center justify-center"><Play size={15} fill={COLORS.amber} color={COLORS.amber} aria-hidden="true" /></span>
                        Play my story · 0:42
                    </button>
                    <a href="#origin" className="inline-flex items-center min-h-[56px] px-6 rounded-full border border-paper/35 text-paper font-semibold hover:border-paper/70 transition-colors">Scroll through it instead</a>
                </motion.div>
                <motion.div {...enter(2.1)} className="grid grid-cols-3 gap-4 sm:gap-6 max-w-[900px] pt-6 sm:pt-7 border-t border-paper/10">
                    {[
                        { to: 5, suffix: 'M+', decimals: 1, label: 'Daily users served' },
                        { to: 2000, suffix: '+', label: 'Stores forecast' },
                        { to: 15, prefix: '+', suffix: '%', label: 'Revenue lift' },
                    ].map((s) => (
                        <div key={s.label}>
                            <div className="font-display text-[clamp(30px,4.4vw,56px)] leading-none"><Count p={count} at={[0, 1]} {...s} /></div>
                            <div className="mt-1.5 font-mono text-[10px] sm:text-xs tracking-[0.14em] uppercase text-muted">{s.label}</div>
                        </div>
                    ))}
                </motion.div>
            </motion.div>
            <p className="absolute left-1/2 -translate-x-1/2 bottom-5 m-0 font-mono text-[11px] tracking-[0.3em] text-muted animate-pulse motion-reduce:animate-none">SCROLL · CHAPTER 01</p>
        </section>
    );
}
