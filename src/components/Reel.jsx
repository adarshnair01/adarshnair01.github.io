// The showreel, made with HyperFrames (see showreel/). A muted loop in a band between
// sections, and a full-screen player with sound controls.
import { useEffect, useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import useDialogFocus from '../hooks/useDialogFocus';

const REEL = { mp4: '/reel/showreel.mp4', webm: '/reel/showreel.webm', poster: '/reel/poster.jpg' };

export function ReelDialog({ open, onClose }) {
    const ref = useRef(null);
    useDialogFocus(ref, open, onClose);
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm" onClick={onClose}>
            <div ref={ref} role="dialog" aria-modal="true" aria-label="Showreel" className="relative w-full max-w-[1200px]" onClick={(e) => e.stopPropagation()}>
                <button type="button" onClick={onClose} aria-label="Close the reel" className="absolute -top-14 right-0 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white"><X size={18} /></button>
                <video className="aspect-video w-full rounded-xl bg-black" controls autoPlay playsInline poster={REEL.poster}>
                    <source src={REEL.webm} type="video/webm" />
                    <source src={REEL.mp4} type="video/mp4" />
                </video>
            </div>
        </div>
    );
}

export function ReelBand({ onOpen }) {
    const ref = useRef(null);
    const [on, setOn] = useState(false);
    useEffect(() => {
        // Autoplay the muted loop only on wide screens with data to spare; elsewhere the poster shows.
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.innerWidth < 900 || navigator.connection?.saveData) return undefined;
        const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '0px' });
        if (ref.current) io.observe(ref.current);
        return () => io.disconnect();
    }, []);
    useEffect(() => {
        const v = ref.current?.querySelector('video');
        if (!v) return;
        if (on) v.play().catch(() => {}); else v.pause();
    }, [on]);

    return (
        <section aria-label="Showreel" className="relative" ref={ref}>
            <div className="mx-auto max-w-page px-4 py-10 sm:px-8">
                <button type="button" onClick={onOpen} className="group relative block w-full overflow-hidden rounded-2xl border border-line text-left">
                    <video className="aspect-[21/9] w-full object-cover opacity-80 transition-opacity group-hover:opacity-100" muted loop playsInline preload="none" poster={REEL.poster}>
                        <source src={REEL.webm} type="video/webm" />
                        <source src={REEL.mp4} type="video/mp4" />
                    </video>
                    <span className="absolute inset-0 bg-gradient-to-r from-stage/90 via-stage/30 to-transparent" />
                    <span className="absolute bottom-6 left-6 flex items-center gap-4 sm:bottom-10 sm:left-10">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-white transition-transform group-hover:scale-105"><Play size={20} aria-hidden="true" /></span>
                        <span>
                            <span className="block font-display text-2xl font-medium text-white sm:text-3xl">Watch the reel</span>
                            <span className="block font-mono text-xs text-soft">40 s · ten years of work in motion</span>
                        </span>
                    </span>
                </button>
            </div>
        </section>
    );
}
