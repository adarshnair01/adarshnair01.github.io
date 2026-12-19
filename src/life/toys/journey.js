// Journey: the chapter is pinned while you scroll through the cities Adarsh has lived in.
// The particle stage draws India as a cloud of dots and lights up the current city (via
// onStop); the card swaps the city name, years and line. Tap a stop to jump to it.
// Without WebGL, `fallback` draws the same dot map as a static SVG.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STOPS, CITY } from '../../data/life.js';

export function initJourney(root, { lenis = null, reduce = false, onStop = () => {}, fallback = null } = {}) {
    const $ = (s) => root.querySelector(s);
    const N = STOPS.length;

    const list = $('.stops');
    list.innerHTML = STOPS.map((s, i) => `<li><button type="button" data-i="${i}">${s[0]}</button></li>`).join('');
    list.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => jump(+b.dataset.i)));

    // Static dot map for browsers without WebGL.
    let fbDots = [];
    if (fallback) {
        const W = 640, H = 720, cv = document.createElement('canvas');
        cv.width = W;
        cv.height = H;
        const g = cv.getContext('2d', { willReadFrequently: true });
        g.fill(new Path2D(fallback));
        const d = g.getImageData(0, 0, W, H).data;
        const dots = [];
        for (let row = 0, y = 7; y < H; row++, y += 14) for (let x = 7 + (row % 2) * 7; x < W; x += 14) if (d[(y * W + x) * 4 + 3] > 120) dots.push(`<circle cx="${x}" cy="${y}" r="3.2"/>`);
        const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Dot map of India with the cities Adarsh has lived in"><g class="land">${dots.join('')}</g>${CITY.map(([x, y], i) => (i === 5 ? '' : `<circle class="cty" data-i="${i}" cx="${x}" cy="${y}" r="9"/>`)).join('')}</svg>`;
        $('.jmap').innerHTML = svg;
        fbDots = [...root.querySelectorAll('.cty')];
    }

    let cur = -1;
    const show = (i) => {
        if (i === cur) return;
        const dir = i > cur ? 1 : -1;
        cur = i;
        const [c, y, k, t] = STOPS[i];
        $('.jk').textContent = k;
        $('.jy').textContent = y;
        $('.jt').textContent = t;
        $('.jc').textContent = c;
        if (!reduce) gsap.fromTo(root.querySelectorAll('.jc, .jy'), { yPercent: 100 * dir }, { yPercent: 0, duration: 0.7, ease: 'expo.out', overwrite: true, stagger: 0.04 });
        list.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-current', n === i ? 'step' : 'false'));
        const id = i === 5 ? 3 : i;
        fbDots.forEach((d) => d.classList.toggle('on', +d.dataset.i === id));
        onStop(i);
    };

    let st = null;
    const jump = (i) => {
        if (!st) return show(i);
        const y = st.start + (st.end - st.start) * ((i + 0.5) / N);
        if (lenis) lenis.scrollTo(y, { duration: 1.4 });
        else scrollTo(0, y);
    };

    if (reduce) {
        show(0);
        return { show };
    }
    show(0);
    st = ScrollTrigger.create({
        trigger: root, start: 'top top', end: '+=' + N * 60 + '%', pin: true,
        onUpdate: (s) => show(Math.min(N - 1, Math.floor(s.progress * N))),
    });
    return { show, active: () => cur };
}
