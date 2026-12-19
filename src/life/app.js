// Boots the /life page: smooth scroll and reveals, the particle stage, Ori the paper bird, the
// hero fluid and the chapter toys. Shared by the real page (main.js) and design prototypes.
import { gsap } from 'gsap';
import { initMotion } from './motion.js';
import { initMagnet } from './magnet.js';
import { initHero } from './toys/hero.js';
import { initJourney } from './toys/journey.js';
import { initChess } from './toys/chess.js';
import { createPlayground } from './physics.js';
import { hasWebGL } from './stage/engine.js';

const $ = (s) => document.querySelector(s);
const mix = (a, b, t) => {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const x = p(a), y = p(b);
    return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
};

export async function boot({ createWorker, india, extra } = {}) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const phone = matchMedia('(max-width: 820px)').matches;
    const gl = hasWebGL() && !location.search.includes('nogl');
    document.documentElement.classList.toggle('nogl', !gl);

    const { lenis } = initMotion({ reduce });
    initMagnet({ reduce });
    const title = $('.title');
    if (title) initHero(title, { reduce });
    // Journey: the stage lights up the current city and a label follows it on screen.
    let stage = null, stop = 0, onJourney = false;
    const label = document.createElement('div');
    label.className = 'city-label';
    label.setAttribute('aria-hidden', 'true');
    document.body.append(label);
    const STAGE = { at: null, id: null };
    const applyStop = () => {
        if (!stage || !STAGE.at) return;
        stage.focus(onJourney ? STAGE.id[stop] : -1, STAGE.at[stop]);
    };
    if ($('#journey')) {
        initJourney($('#journey'), {
            lenis, reduce, fallback: gl ? null : india,
            onStop: (i) => {
                stop = i;
                label.textContent = ['Kannur', 'Ahmedabad', 'Bhavnagar', 'Hyderabad', 'Allahabad', 'Hyderabad', 'Gurgaon', 'Bengaluru'][i];
                label.dataset.city = label.textContent;
                if (!reduce) gsap.fromTo(label, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.5)' });
                applyStop();
            },
        });
    }
    if ($('#chess')) initChess($('#chess'), { createWorker, reduce });
    if (extra) extra({ reduce, phone, lenis });

    // Tech: whatever you type is split into tokens that drop into place.
    const tin = $('#tin');
    if (tin) {
        const TONES = ['#e7e3ff', '#ffe0d2', '#d6f5ea', '#ffe2ec', '#fff1c9'];
        const box = tin.parentElement;
        let prev = '';
        tin.addEventListener('input', () => {
            const v = tin.value;
            box.querySelectorAll('.tok').forEach((t) => t.remove());
            const toks = v.match(/\s?[A-Za-z]{1,4}|\s?\d{1,3}|\s?[^\sA-Za-z\d]|\s+/g) || [];
            toks.forEach((t, i) => {
                const s = document.createElement('span');
                s.className = 'tok';
                s.textContent = t.replace(/ /g, '\u00b7');
                s.style.setProperty('--c', TONES[i % TONES.length]);
                box.insertBefore(s, tin);
            });
            const last = box.querySelectorAll('.tok');
            if (!reduce && v.length > prev.length && last.length) gsap.from(last[last.length - 1], { y: -18, rotation: -12, opacity: 0, duration: 0.5, ease: 'back.out(3)' });
            prev = v;
        });
    }

    // Family playground.
    const play = $('#play');
    if (play) {
        const fam = [['Mom', '#ffc1d3'], ['Dad', '#c9e4ff'], ['My wife', '#ffd6a8'], ['My brother', '#cfe9c8'], ['My father-in-law', '#e2d6ff'], ['My mother-in-law', '#ffe3a1']];
        const fun = [['Anime', '#ffd0d7'], ['Football', '#cfdcff'], ['Chess', '#e3dcff'], ['Badminton', '#c8f0e0'], ['Travel', '#ffe4c2'], ['Tech', '#dcd8ff']];
        const items = [
            { label: 'Me', color: '#2b2748', ink: '#fff', me: true, size: 1.15 },
            ...fam.map(([label, color]) => ({ label, color, home: true, size: 1.05 })),
            ...fun.map(([label, color]) => ({ label, color, size: 0.85 })),
        ];
        const pg = createPlayground(play, items, { reduce });
        $('#shake')?.addEventListener('click', () => pg.shake());
    }

    // Live time in Bengaluru.
    const now = $('#now');
    if (now) {
        const tick = () => {
            now.textContent = `${new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date())} in Bengaluru`;
        };
        tick();
        setInterval(tick, 20000);
    }

    // Stage and fluid load after first paint.
    const secs = [...document.querySelectorAll('[data-shape]')];
    let tock = null;
    let lastProp = null;
    const measure = () => {
        const vh = innerHeight;
        let fi = 0, ti = Math.min(1, secs.length - 1), m = 0;
        for (let k = 1; k < secs.length; k++) {
            const top = secs[k].getBoundingClientRect().top / vh;
            const t = Math.min(1, Math.max(0, (0.7 - top) / 0.5));
            if (t > 0) { fi = k - 1; ti = k; m = t; }
        }
        const A = secs[fi], B = secs[ti];
        document.body.style.backgroundColor = mix(A.dataset.bg, B.dataset.bg, m);
        const ghost = (s) => (s.hasAttribute('data-ghost') ? 0.1 : 1);
        const canvas = $('#stage');
        if (canvas) canvas.style.opacity = String(ghost(A) + (ghost(B) - ghost(A)) * m);
        stage?.setScroll(+A.dataset.shape, +B.dataset.shape, m);
        const near = m > 0.5 ? B : A;
        const j = near.id === 'journey';
        if (j !== onJourney) {
            onJourney = j;
            label.classList.toggle('on', j);
            applyStop();
        }
        const prop = near.dataset.prop || null;
        if (tock && prop !== lastProp) {
            lastProp = prop;
            tock.setChapter(prop);
        }
    };
    let raf = 0;
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; measure(); }); }, { passive: true });
    addEventListener('resize', measure);
    measure();

    // Ori is SVG, so it comes along even without WebGL.
    const { createMascot } = await import('./mascot.js');
    if ($('#tock')) {
        tock = createMascot($('#tock'), { reduce, phone, status: $('#tockstate') });
        lastProp = undefined;
        measure();
        $('#flip')?.addEventListener('click', () => tock.loop());
    }

    if (!gl) return;
    const idle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 600 }) : setTimeout(fn, 200));
    idle(async () => {
        try {
            const { createFluid } = await import('./fluid.js');
            createFluid($('#fluid'), { reduce });
        } catch {
            /* the hero keeps its gradient */
        }
        try {
            await Promise.race([document.fonts.load('600 160px Fredoka'), new Promise((r) => setTimeout(r, 1500))]);
            await Promise.race([document.fonts.load('80px "Noto Sans Symbols 2"'), new Promise((r) => setTimeout(r, 800))]);
        } catch {
            /* fall back to system faces */
        }
        const [{ createStage }, { buildShapes, CITY_AT, CITY_ID }] = await Promise.all([import('./stage/engine.js'), import('./stage/shapes.js')]);
        const N = phone ? 2600 : 5200;
        stage = createStage($('#stage'), buildShapes(N, { india, narrow: innerWidth / innerHeight < 0.9 }), { reduce, phone });
        STAGE.at = CITY_AT;
        STAGE.id = CITY_ID;
        measure();
        applyStop();
        // Keep the city label next to its dots as the cloud sways.
        const follow = () => {
            if (onJourney && STAGE.at) {
                const [x, y] = stage.project(STAGE.at[stop]);
                label.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
            }
            requestAnimationFrame(follow);
        };
        requestAnimationFrame(follow);
    });
}
