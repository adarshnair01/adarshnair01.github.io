// Built on weekends: the tool screenshots on an arc of 3D screens. On desktop the arc is
// pinned and scrolling moves through the tools (the buttons and arrow keys scroll there too);
// on phones it is a row you swipe.
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Github } from 'lucide-react';
import { BUILT } from '../data/profile';
import { Reveal, Sting } from './ui';

const host = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');

function Screen({ b, eager }) {
    return (
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0b0e16] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
            <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2" aria-hidden="true">
                <span className="flex gap-1"><i className="h-2 w-2 rounded-full bg-white/15" /><i className="h-2 w-2 rounded-full bg-white/15" /><i className="h-2 w-2 rounded-full bg-white/15" /></span>
                <span className="min-w-0 flex-1 truncate rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-muted">{host(b.href || b.source)}</span>
            </div>
            <div className="relative aspect-[16/9]">
                <img src={b.image} alt={`${b.title} screenshot`} loading={eager ? 'eager' : 'lazy'} decoding="async" width="1600" height="900" className="h-full w-full object-cover object-top" />
                {b.imageNote && <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-white">{b.imageNote}</span>}
            </div>
        </div>
    );
}

export default function Built() {
    const [active, setActive] = useState(0);
    const track = useRef(null);
    const N = BUILT.length;
    const b = BUILT[active];

    // Scroll position inside the pinned track picks the tool at the front.
    useEffect(() => {
        const wide = window.matchMedia('(min-width: 1024px)');
        let raf = 0;
        const read = () => {
            raf = 0;
            const el = track.current;
            if (!el || !wide.matches) return;
            const r = el.getBoundingClientRect();
            const total = r.height - window.innerHeight;
            if (total <= 0) return;
            const p = Math.min(1, Math.max(0, -r.top / total));
            setActive(Math.min(N - 1, Math.floor(p * N)));
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };
        read();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            cancelAnimationFrame(raf);
        };
    }, [N]);

    // Buttons, arrow keys and focus scroll to a tool, so scrolling and clicking stay in step.
    const show = (i) => {
        const el = track.current;
        i = Math.min(N - 1, Math.max(0, i));
        if (!el) return;
        const total = el.offsetHeight - window.innerHeight;
        const top = el.getBoundingClientRect().top + window.scrollY + (total * (i + 0.5)) / N;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
        setActive(i);
    };
    const go = (d) => show(active + d);

    return (
        <section id="built" aria-labelledby="built-title" className="relative overflow-x-clip">
            <div className="mx-auto max-w-page px-4 pb-[72px] pt-[88px] sm:px-8 lg:pb-[120px] lg:pt-[140px]">
                <Sting n="06" eyebrow="Built on weekends" id="built-title">Open tools I design, build and ship myself.</Sting>
                <p className="lede">Small products that keep my engineering sharp, from in-browser speech recognition to Bayesian modelling.</p>

                {/* Desktop: an arc of screens in perspective, pinned while you scroll through it. */}
                <div ref={track} data-built-track className="relative hidden lg:block" style={{ height: `calc(100vh + ${N * 34}vh)` }}>
                <div className="sticky top-0 flex h-screen flex-col justify-center">
                <div className="relative h-[440px]" style={{ perspective: '1600px' }}
                    onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } }}>
                    {BUILT.map((x, i) => {
                        const o = i - active;
                        const abs = Math.abs(o);
                        return (
                            <a key={x.title} href={x.href || x.source} target={x.href ? undefined : '_blank'} rel={x.href ? undefined : 'noopener noreferrer'}
                                onFocus={() => { if (i !== active) show(i); }}
                                onClick={(e) => { if (i !== active) { e.preventDefault(); show(i); } }} aria-label={`${x.title}: ${x.line}`}
                                className="absolute left-1/2 top-0 block w-[560px] transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
                                style={{
                                    transform: `translateX(calc(-50% + ${o * 330}px)) translateZ(${-abs * 220}px) rotateY(${-o * 24}deg)`,
                                    opacity: abs > 2 ? 0 : 1 - abs * 0.25,
                                    filter: abs ? 'brightness(0.55)' : 'none',
                                    zIndex: 10 - abs,
                                    pointerEvents: abs > 2 ? 'none' : 'auto',
                                }}>
                                <Screen b={x} eager={abs === 0} />
                            </a>
                        );
                    })}
                </div>
                <Reveal className="mx-auto mt-10 flex w-full max-w-[720px] items-start justify-between gap-8">
                    <div aria-live="polite">
                        <p className="m-0 font-mono text-xs text-light">0{active + 1} / 0{N} <span className="ml-2 text-muted">· scroll to flip through</span></p>
                        <h3 className="mt-2 mb-0 text-2xl font-medium">{b.title}</h3>
                        <p className="mt-2 mb-0 max-w-[520px] text-[15px] leading-relaxed text-soft">{b.line}</p>
                        <div className="mt-3 flex flex-wrap gap-1.5">{b.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                        <div className="mt-4 flex gap-5 text-sm">
                            {b.href && <a href={b.href} className="link inline-flex items-center gap-1">Open <ArrowUpRight size={14} aria-hidden="true" /></a>}
                            <a href={b.source} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1"><Github size={14} aria-hidden="true" /> Source code</a>
                        </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                        <button type="button" onClick={() => go(-1)} disabled={active === 0} aria-label="Previous tool" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white hover:border-white/40 disabled:opacity-30"><ChevronLeft size={18} /></button>
                        <button type="button" onClick={() => go(1)} disabled={active === N - 1} aria-label="Next tool" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white hover:border-white/40 disabled:opacity-30"><ChevronRight size={18} /></button>
                    </div>
                </Reveal>
                </div>
                </div>

                {/* Phones and tablets: a row to swipe. */}
                <ul className="-mx-4 mt-10 flex list-none snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 lg:hidden">
                    {BUILT.map((x) => (
                        <li key={x.title} className="w-[84%] shrink-0 snap-center sm:w-[60%]">
                            <a href={x.href || x.source} className="block"><Screen b={x} /></a>
                            <p className="mt-3 mb-0 font-semibold text-white">{x.title}</p>
                            <p className="mt-1 mb-0 text-sm leading-relaxed text-soft">{x.line}</p>
                            <a href={x.source} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-sm text-muted hover:text-white"><Github size={14} aria-hidden="true" /> Source</a>
                        </li>
                    ))}
                </ul>

            </div>
        </section>
    );
}
