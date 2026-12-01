import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionValue } from 'framer-motion';

/**
 * Cursor-driven "power up" for the hero character.
 * Moving the cursor over or near the stage builds power (0..1); at full power the
 * character releases a blast toward the cursor, then cools down. A fast swipe across
 * the stage triggers a dash. Power drains while the cursor rests.
 *
 * Per-frame values live in MotionValues (`power`), so React re-renders only when the
 * phase changes: 'idle' | 'charging' | 'release' | 'dash'.
 * `aim` (set on release and dash) is the cursor's spot in stage pixels plus the
 * stage size, its side ('left' | 'right') and whether it was above the character.
 * `tapCharge()` is for touch: three taps charge and release.
 */
const CHARGE_PX = 2400; // cursor travel (px) for a full charge
const NEAR_PX = 140; // the cursor counts as "near" this far outside the stage
const DRAIN_PER_S = 0.22; // power lost per second while resting
const REST_MS = 260; // no movement for this long counts as resting
const DASH_SPEED = 3.2; // px per ms
const RELEASE_MS = 1300;
const DASH_MS = 520;

export default function useCursorEnergy(ref) {
    const power = useMotionValue(0);
    const [phase, setPhaseState] = useState('idle');
    const [aim, setAim] = useState({ x: 0, y: 0, w: 1, h: 1, side: 'right', up: false, dir: 1 });
    const phaseRef = useRef('idle');
    const setPhase = useCallback((p) => {
        if (phaseRef.current === p) return;
        phaseRef.current = p;
        setPhaseState(p);
    }, []);

    const last = useRef({ x: null, y: null, t: 0, moved: 0 });
    const timer = useRef(null);

    const aimAt = useCallback((clientX, clientY, dir = 1) => {
        const el = ref.current;
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const x = clientX - r.left;
        const y = clientY - r.top;
        const a = { x, y, w: r.width, h: r.height, side: x < r.width / 2 ? 'left' : 'right', up: y < r.height * 0.25 && Math.abs(x - r.width / 2) < r.width * 0.3, dir };
        setAim(a);
        return a;
    }, [ref]);

    const release = useCallback((clientX, clientY) => {
        if (phaseRef.current === 'release') return;
        aimAt(clientX, clientY);
        setPhase('release');
        power.set(1);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
            power.set(0);
            setPhase('idle');
        }, RELEASE_MS);
    }, [aimAt, power, setPhase]);

    const dash = useCallback((clientX, clientY, dir) => {
        if (phaseRef.current === 'release' || phaseRef.current === 'dash') return;
        aimAt(clientX, clientY, dir);
        setPhase('dash');
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setPhase(power.get() > 0.04 ? 'charging' : 'idle'), DASH_MS);
    }, [aimAt, power, setPhase]);

    useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const canTrack = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
        if (!canTrack) return undefined;

        const onMove = (e) => {
            const el = ref.current;
            if (!el) return;
            const r = el.getBoundingClientRect();
            const near = e.clientX > r.left - NEAR_PX && e.clientX < r.right + NEAR_PX && e.clientY > r.top - NEAR_PX && e.clientY < r.bottom + NEAR_PX;
            const inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
            const now = performance.now();
            const L = last.current;
            if (L.x != null && near) {
                const dx = e.clientX - L.x;
                const dist = Math.hypot(dx, e.clientY - L.y);
                const dt = Math.max(1, now - L.t);
                if (inside && dist / dt > DASH_SPEED && dist > 24) dash(e.clientX, e.clientY, Math.sign(dx) || 1);
                if (phaseRef.current !== 'release') {
                    const next = Math.min(1, power.get() + dist / CHARGE_PX);
                    power.set(next);
                    if (next >= 1) release(e.clientX, e.clientY);
                    else if (next > 0.04 && phaseRef.current === 'idle') setPhase('charging');
                }
                L.moved = now;
            }
            L.x = e.clientX;
            L.y = e.clientY;
            L.t = now;
        };

        // Drain while resting
        let raf = 0;
        let prev = performance.now();
        const tick = (now) => {
            const dt = (now - prev) / 1000;
            prev = now;
            if (phaseRef.current === 'charging' && now - last.current.moved > REST_MS) {
                const next = Math.max(0, power.get() - DRAIN_PER_S * dt);
                power.set(next);
                if (next <= 0.02) setPhase('idle');
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        window.addEventListener('mousemove', onMove, { passive: true });
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('mousemove', onMove);
            clearTimeout(timer.current);
        };
    }, [ref, power, dash, release, setPhase]);

    /** Touch: each tap charges a third; the third tap releases toward the tap. */
    const tapCharge = useCallback((clientX, clientY) => {
        if (phaseRef.current === 'release') return;
        const next = Math.min(1, power.get() + 0.34);
        power.set(next);
        last.current.moved = performance.now() + 1500; // hold the charge a moment
        if (next >= 1) release(clientX, clientY);
        else setPhase('charging');
    }, [power, release, setPhase]);

    return { power, phase, aim, tapCharge };
}
