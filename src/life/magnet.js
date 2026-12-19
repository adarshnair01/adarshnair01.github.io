// Magnetic buttons ([data-magnet]) lean toward the cursor; cards ([data-tilt]) tilt in 3D
// with a soft highlight that follows it. Fine pointers only.
import { gsap } from 'gsap';

export function initMagnet({ reduce = false } = {}) {
    if (reduce || !matchMedia('(pointer: fine)').matches) return;
    document.querySelectorAll('[data-magnet]').forEach((el) => {
        const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
        const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
        el.addEventListener('pointermove', (e) => {
            const r = el.getBoundingClientRect();
            x((e.clientX - r.left - r.width / 2) * 0.35);
            y((e.clientY - r.top - r.height / 2) * 0.45);
        });
        el.addEventListener('pointerleave', () => { x(0); y(0); });
    });
    document.querySelectorAll('[data-tilt]').forEach((el) => {
        const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' });
        const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
        gsap.set(el, { transformPerspective: 900 });
        el.addEventListener('pointermove', (e) => {
            const r = el.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
            ry((px - 0.5) * 10);
            rx(-(py - 0.5) * 8);
            el.style.setProperty('--hx', `${px * 100}%`);
            el.style.setProperty('--hy', `${py * 100}%`);
        });
        el.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
}
