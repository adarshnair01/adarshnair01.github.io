// Page-wide motion for /life: Lenis smooth scroll synced with GSAP ScrollTrigger,
// word-by-word heading reveals, a scroll-reactive marquee and a labelled cursor.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initMotion({ reduce = false } = {}) {
    let lenis = null;
    if (!reduce) {
        lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
    }

    // Headings: each word rises out of its own mask.
    document.querySelectorAll('[data-split]').forEach((h) => {
        h.setAttribute('aria-label', h.textContent.trim());
        h.innerHTML = h.textContent.trim().split(/\s+/).map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
        if (reduce) return;
        gsap.from(h.querySelectorAll('.w > span'), {
            yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.06,
            scrollTrigger: { trigger: h, start: 'top 88%' },
        });
    });
    if (!reduce) {
        document.querySelectorAll('[data-fade]').forEach((e) => gsap.from(e, {
            y: 24, opacity: 0, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: e, start: 'top 92%' },
        }));
    }

    // Marquees drift left and speed up with scroll velocity.
    document.querySelectorAll('.marquee').forEach((m) => {
        const track = m.querySelector('.track');
        track.innerHTML += track.innerHTML;
        if (reduce) return;
        let x = 0;
        gsap.ticker.add((t, dt) => {
            const v = lenis ? Math.abs(lenis.velocity) : 0;
            x -= (0.04 + Math.min(v, 60) * 0.012) * dt;
            const w = track.scrollWidth / 2;
            if (-x > w) x += w;
            track.style.transform = `translate3d(${x}px,0,0)`;
        });
    });

    // Cursor: a dot that grows into a labelled disc over anything marked data-cursor.
    const cur = document.querySelector('.cursor');
    if (cur && matchMedia('(pointer: fine)').matches) {
        document.documentElement.classList.add('has-cursor');
        const label = cur.querySelector('span');
        const mx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' });
        const my = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
        addEventListener('pointermove', (e) => {
            mx(e.clientX);
            my(e.clientY);
            const t = e.target.closest?.('[data-cursor], a, button');
            const word = t ? t.dataset.cursor || '' : '';
            cur.classList.toggle('on', !!t);
            cur.classList.toggle('big', !!word);
            if (label.textContent !== word) label.textContent = word;
        });
        document.addEventListener('pointerleave', () => cur.classList.remove('on', 'big'));
    }

    return { lenis, ScrollTrigger };
}
