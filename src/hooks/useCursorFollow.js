import { useEffect, useState } from 'react';
import { useMotionValue, useSpring } from 'framer-motion';

/**
 * Tracks cursor position relative to a target element without re-rendering on
 * every pointer move. Exposes smooth spring MotionValues in [-1, 1] and a
 * multi-zone directional pose key ('far-left' | 'mid-left' | 'center' | 'mid-right' | 'far-right' | 'up' | 'down').
 */
export default function useCursorFollow(ref, { stiffness = 190, damping = 22 } = {}) {
    const rawX = useMotionValue(0);
    const rawY = useMotionValue(0);
    const smoothX = useSpring(rawX, { stiffness, damping });
    const smoothY = useSpring(rawY, { stiffness, damping });
    const [zone, setZone] = useState('center');

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const canTrack = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
        if (!canTrack) return;

        const onMove = (e) => {
            const el = ref.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const spanX = Math.max(rect.width * 1.05, window.innerWidth * 0.36);
            const spanY = Math.max(rect.height * 0.95, window.innerHeight * 0.34);

            const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / spanX));
            const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / spanY));

            rawX.set(nx);
            rawY.set(ny);

            let nextZone = 'center';
            if (Math.abs(nx) < 0.28 && ny < -0.36) {
                nextZone = 'up';
            } else if (Math.abs(nx) < 0.28 && ny > 0.38) {
                nextZone = 'down';
            } else if (nx < -0.46) {
                nextZone = 'far-left';
            } else if (nx < -0.14) {
                nextZone = 'mid-left';
            } else if (nx > 0.46) {
                nextZone = 'far-right';
            } else if (nx > 0.14) {
                nextZone = 'mid-right';
            }

            setZone((prev) => (prev === nextZone ? prev : nextZone));
        };

        const onLeave = () => {
            rawX.set(0);
            rawY.set(0);
            setZone('center');
        };

        window.addEventListener('mousemove', onMove, { passive: true });
        document.addEventListener('mouseleave', onLeave);
        return () => {
            window.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseleave', onLeave);
        };
    }, [ref, rawX, rawY]);

    return { smoothX, smoothY, zone };
}
