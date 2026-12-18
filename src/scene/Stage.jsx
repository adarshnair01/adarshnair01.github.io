// The fixed stage behind the page. It loads three.js after the page has painted, maps
// scroll position to "which two sections, how far between them", and shows the cluster
// label when the visitor hovers a cluster in the hero.
import { useEffect, useRef, useState } from 'react';
import { EMBEDDING } from '../data/profile';
import { CLUSTERS } from './shapes';
import { ORDER, attach, detach } from './bus';

// Section elements on the page, by scene (the hero section's id is "top").
const ELEMENT = { hero: 'top' };

const LABELS = { genai: 'GenAI and agents', reco: 'Personalisation', forecast: 'Forecasting', mmm: 'Marketing science', research: 'Research' };

function hasWebGL() {
    try {
        const c = document.createElement('canvas');
        return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
        return false;
    }
}

const groups = EMBEDDING.groups.map((g) => ({ id: g.id, points: EMBEDDING.points.filter((p) => p.group === g.id) }));

export default function Stage() {
    const canvas = useRef(null);
    const caption = useRef(null);
    const hoverRef = useRef(-1);
    const engineRef = useRef(null);
    const [hover, setHover] = useState(null);
    const [mode, setMode] = useState('loading');
    const [still, setStill] = useState('hero');

    useEffect(() => {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let disposed = false;
        let scrollRaf = 0;

        const elements = () => ORDER.map((k) => document.getElementById(ELEMENT[k] || k));

        // Scroll → (from, to, morph). A section's morph starts when its top reaches 70%
        // of the viewport and is complete at 20%.
        const measure = () => {
            scrollRaf = 0;
            const vh = window.innerHeight;
            const els = elements();
            let fi = 0;
            let ti = 1;
            let morph = 0;
            for (let k = 1; k < els.length; k += 1) {
                if (!els[k]) continue;
                const top = els[k].getBoundingClientRect().top / vh;
                const m = Math.min(1, Math.max(0, (0.7 - top) / 0.5));
                if (m > 0) { fi = k - 1; ti = k; morph = m; }
            }
            const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 4;
            if (atBottom) { fi = els.length - 2; ti = els.length - 1; morph = 1; }
            engineRef.current?.setScroll(fi, ti, morph);
            setStill(ORDER[morph > 0.5 ? ti : fi]);
        };
        const onScroll = () => { if (!scrollRaf) scrollRaf = requestAnimationFrame(measure); };

        const onClick = (e) => {
            const i = hoverRef.current;
            if (i < 0 || e.target.closest('a, button, input, textarea, [role="dialog"]')) return;
            document.getElementById(CLUSTERS[i].section)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        };

        if (!hasWebGL()) {
            document.documentElement.classList.add('no-webgl');
            queueMicrotask(() => setMode('fallback'));
            window.addEventListener('scroll', onScroll, { passive: true });
            measure();
            return () => window.removeEventListener('scroll', onScroll);
        }

        const start = async () => {
            try { await document.fonts.load('700 160px "Space Grotesk"'); } catch { /* use the fallback face */ }
            const { createStage } = await import('./engine.js');
            if (disposed || !canvas.current) return;
            const engine = createStage(canvas.current, {
                order: ORDER,
                groups,
                reduced,
                onHover: (i) => {
                    hoverRef.current = i;
                    document.body.style.cursor = i >= 0 ? 'pointer' : '';
                    if (i < 0) { setHover(null); return; }
                    const at = engine.projectCluster(i);
                    const c = CLUSTERS[i];
                    setHover({ i, x: at.x, y: at.y, label: LABELS[c.id], points: groups.find((g) => g.id === c.id)?.points.map((p) => p.label) || [] });
                },
                onIntro: (t) => {
                    const el = caption.current;
                    if (!el) return;
                    const text = 'loss → 0.000 · converged';
                    const n = Math.max(0, Math.min(text.length, Math.floor((t - 2.2) * 28)));
                    el.textContent = text.slice(0, n);
                    el.style.opacity = t < 2.2 ? '0' : t > 5.4 ? '0' : '1';
                },
            });
            engineRef.current = engine;
            attach(engine);
            setMode('webgl');
            measure();
        };
        // Let the page paint first.
        const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 120));
        idle(() => { start(); });

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        window.addEventListener('click', onClick);
        return () => {
            disposed = true;
            cancelAnimationFrame(scrollRaf);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            window.removeEventListener('click', onClick);
            engineRef.current?.dispose();
            engineRef.current = null;
            detach();
        };
    }, []);

    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
            <div className="absolute inset-0 bg-stage" style={{ background: 'radial-gradient(80% 70% at 62% 38%, #101631 0%, #07090d 70%)' }} />
            {mode === 'fallback' && ORDER.map((k) => (
                <img key={k} src={`/scene/${k}.webp`} alt="" loading={k === 'hero' ? 'eager' : 'lazy'}
                    className="absolute inset-0 h-full w-full object-cover transition-opacity duration-200"
                    style={{ opacity: still === k ? 0.9 : 0 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            ))}
            <canvas ref={canvas} className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${mode === 'webgl' ? 'opacity-100' : 'opacity-0'}`} />
            <p ref={caption} className="absolute left-1/2 top-[33%] m-0 -translate-x-1/2 lg:left-[57%] lg:top-[44%] font-mono text-xs tracking-[0.08em] text-light opacity-0 transition-opacity duration-300 sm:text-sm" />
            {hover && (
                <div className="absolute w-[260px] rounded-xl border border-white/10 bg-glass p-4 backdrop-blur-md"
                    style={{ left: Math.min(hover.x + 24, window.innerWidth - 280), top: Math.max(80, hover.y - 40) }}>
                    <p className="m-0 font-mono text-[11px] uppercase tracking-[0.12em]" style={{ color: `#${CLUSTERS[hover.i].color.toString(16).padStart(6, '0')}` }}>{hover.label}</p>
                    <p className="mt-2 mb-0 text-sm leading-relaxed text-text">{hover.points.join(' · ')}</p>
                    <p className="mt-3 mb-0 font-mono text-[11px] text-muted">click to open →</p>
                </div>
            )}
        </div>
    );
}
