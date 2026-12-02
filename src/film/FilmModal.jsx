// The intro film in a full-screen player. Remotion and the film load only when the
// film is first opened, so the page itself stays light. With reduced motion it opens
// paused, and the viewer chooses to play it.
import { lazy, Suspense, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import useDialogFocus from '../hooks/useDialogFocus';
import { FILM } from './config';

const FilmPlayer = lazy(async () => {
    const [{ Player }, film] = await Promise.all([import('@remotion/player'), import('./IntroFilm')]);
    function Loaded({ autoPlay }) {
        return (
            <Player
                component={film.default}
                durationInFrames={FILM.durationInFrames} fps={FILM.fps}
                compositionWidth={FILM.width} compositionHeight={FILM.height}
                controls autoPlay={autoPlay} clickToPlay spaceKeyToPlayOrPause
                acknowledgeRemotionLicense
                style={{ width: '100%', aspectRatio: `${FILM.width} / ${FILM.height}` }}
            />
        );
    }
    return { default: Loaded };
});

export default function FilmModal({ open, onClose }) {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    useDialogFocus(ref, open, onClose);
    return (
        <AnimatePresence>
            {open && (
                <motion.div className="fixed inset-0 z-[60] bg-ink/95 backdrop-blur flex items-center justify-center p-3 sm:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div ref={ref} role="dialog" aria-modal="true" aria-label="My story, a 42-second film" className="w-full max-w-[1280px] flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-4">
                            <p className="m-0 font-mono text-xs tracking-[0.24em] uppercase text-cyan">My story · 0:42</p>
                            <div className="flex items-center gap-2">
                                <button type="button" onClick={onClose} className="min-h-[44px] px-4 rounded-full border border-paper/25 text-sm font-semibold text-paper hover:border-paper/60">Skip to the page</button>
                                <button type="button" onClick={onClose} aria-label="Close the film" className="w-11 h-11 rounded-full border border-paper/25 flex items-center justify-center text-paper hover:border-paper/60"><X size={18} /></button>
                            </div>
                        </div>
                        <div className="rounded-2xl overflow-hidden border border-paper/10 bg-ink">
                            <Suspense fallback={<div className="aspect-video flex items-center justify-center font-mono text-sm text-muted">Loading the film…</div>}>
                                <FilmPlayer autoPlay={!reduce} />
                            </Suspense>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
