// Hero: the letters of the title shy away from the pointer and spring back.
import { gsap } from 'gsap';

export function initHero(h, { reduce = false } = {}) {
    const text = h.textContent.trim();
    h.setAttribute('aria-label', text);
    h.innerHTML = text.split(' ').map((w) => `<span class="word" aria-hidden="true">${[...w].map((c) => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ');
    const chars = [...h.querySelectorAll('.ch')];
    if (reduce) return;
    gsap.from(chars, { yPercent: 120, rotate: 8, duration: 1.2, ease: 'expo.out', stagger: 0.035, delay: 0.15 });

    const movers = chars.map((c) => ({
        c,
        x: gsap.quickTo(c, 'x', { duration: 0.9, ease: 'elastic.out(1, 0.4)' }),
        y: gsap.quickTo(c, 'y', { duration: 0.9, ease: 'elastic.out(1, 0.4)' }),
        r: gsap.quickTo(c, 'rotation', { duration: 0.9, ease: 'elastic.out(1, 0.4)' }),
    }));
    const push = (px, py, power) => {
        const R = Math.max(120, h.getBoundingClientRect().height * 0.6);
        movers.forEach((m) => {
            const b = m.c.getBoundingClientRect();
            const dx = b.left + b.width / 2 - px, dy = b.top + b.height / 2 - py;
            const d = Math.hypot(dx, dy) || 1;
            const k = Math.max(0, 1 - d / R) ** 2 * power;
            m.x((dx / d) * k);
            m.y((dy / d) * k);
            m.r((dx / d) * k * 0.15);
        });
    };
    const rest = () => movers.forEach((m) => { m.x(0); m.y(0); m.r(0); });
    h.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') push(e.clientX, e.clientY, 70); });
    h.addEventListener('pointerleave', rest);
    h.addEventListener('pointerdown', (e) => {
        push(e.clientX, e.clientY, 110);
        setTimeout(rest, 260);
    });
}
