import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/* Reusable Manga & Anime UI primitives */

// Subtle floating manga ink motes & geometric shards on canvas (pauses for reduced motion)
export const MangaBackdrop = ({ density = 26 }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let w = 0, h = 0, raf = 0;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth; h = window.innerHeight;
            canvas.width = w * dpr; canvas.height = h * dpr;
            canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();

        const glyphs = ['✦', '◆', '╱', 'ゴ', 'ド', '★'];
        const motes = Array.from({ length: density }, (_, i) => ({
            x: Math.random() * w,
            y: Math.random() * h,
            vy: -(Math.random() * 0.35 + 0.15),
            vx: (Math.random() - 0.5) * 0.2,
            size: Math.random() * 7 + 8,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.01,
            glyph: glyphs[i % glyphs.length],
            alpha: Math.random() * 0.12 + 0.05,
            red: i % 5 === 0,
        }));

        const draw = () => {
            ctx.clearRect(0, 0, w, h);
            for (const m of motes) {
                if (!reduce) {
                    m.y += m.vy;
                    m.x += m.vx;
                    m.rot += m.vrot;
                    if (m.y < -20) { m.y = h + 20; m.x = Math.random() * w; }
                    if (m.x > w + 20) m.x = -20;
                    if (m.x < -20) m.x = w + 20;
                }
                ctx.save();
                ctx.translate(m.x, m.y);
                ctx.rotate(m.rot);
                ctx.globalAlpha = m.alpha;
                ctx.fillStyle = m.red ? '#e62429' : '#111115';
                ctx.font = `700 ${m.size}px "Space Grotesk", "Noto Sans JP", sans-serif`;
                ctx.fillText(m.glyph, 0, 0);
                ctx.restore();
            }
            if (!reduce) raf = requestAnimationFrame(draw);
        };
        draw();

        const onResize = () => { resize(); if (reduce) draw(); };
        const onVisibility = () => {
            cancelAnimationFrame(raf);
            if (!document.hidden && !reduce) raf = requestAnimationFrame(draw);
        };
        window.addEventListener('resize', onResize);
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', onResize);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, [density]);

    return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[1]" aria-hidden="true" />;
};

// Tilted Manga Onomatopoeia / SFX Stamp
export const SfxBadge = ({ text, subtext, color = 'crimson', className = '' }) => {
    const palette = {
        crimson: 'bg-crimson text-paper-card',
        gold: 'bg-manga-gold text-ink',
        cyan: 'bg-aura-cyan text-ink',
        ink: 'bg-ink text-paper-card',
    }[color] || 'bg-crimson text-paper-card';

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 border-[2.5px] border-ink shadow-manga-sm font-manga tracking-widest uppercase text-sm md:text-base -rotate-2 select-none ${palette} ${className}`}
        >
            <span>{text}</span>
            {subtext && <span className="font-mono text-[10px] opacity-85 tracking-normal">{subtext}</span>}
        </span>
    );
};

// Dramatic Manga Chapter Heading
export const MangaHeading = ({ chapter, title, kana, subtitle, dark = false }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-14 relative"
    >
        {chapter && (
            <div className="inline-flex items-center gap-2 mb-3">
                <span className="px-3 py-1 bg-ink text-manga-gold font-mono text-xs font-bold uppercase tracking-[0.22em] border-2 border-ink shadow-manga-sm">
                    {chapter}
                </span>
                {kana && (
                    <span className={`font-display font-black text-xs tracking-[0.2em] px-2.5 py-1 border-2 border-ink ${dark ? 'bg-paper-card text-ink' : 'bg-crimson text-paper-card'}`}>
                        {kana}
                    </span>
                )}
            </div>
        )}
        <div className="relative inline-block">
            <h2
                className={`text-4xl md:text-6xl font-manga tracking-wider uppercase px-4 py-1 ${
                    dark ? 'text-paper-card' : 'text-ink'
                }`}
                style={{
                    textShadow: dark ? '4px 4px 0 #e62429' : '4px 4px 0 #ffbe0b',
                }}
            >
                {title}
            </h2>
        </div>

        {/* Manga ink divider with diamond flash */}
        <div className="flex items-center justify-center gap-3 mt-3" aria-hidden="true">
            <span className={`h-[3px] w-14 md:w-24 ${dark ? 'bg-paper-card/40' : 'bg-ink'}`} />
            <span className="w-3.5 h-3.5 rotate-45 bg-crimson border-2 border-ink inline-block" />
            <span className="w-2.5 h-2.5 rotate-45 bg-manga-gold border-2 border-ink inline-block" />
            <span className={`h-[3px] w-14 md:w-24 ${dark ? 'bg-paper-card/40' : 'bg-ink'}`} />
        </div>

        {subtitle && (
            <p className={`mt-4 text-base md:text-lg font-semibold max-w-2xl mx-auto ${dark ? 'text-paper-card/80' : 'text-text-muted'}`}>
                {subtitle}
            </p>
        )}
    </motion.div>
);

// Comic Speech Bubble
export const SpeechBubble = ({ children, tail = 'left', className = '' }) => (
    <div className={`relative bg-paper-card text-ink border-[3px] border-ink shadow-manga p-5 md:p-6 ${className}`}>
        {children}
        {tail === 'left' && (
            <span
                className="hidden md:block absolute -left-[18px] top-8 w-0 h-0 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-r-[18px] border-r-ink"
                aria-hidden="true"
            >
                <span className="absolute -top-[7px] left-[4px] w-0 h-0 border-t-[7px] border-t-transparent border-b-[7px] border-b-transparent border-r-[14px] border-r-paper-card" />
            </span>
        )}
        {tail === 'bottom' && (
            <span
                className="hidden md:block absolute left-8 -bottom-[18px] w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[18px] border-t-ink"
                aria-hidden="true"
            >
                <span className="absolute -top-[18px] -left-[7px] w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-t-[14px] border-t-paper-card" />
            </span>
        )}
    </div>
);
