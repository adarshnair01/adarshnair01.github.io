// "Off the clock" (/life/): one three.js scene behind the page that runs from a holographic
// day to a neon night as you scroll. Each section owns a group placed 60 units below the last;
// the camera flies between them. Chess, Itachi and Messi live in ./scenes.
import * as T from 'three';
import { gsap } from 'gsap';
import './life.css';
import INDIA from './india.json';
import { STOPS, CITY, SEG, STOP_AT, FAMILY } from '../data/life.js';
import { buildChess } from './scenes/chess.js';
import { buildItachi } from './scenes/itachi.js';
import { buildMessi } from './scenes/messi.js';
import { stills } from './scenes/stills.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Q = new URLSearchParams(location.search);
const narrow = () => innerWidth < 820;
window.__timelines = {};
const reg = (id, tl) => (window.__timelines[id] = tl);

const KNIGHT = 'M88 178 L152 178 L148 164 L140 160 C140 136 146 118 150 96 C152 80 140 60 118 56 L112 44 L104 58 C92 62 82 74 76 92 L70 108 C68 116 74 122 82 120 L96 112 C100 112 104 116 100 122 C94 132 86 144 92 160 L88 164 Z';

/* ---------- page furniture ---------- */

const stopsEl = $('#stops');
stopsEl.innerHTML = STOPS.map((s, i) => `<button type="button" data-i="${i}">${s[0]}${i ? '' : ' ♥'}</button>`).join('');
let curStop = -1;
const showStop = (i) => {
    if (i === curStop) return;
    curStop = i;
    const s = STOPS[i];
    $('#year').textContent = s[1];
    $('#pcS').textContent = s[2];
    $('#pcH').textContent = s[0];
    $('#pcP').textContent = s[3];
    $$('#stops button').forEach((b, k) => {
        b.classList.toggle('on', k === i);
        b.classList.toggle('done', k < i);
    });
    if (!RM) gsap.fromTo('#pc,#year', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'back.out(2)' });
};
showStop(0);

const secs = $$('.sec');
$('#dots').innerHTML = secs.map((s, i) => `<button type="button" aria-label="${s.dataset.name}" data-i="${i}"></button>`).join('');
$$('#dots button').forEach((b) => (b.onclick = () => secs[+b.dataset.i].scrollIntoView({ behavior: RM ? 'auto' : 'smooth' })));
let geo = [];
const measure = () => {
    geo = secs.map((s) => {
        const r = s.getBoundingClientRect();
        return { top: r.top + scrollY, h: r.height };
    });
};
measure();
addEventListener('resize', measure);
addEventListener('load', measure);
const sstep = (x) => x * x * (3 - 2 * x);
function scrollState() {
    const s = scrollY + innerHeight * 0.5;
    let i = 0;
    for (let k = 0; k < geo.length; k++) if (s >= geo[k].top) i = k;
    const g = geo[i];
    const local = Math.min(Math.max((s - g.top) / g.h, 0), 1);
    const tz = Math.min(0.4, (innerHeight * 0.55) / g.h);
    const f = i < geo.length - 1 && local > 1 - tz ? i + sstep((local - (1 - tz)) / tz) : i;
    return { i, local, f };
}

const J = 1;
$$('#stops button').forEach((b) => (b.onclick = () => {
    const g = geo[J];
    const i = +b.dataset.i;
    const local = i ? 0.1 + STOP_AT[i] * 0.62 + 0.004 : 0.03;
    scrollTo({ top: g.top + local * g.h - innerHeight * 0.5 + 1, behavior: RM ? 'auto' : 'smooth' });
}));

const ptr = { x: innerWidth / 2, y: innerHeight / 2, in: false };
addEventListener('pointermove', (e) => {
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.in = true;
}, { passive: true });

/* HyperFrames-style section intros: one paused timeline per panel, scrubbed by scroll so the
   motion is seekable and always matches where the reader is. */
const sectionTL = [];
$$('.sec').forEach((sec, i) => {
    const panel = sec.querySelector('.panel');
    if (!panel || sec.classList.contains('hero')) return;
    if (!sec.classList.contains('end') && !panel.querySelector('.idx')) {
        const idx = document.createElement('div');
        idx.className = 'idx';
        idx.textContent = `${String(i).padStart(2, '0')} — ${sec.dataset.name}`;
        panel.prepend(idx);
    }
    const head = panel.querySelector('h2,.year');
    const rest = [...panel.children].filter((c) => c !== head && !c.classList.contains('idx'));
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    tl.from(panel, { y: 40, opacity: 0, duration: 0.5 }, 0);
    if (panel.querySelector('.idx')) tl.from(panel.querySelector('.idx'), { x: -20, opacity: 0, duration: 0.4 }, 0.1);
    if (head) tl.fromTo(head, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'power4.inOut' }, 0.15);
    tl.from(rest, { y: 16, opacity: 0, stagger: 0.06, duration: 0.4 }, 0.35);
    window.__timelines['sec-' + i] = tl;
    sectionTL.push({ sec, tl });
});
function scrubSections() {
    sectionTL.forEach(({ sec, tl }) => {
        const r = sec.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.75)));
        tl.progress(RM ? 1 : p);
    });
}

// Anime speed lines that flash when a new scene arrives.
const speed = $('#speed');
if (speed) {
    const lines = [];
    for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2 + Math.random() * 0.05;
        const r0 = 38 + Math.random() * 18;
        const w = 0.25 + Math.random() * 0.9;
        lines.push(`<path d="M${50 + Math.cos(a) * r0} ${50 + Math.sin(a) * r0} L${50 + Math.cos(a - 0.012 * w) * 90} ${50 + Math.sin(a - 0.012 * w) * 90} L${50 + Math.cos(a + 0.012 * w) * 90} ${50 + Math.sin(a + 0.012 * w) * 90}Z"/>`);
    }
    speed.innerHTML = lines.join('');
}
const flash = () => {
    if (RM || !speed) return;
    gsap.fromTo(speed, { opacity: 0.5, scale: 1.12 }, { opacity: 0, scale: 1, duration: 0.7, ease: 'power2.out' });
};

const toast = (t) => {
    const el = $('#toast');
    el.textContent = t;
    el.classList.add('on');
    clearTimeout(toast.k);
    toast.k = setTimeout(() => el.classList.remove('on'), 1600);
};
const tip = $('#tip');
const showTip = (t, x, y) => {
    if (!t) {
        tip.style.opacity = 0;
        return;
    }
    tip.textContent = t;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
    tip.style.opacity = 1;
};

/* ---------- WebGL ---------- */

let hasGL = false;
try {
    const c = document.createElement('canvas');
    hasGL = !!(c.getContext('webgl2') || c.getContext('webgl'));
} catch {
    hasGL = false;
}
if (!hasGL || Q.has('nogl')) {
    document.documentElement.classList.add('nogl');
    stills();
} else {
    start();
}

function start() {
    const tier = Q.get('stage') || (narrow() ? 'phone' : (navigator.hardwareConcurrency || 4) <= 4 ? 'tablet' : 'desktop');
    const K = { desktop: 1, tablet: 0.7, phone: 0.5, low: 0.35 }[tier] || 1;
    const renderer = new T.WebGLRenderer({ canvas: $('#gl'), antialias: tier !== 'phone', powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, tier === 'desktop' ? 1.75 : 1.5));
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(45, 1, 0.1, 400);
    scene.add(camera);
    function resize() {
        renderer.setSize(innerWidth, innerHeight, false);
        camera.aspect = innerWidth / innerHeight;
        const n = narrow();
        camera.setViewOffset(innerWidth, innerHeight, n ? 0 : -innerWidth * 0.2, n ? innerHeight * 0.2 : 0, innerWidth, innerHeight);
        camera.updateProjectionMatrix();
        measure();
    }
    resize();
    addEventListener('resize', resize);

    function canvasTex(w, h, draw) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        draw(c.getContext('2d'), w, h);
        return texOf(c);
    }
    function texOf(c) {
        const t = new T.CanvasTexture(c);
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 4;
        return t;
    }
    // Cel-shaded matcap: three hard tone bands and a small specular glint, lit from the top left.
    function toon(lit = 1) {
        return canvasTex(128, 128, (g, w) => {
            const img = g.createImageData(w, w);
            const L = [-0.45, 0.6, 0.66];
            for (let y = 0; y < w; y++) {
                for (let x = 0; x < w; x++) {
                    const nx = (x / (w - 1)) * 2 - 1;
                    const ny = 1 - (y / (w - 1)) * 2;
                    const r2 = nx * nx + ny * ny;
                    const nz = Math.sqrt(Math.max(0, 1 - r2));
                    const d = nx * L[0] + ny * L[1] + nz * L[2];
                    let v = d > 0.5 ? 1 : d > 0.05 ? 0.8 : 0.58;
                    if (d > 0.93) v = 1.18;
                    v = Math.min(255, v * 230 * lit);
                    const i = (y * w + x) * 4;
                    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
                    img.data[i + 3] = 255;
                }
            }
            g.putImageData(img, 0, 0);
        });
    }
    const HOLO = toon(1.05);
    const CHROME = toon(0.95);
    const DARKM = toon(0.42);
    const mat = (t, c = 0xffffff, o = {}) => new T.MeshMatcapMaterial({ matcap: t, color: c, ...o });
    // Anime ink outline: an inverted hull pushed out along the normals, drawn back faces only.
    const INK = new T.MeshBasicMaterial({ color: 0x17121f, side: T.BackSide });
    INK.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * 0.022;');
    };
    const noRay = () => {};
    const inkify = (root) => {
        const list = [];
        root.traverse((o) => {
            if (o.isMesh && !o.isInstancedMesh && !o.userData.ink && !o.material.transparent && o.geometry.attributes.normal && o.material.isMeshMatcapMaterial) list.push(o);
        });
        list.forEach((o) => {
            const m = new T.Mesh(o.geometry, INK);
            m.userData.ink = true;
            m.raycast = noRay;
            o.add(m);
        });
        return root;
    };
    const GLOW = canvasTex(128, 128, (g, w) => {
        const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
        r.addColorStop(0, 'rgba(255,255,255,1)');
        r.addColorStop(0.25, 'rgba(255,255,255,.5)');
        r.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = r;
        g.fillRect(0, 0, w, w);
    });
    const glow = (c, s, o = 1) => {
        const sp = new T.Sprite(new T.SpriteMaterial({ map: GLOW, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: o }));
        sp.scale.setScalar(s);
        return sp;
    };
    const textSprite = (txt, col = '#fff', bg = 'rgba(20,24,38,.85)', s = 1) => {
        const t = canvasTex(256, 96, (g) => {
            g.fillStyle = bg;
            g.beginPath();
            if (g.roundRect) g.roundRect(8, 14, 240, 68, 34);
            else g.rect(8, 14, 240, 68);
            g.fill();
            g.fillStyle = col;
            g.font = '800 38px Unbounded, sans-serif';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillText(txt, 128, 50);
        });
        const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
        sp.scale.set(1.2 * s, 0.45 * s, 1);
        return sp;
    };

    // SVG path (absolute M L C Q Z) to three.js shapes.
    function shapes(d, tf) {
        const out = [];
        let sh = null;
        const tk = d.match(/[MLCQZ]|-?[\d.]+(?:e-?\d+)?/gi);
        let i = 0;
        let cmd = '';
        const n = () => +tk[i++];
        while (i < tk.length) {
            if (/[MLCQZ]/i.test(tk[i])) cmd = tk[i++].toUpperCase();
            if (cmd === 'M') {
                sh = new T.Shape();
                out.push(sh);
                sh.moveTo(...tf(n(), n()));
                cmd = 'L';
            } else if (cmd === 'L') sh.lineTo(...tf(n(), n()));
            else if (cmd === 'C') {
                const a = [n(), n(), n(), n(), n(), n()];
                sh.bezierCurveTo(...tf(a[0], a[1]), ...tf(a[2], a[3]), ...tf(a[4], a[5]));
            } else if (cmd === 'Q') {
                const a = [n(), n(), n(), n()];
                sh.quadraticCurveTo(...tf(a[0], a[1]), ...tf(a[2], a[3]));
            } else if (cmd === 'Z') {
                if (sh) sh.closePath();
                cmd = '';
            } else i++;
        }
        return out;
    }

    /* sky: a painted anime sky, cel-banded gradient and hard-edged clouds in two parallax layers */
    // [top, bottom, cloud amount, cloud colour, stars]
    const SKY = [
        ['#4aa8ff', '#d4ecff', 0.95, '#ffffff', 0],
        ['#6cb6ff', '#ffe2b0', 0.75, '#fff7ea', 0],
        ['#4652c8', '#ff9fae', 0.55, '#ffd8e2', 0.1],
        ['#232a72', '#8467c4', 0.4, '#b7a5ff', 0.45],
        ['#0b0817', '#3c0c22', 0.35, '#3a1730', 0.9],
        ['#0a1846', '#3b0f42', 0.1, '#2a3270', 0.4],
        ['#06122f', '#1b386a', 0.2, '#2b4a86', 0.75],
        ['#1a2968', '#e88b78', 0.45, '#ffc4aa', 0.4],
        ['#ff9550', '#ffe2a2', 0.85, '#fff1d6', 0],
        ['#0a0f2c', '#272c66', 0.25, '#3a4080', 0.6],
    ];
    const TONE = ['light', 'light', 'dark', 'dark', 'dark', 'dark', 'dark', 'dark', 'light', 'dark'];
    const skyU = { uTop: { value: new T.Color() }, uBot: { value: new T.Color() }, uCloud: { value: new T.Color() }, uAmt: { value: 1 }, uTime: { value: 0 }, uScroll: { value: 0 }, uAsp: { value: 1 } };
    const sky = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
        uniforms: skyU, depthWrite: false, depthTest: false,
        vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: `uniform vec3 uTop,uBot,uCloud;uniform float uAmt,uTime,uScroll,uAsp;varying vec2 v;
            float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
            float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
            float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*n(p);p*=2.03;a*=.45;}return s;}
            vec3 layer(vec3 c,vec2 p,float th,float a){
                float cl=fbm(p);
                float m=smoothstep(th,th+.012,cl)*a;
                float under=step(cl,fbm(p+vec2(0.,.05))-.015);
                vec3 cc=mix(uCloud,mix(uCloud,uBot,.42),under);
                float rim=smoothstep(th+.012,th+.03,cl);
                cc=mix(cc*.93,cc,rim);
                return mix(c,cc,m);
            }
            void main(){
                float g=smoothstep(0.,1.,v.y);
                float band=floor(g*7.)/7.;
                vec3 c=mix(uBot,uTop,mix(g,band,.45));
                vec2 q=vec2(v.x*uAsp,v.y);
                float th=.6-uAmt*.16;
                c=layer(c,q*.8+vec2(uTime*.004,uScroll*.35+7.),th+.04,.55*step(.01,uAmt));
                c=layer(c,q*1.3+vec2(uTime*.01,uScroll*.9),th,step(.01,uAmt)*smoothstep(-.1,.5,v.y));
                gl_FragColor=vec4(c,1.);
                #include <colorspace_fragment>
            }`,
    }));
    sky.frustumCulled = false;
    sky.renderOrder = -10;
    scene.add(sky);
    const starG = new T.BufferGeometry();
    {
        const n = (1400 * K) | 0;
        const p = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            const v = new T.Vector3().randomDirection().multiplyScalar(80 + Math.random() * 60);
            p.set([v.x, v.y, v.z], i * 3);
        }
        starG.setAttribute('position', new T.BufferAttribute(p, 3));
    }
    const stars = new T.Points(starG, new T.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0, depthWrite: false }));
    camera.add(stars);
    const cursorLight = glow(0xffc93c, 1.2, 0);
    scene.add(cursorLight);

    const ANCH = secs.map((_, i) => new T.Vector3(0, -i * 60, 0));
    const G = secs.map((_, i) => {
        const g = new T.Group();
        g.position.copy(ANCH[i]);
        scene.add(g);
        return g;
    });
    const CAM = [{ p: [0, 0.2, 8.2], l: [0, 0, 0] }, null, { p: [0, 1.2, 6.4], l: [0, 0.6, 0] }, { p: [0, 7.6, 6.4], l: [0, 0, 0.3] }, { p: [0, 0.4, 9], l: [0, 0.6, 0] }, { p: [0, 2.6, 14.5], l: [0, 1.6, -6] }, { p: [0, 6.4, 12.6], l: [0, 0.6, -0.5] }, { p: [0, 0.4, 7.4], l: [0, 0, 0] }, { p: [0, 0.8, 8.6], l: [0, 0, 0] }, { p: [0, 0, 6], l: [0, 0, 0] }];
    const ray = new T.Raycaster();
    const ndc = new T.Vector2();
    const aim = () => {
        ndc.set((ptr.x / innerWidth) * 2 - 1, -(ptr.y / innerHeight) * 2 + 1);
        ray.setFromCamera(ndc, camera);
    };
    const planeHit = (pl) => {
        const v = new T.Vector3();
        aim();
        return ray.ray.intersectPlane(pl, v) ? v : null;
    };
    const hits = (objs) => {
        aim();
        return ray.intersectObjects(objs, true);
    };
    const named = (h) => {
        let o = h.length ? h[0].object : null;
        while (o && !o.userData.name) o = o.parent;
        return o;
    };
    const st = { active: 0 };
    const ctx = { T, gsap, $, RM, K, inkify, camera, renderer, mat, HOLO, CHROME, DARKM, GLOW, glow, canvasTex, texOf, shapes, toast, ptr, st, planeHit, hits, ANCH, KNIGHT };
    const S = {};

    /* 0 hero: holo clock ring and six orbiting interest objects */
    {
        const g = G[0];
        const ring = new T.Mesh(new T.TorusGeometry(1.25, 0.07, 24, 120), mat(HOLO));
        g.add(ring);
        g.add(new T.Mesh(new T.CircleGeometry(1.18, 64), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })));
        const hand = (l, w, c) => {
            const m = new T.Mesh(new T.BoxGeometry(w, l, 0.05), mat(CHROME, c));
            m.geometry.translate(0, l / 2, 0);
            g.add(m);
            return m;
        };
        const hh = hand(0.6, 0.09, 0x222838);
        const mh = hand(0.95, 0.05, 0xff8a3d);
        g.add(glow(0xffffff, 1, 0.6));
        const orbit = new T.Group();
        g.add(orbit);
        const crow = new T.Group();
        {
            const b = new T.Mesh(new T.ConeGeometry(0.12, 0.5, 8), mat(DARKM));
            b.rotation.z = -Math.PI / 2;
            crow.add(b);
            const wg = new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(-0.15, 0, -0.5), new T.Vector3(0.12, 0, -0.1), new T.Vector3(0, 0, 0), new T.Vector3(0.12, 0, 0.1), new T.Vector3(-0.15, 0, 0.5)]);
            crow.add(new T.Mesh(wg, new T.MeshBasicMaterial({ color: 0x141826, side: T.DoubleSide })));
            const m = new T.Mesh(new T.SphereGeometry(0.28, 24, 16), new T.MeshBasicMaterial({ color: 0xd7263d }));
            m.position.set(-0.25, 0.1, -0.3);
            crow.add(m);
        }
        const ball = new T.Mesh(new T.IcosahedronGeometry(0.3, 1), mat(CHROME, 0xcfe6ff, { flatShading: true }));
        const kn = new T.Mesh(new T.ExtrudeGeometry(shapes(KNIGHT, (x, y) => [(x - 110) / 180, -(y - 116) / 180]), { depth: 0.14, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), mat(HOLO, 0xd9ccff));
        kn.geometry.center();
        const sh = new T.Group();
        {
            const c = new T.Mesh(new T.ConeGeometry(0.2, 0.4, 12, 1, true), mat(HOLO, 0xffffff, { side: T.DoubleSide }));
            c.position.y = 0.15;
            sh.add(c);
            const k = new T.Mesh(new T.SphereGeometry(0.1, 16, 12), mat(CHROME, 0xff8a3d));
            k.position.y = -0.1;
            sh.add(k);
        }
        const sc = new T.Group();
        {
            sc.add(new T.Mesh(new T.BoxGeometry(0.55, 0.42, 0.2), mat(HOLO, 0xffb27a)));
            const h = new T.Mesh(new T.TorusGeometry(0.09, 0.025, 8, 16, Math.PI), mat(CHROME));
            h.position.y = 0.21;
            sc.add(h);
        }
        const lap = new T.Group();
        {
            lap.add(new T.Mesh(new T.BoxGeometry(0.6, 0.03, 0.42), mat(CHROME)));
            const s = new T.Mesh(new T.BoxGeometry(0.6, 0.4, 0.03), mat(DARKM));
            s.position.set(0, 0.2, -0.2);
            s.rotation.x = -0.2;
            lap.add(s);
            const l = new T.Mesh(new T.PlaneGeometry(0.5, 0.3), new T.MeshBasicMaterial({ color: 0x75aadb }));
            l.position.set(0, 0.2, -0.18);
            l.rotation.x = -0.2;
            lap.add(l);
        }
        const mk = [];
        [[crow, 'Itachi', 4], [ball, 'Messi', 5], [kn, 'Chess', 3], [sh, 'Badminton', 6], [sc, 'Travel', 7], [lap, 'Tech', 2]].forEach(([o, n, to], k) => {
            const w = new T.Group();
            w.add(o);
            w.userData = { name: n, to, a: (k / 6) * Math.PI * 2, r: 2.5 };
            orbit.add(w);
            mk.push(w);
        });
        S.hero = { ring, hh, mh, orbit, mk, spin: 0, vel: 0.15 };
        const tl = reg('intro', gsap.timeline({ paused: true }));
        tl.from(ring.scale, { x: 0, y: 0, z: 0, duration: 1, ease: 'back.out(1.6)' }, 0)
            .to(hh.rotation, { z: -Math.PI * 6, duration: 1.6, ease: 'power2.inOut' }, 0.2)
            .to(mh.rotation, { z: -Math.PI * 14, duration: 1.6, ease: 'power2.inOut' }, 0.2)
            .from(mk.map((m) => m.userData), { r: 0, duration: 1.2, stagger: 0.07, ease: 'expo.out' }, 1.3)
            .from('#title', { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.1)
            .from('#hi', { scale: 0, duration: 0.5, ease: 'back.out(3)' }, 0.5)
            .from('.hero p,.hero .cta,.hero .hint', { y: 20, opacity: 0, stagger: 0.1, duration: 0.6 }, 0.7);
        $('#spin').onclick = () => (S.hero.vel = 4);
    }

    /* 1 journey: glass map, light-trail route, maglev train, city pillars */
    {
        const g = G[1];
        const sc = 7 / 660;
        const tf = (x, y) => [(x - 306) * sc, -(y - 348) * sc];
        const map = new T.Group();
        map.rotation.x = -Math.PI / 2;
        g.add(map);
        const sh = shapes(INDIA.d, tf);
        map.add(new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 2 }), mat(HOLO, 0xf3e6c8)));
        sh.forEach((s) => {
            const p = s.getPoints();
            map.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(p.map((v) => new T.Vector3(v.x, v.y, 0.21))), new T.LineBasicMaterial({ color: 0x5b7cff, transparent: true, opacity: 0.9 })));
        });
        const grid = new T.GridHelper(16, 32, 0x9aa8ff, 0xc9d2ff);
        grid.material.transparent = true;
        grid.material.opacity = 0.35;
        grid.position.y = -0.05;
        g.add(grid);
        const P = CITY.map(([x, y]) => {
            const v = tf(x, y);
            return new T.Vector3(v[0], v[1], 0.32);
        });
        const path = new T.CurvePath();
        SEG.forEach(([c, a, b]) => {
            const cv = tf(...c);
            path.add(new T.QuadraticBezierCurve3(P[a], new T.Vector3(cv[0], cv[1], 0.9), P[b]));
        });
        const TS = 600;
        const tube = new T.Mesh(new T.TubeGeometry(path, TS, 0.022, 8), new T.MeshBasicMaterial({ color: 0xff8a3d }));
        tube.geometry.setDrawRange(0, 0);
        map.add(tube);
        const tubeG = new T.Mesh(new T.TubeGeometry(path, TS, 0.06, 8), new T.MeshBasicMaterial({ color: 0xffb27a, transparent: true, opacity: 0.3, blending: T.AdditiveBlending, depthWrite: false }));
        tubeG.geometry.setDrawRange(0, 0);
        map.add(tubeG);
        const ghost = new T.Line(new T.BufferGeometry().setFromPoints(path.getSpacedPoints(300)), new T.LineDashedMaterial({ color: 0x2b3350, dashSize: 0.06, gapSize: 0.08, transparent: true, opacity: 0.45 }));
        ghost.computeLineDistances();
        map.add(ghost);
        const roots = new T.Line(new T.BufferGeometry().setFromPoints(new T.QuadraticBezierCurve3(P[0], new T.Vector3(...tf(60, 480), 0.6), P[1]).getPoints(60)), new T.LineDashedMaterial({ color: 0xd7263d, dashSize: 0.03, gapSize: 0.06 }));
        roots.computeLineDistances();
        map.add(roots);
        const heart = new T.Mesh(new T.ExtrudeGeometry(shapes('M0 -4 C-6 -14 -20 -8 -14 2 L0 14 L14 2 C20 -8 6 -14 0 -4 Z', (x, y) => [x / 60, -y / 60]), { depth: 0.06, bevelEnabled: false }), new T.MeshBasicMaterial({ color: 0xd7263d }));
        heart.position.copy(P[0]).add(new T.Vector3(0, 0, 0.12));
        map.add(heart);
        const pillars = P.map((p, i) => {
            const grp = new T.Group();
            grp.position.copy(p);
            const c = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 1, 8), new T.MeshBasicMaterial({ color: i ? 0x5b7cff : 0xd7263d, transparent: true, opacity: 0.85 }));
            c.rotation.x = Math.PI / 2;
            c.position.z = 0.5;
            grp.add(c);
            const o = glow(i ? 0x8ea2ff : 0xff5e7a, 0.3);
            o.position.z = 1;
            grp.add(o);
            grp.scale.set(1, 1, 0.001);
            map.add(grp);
            return grp;
        });
        const train = new T.Group();
        {
            const body = new T.Mesh(new T.CapsuleGeometry(0.07, 0.32, 6, 12), mat(CHROME, 0xffffff));
            body.rotation.z = Math.PI / 2;
            train.add(body);
            const stripe = new T.Mesh(new T.BoxGeometry(0.44, 0.03, 0.15), new T.MeshBasicMaterial({ color: 0xff8a3d }));
            train.add(stripe);
            const hl = glow(0xffe6a8, 0.3);
            hl.position.x = 0.27;
            train.add(hl);
            const car = body.clone();
            car.position.x = -0.42;
            train.add(car);
            const st2 = stripe.clone();
            st2.position.x = -0.42;
            train.add(st2);
        }
        map.add(train);
        const lab = $('#labels');
        const labels = P.map((p, i) => {
            const s = document.createElement('span');
            s.textContent = STOPS[i][0];
            lab.appendChild(s);
            return s;
        });
        S.j = { map, path, tube, tubeG, TS, pillars, train, heart, labels, P };
    }

    /* 2 tech: holographic laptop, token stream, typing */
    {
        const g = G[2];
        g.add(new T.Mesh(new T.BoxGeometry(2.6, 0.08, 1.7), mat(CHROME)));
        const lid = new T.Group();
        lid.position.set(0, 0.04, -0.85);
        g.add(lid);
        const lb = new T.Mesh(new T.BoxGeometry(2.6, 1.7, 0.06), mat(DARKM));
        lb.position.y = 0.85;
        lid.add(lb);
        lid.rotation.x = -0.25;
        const lines = ['> hello', 'hi! type something'];
        const scr = document.createElement('canvas');
        scr.width = 512;
        scr.height = 320;
        const sctx = scr.getContext('2d');
        const stex = texOf(scr);
        let buf = '';
        const draw = () => {
            sctx.fillStyle = '#10142a';
            sctx.fillRect(0, 0, 512, 320);
            sctx.font = '600 26px ui-monospace,Menlo,monospace';
            [...lines, '> ' + buf + '_'].slice(-8).forEach((l, i) => {
                sctx.fillStyle = l.startsWith('>') ? '#FFC93C' : '#9fd8ff';
                sctx.fillText(l, 24, 48 + i * 34);
            });
            stex.needsUpdate = true;
        };
        draw();
        const sm = new T.Mesh(new T.PlaneGeometry(2.4, 1.5), new T.MeshBasicMaterial({ map: stex }));
        sm.position.set(0, 0.85, 0.035);
        lid.add(sm);
        const N = (1400 * K) | 0;
        const pos = new Float32Array(N * 3);
        const vel = new Float32Array(N * 3);
        const col = new Float32Array(N * 3);
        const pal = [new T.Color('#FFC93C'), new T.Color('#9fd8ff'), new T.Color('#ff9ad5'), new T.Color('#ffffff')];
        const reset = (i) => {
            pos.set([(Math.random() - 0.5) * 2.2, 0.9 + (Math.random() - 0.5) * 1.2, -0.6], i * 3);
            const a = Math.random() * 6.28;
            vel.set([Math.cos(a) * 0.2, 0.4 + Math.random() * 0.6, Math.sin(a) * 0.2 + 0.3], i * 3);
        };
        for (let i = 0; i < N; i++) {
            reset(i);
            pos[i * 3 + 1] += Math.random() * 4;
            const c = pal[i % 4];
            col.set([c.r, c.g, c.b], i * 3);
        }
        const pg = new T.BufferGeometry();
        pg.setAttribute('position', new T.BufferAttribute(pos, 3));
        pg.setAttribute('color', new T.BufferAttribute(col, 3));
        const pts = new T.Points(pg, new T.PointsMaterial({ size: 0.06, vertexColors: true, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false, map: GLOW }));
        g.add(pts);
        const replies = ['tokens go brrr', 'embedding that…', 'attention: on', 'shipping it', 'loss ↓ vibes ↑', 'new model dropped'];
        addEventListener('keydown', (e) => {
            if (st.active !== 2 || e.metaKey || e.ctrlKey || e.altKey) return;
            if (e.target.closest && e.target.closest('input,textarea,button,a')) return;
            const k = e.key;
            if (k.length === 1) buf += k;
            else if (k === 'Backspace') buf = buf.slice(0, -1);
            else if (k === 'Enter') {
                lines.push('> ' + buf, replies[(Math.random() * replies.length) | 0]);
                buf = '';
            } else return;
            $('#typed').textContent = '› ' + (buf || '…');
            S.tech.burst = 1;
            draw();
            if (k === ' ') e.preventDefault();
        });
        S.tech = { g, pts, pos, vel, N, reset, lid, burst: 0 };
    }

    /* 3 chess, 4 itachi, 5 messi */
    S.chess = buildChess(ctx, G[3]);
    S.it = buildItachi(ctx, G[4]);
    S.m = buildMessi(ctx, G[5]);

    /* 6 badminton: neon court, two rackets, rally */
    {
        const g = G[6];
        const L = [[-3.05, -6.7, 3.05, -6.7], [3.05, -6.7, 3.05, 6.7], [3.05, 6.7, -3.05, 6.7], [-3.05, 6.7, -3.05, -6.7], [-3.05, -1.98, 3.05, -1.98], [-3.05, 1.98, 3.05, 1.98], [0, 1.98, 0, 6.7], [0, -1.98, 0, -6.7]];
        const lv = [];
        L.forEach(([a, b, c, d]) => lv.push(a, 0.01, b, c, 0.01, d));
        const lg = new T.BufferGeometry();
        lg.setAttribute('position', new T.Float32BufferAttribute(lv, 3));
        g.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x5bf0ff })));
        const floor = new T.Mesh(new T.PlaneGeometry(9, 16), new T.MeshBasicMaterial({ color: 0x0b1440, transparent: true, opacity: 0.8 }));
        floor.rotation.x = -Math.PI / 2;
        g.add(floor);
        const netM = new T.Mesh(new T.PlaneGeometry(6.4, 0.76, 16, 4), new T.MeshBasicMaterial({ color: 0xff9ad5, wireframe: true, transparent: true, opacity: 0.7 }));
        netM.position.set(0, 1.17, 0);
        g.add(netM);
        const racket = (c) => {
            const r = new T.Group();
            const head = new T.Mesh(new T.TorusGeometry(0.32, 0.03, 8, 32), new T.MeshBasicMaterial({ color: c }));
            head.scale.y = 1.3;
            head.position.y = 1.2;
            r.add(head);
            const str = new T.Mesh(new T.CircleGeometry(0.3, 24), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.2, side: T.DoubleSide }));
            str.scale.y = 1.3;
            str.position.y = 1.2;
            r.add(str);
            const hd = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.8, 8), mat(CHROME));
            hd.position.y = 0.55;
            r.add(hd);
            r.add(glow(c, 0.9, 0.5).translateY(1.2));
            g.add(r);
            return r;
        };
        const near = racket(0xffc93c);
        const far = racket(0x5bf0ff);
        near.position.set(0, 0, 5.6);
        far.position.set(0, 0, -5.6);
        const sh = new T.Group();
        {
            const c = new T.Mesh(new T.ConeGeometry(0.12, 0.24, 12, 1, true), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }));
            c.rotation.x = Math.PI / 2;
            c.position.z = -0.08;
            sh.add(c);
            const k = new T.Mesh(new T.SphereGeometry(0.06, 12, 8), new T.MeshBasicMaterial({ color: 0xff8a3d }));
            k.position.z = 0.06;
            sh.add(k);
            sh.add(glow(0xffffff, 0.5, 0.6));
        }
        g.add(sh);
        S.b = { near, far, sh, st: { from: new T.Vector3(0, 1.4, -5.4), to: new T.Vector3(0, 1.4, 5.4), t: 0, dur: 1.15, rally: 0, best: 0, miss: 0, toNear: true } };
    }

    /* 7 travel: point globe, home-city arcs, orbiting stamps */
    {
        const g = G[7];
        const R = 2.2;
        const globe = new T.Group();
        g.add(globe);
        const n = (2600 * K) | 0;
        const gp = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            const y = 1 - (2 * (i + 0.5)) / n;
            const r = Math.sqrt(1 - y * y);
            const a = i * 2.39996;
            gp.set([Math.cos(a) * r * R, y * R, Math.sin(a) * r * R], i * 3);
        }
        const ll = (la, lo, h = 0) => {
            const p = ((90 - la) * Math.PI) / 180;
            const t = ((lo + 180) * Math.PI) / 180;
            return new T.Vector3(-(R + h) * Math.sin(p) * Math.cos(t), (R + h) * Math.cos(p), (R + h) * Math.sin(p) * Math.sin(t));
        };
        const home = ll(12.97, 77.59);
        const gg = new T.BufferGeometry();
        gg.setAttribute('position', new T.BufferAttribute(gp, 3));
        {
            const cc = new Float32Array(n * 3);
            const warm = new T.Color('#ffb347');
            const cold = new T.Color('#9fb7ff');
            const c = new T.Color();
            for (let i = 0; i < n; i++) {
                const d = Math.hypot(gp[i * 3] - home.x, gp[i * 3 + 1] - home.y, gp[i * 3 + 2] - home.z);
                c.copy(cold).lerp(warm, Math.max(0, 1 - d / 1.1));
                cc.set([c.r, c.g, c.b], i * 3);
            }
            gg.setAttribute('color', new T.BufferAttribute(cc, 3));
        }
        globe.add(new T.Points(gg, new T.PointsMaterial({ vertexColors: true, size: 0.04, transparent: true, opacity: 0.9, depthWrite: false })));
        globe.add(new T.Mesh(new T.SphereGeometry(R * 0.985, 48, 32), new T.MeshBasicMaterial({ color: 0x101838, transparent: true, opacity: 0.85 })));
        [[11.87, 75.37], [23.02, 72.57], [21.76, 72.15], [17.39, 78.49], [25.44, 81.85], [28.46, 77.03], [12.97, 77.59]].forEach(([a, b], i) => {
            const p = ll(a, b);
            const dot = glow(i === 6 ? 0xffc93c : 0xff8a3d, 0.32);
            dot.position.copy(ll(a, b, 0.02));
            globe.add(dot);
            if (i < 6) {
                const mid = home.clone().add(p).multiplyScalar(0.5).normalize().multiplyScalar(R + 0.05 + p.distanceTo(home) * 0.35);
                globe.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(p, mid, home), 40, 0.012, 6), new T.MeshBasicMaterial({ color: 0xffc93c, transparent: true, opacity: 0.9 })));
            }
        });
        const ring = new T.Group();
        g.add(ring);
        ['AMD', 'BVN', 'HYD', 'PRG', 'GGN', 'BLR'].forEach((c, i) => {
            const s = textSprite(c, '#141826', 'rgba(255,201,60,.95)', 0.45);
            const a = (i / 6) * Math.PI * 2;
            s.position.set(Math.cos(a) * 3.1, Math.sin(a * 2) * 0.5, Math.sin(a) * 3.3);
            ring.add(s);
        });
        globe.rotation.y = -Math.atan2(home.x, home.z);
        globe.rotation.x = 0.3;
        S.tr = { globe, ring, vel: 0, base: globe.rotation.y, off: 0 };
    }

    /* 8 family: warm home core, seven orbs, light threads */
    {
        const g = G[8];
        const core = new T.Mesh(new T.IcosahedronGeometry(0.7, 2), mat(HOLO, 0xffd27a));
        g.add(core);
        g.add(glow(0xffb45a, 4.5, 0.9));
        const roof = new T.Mesh(new T.ConeGeometry(0.75, 0.5, 4), mat(HOLO, 0xff8a3d));
        roof.position.y = 0.85;
        roof.rotation.y = Math.PI / 4;
        g.add(roof);
        const cols = [0x3fa66b, 0x75aadb, 0xff5ea8, 0x5b3fd0, 0x2e6a9e, 0xd7263d, 0xb48cf0];
        const orbs = FAMILY.map((r, i) => {
            const o = new T.Mesh(new T.SphereGeometry(0.26, 32, 20), mat(HOLO, cols[i]));
            o.userData = { name: r, a: (i / 7) * Math.PI * 2, rad: 1.9 + (i % 3) * 0.45, inc: i % 2 ? 0.35 : -0.3, sp: 0.25 + i * 0.03 };
            o.add(glow(cols[i], 1, 0.6));
            g.add(o);
            return o;
        });
        const thr = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: 0.7 }));
        g.add(thr);
        S.f = { core, orbs, thr, roof };
    }

    /* 9 end portal */
    {
        const p = new T.Mesh(new T.TorusGeometry(1.6, 0.05, 16, 160), new T.MeshBasicMaterial({ color: 0x5b7cff }));
        G[9].add(p);
        G[9].add(glow(0x5b7cff, 6, 0.6));
        S.end = { p };
    }

    [G[0], G[1], G[2], G[6], G[8]].forEach(inkify);

    /* ---------- interaction ---------- */
    let down = null;
    const onCanvas = (e) => !e.target.closest('.panel,.top,a,button');
    addEventListener('pointerdown', (e) => {
        if (!onCanvas(e)) return;
        ptr.x = e.clientX;
        ptr.y = e.clientY;
        down = { x: e.clientX, y: e.clientY, moved: false };
        if (st.active === 5) S.m.down(e);
    });
    addEventListener('pointermove', (e) => {
        if (!down) return;
        const dx = e.clientX - down.x;
        if (Math.hypot(dx, e.clientY - down.y) > 6) down.moved = true;
        if (st.active === 0) S.hero.vel = dx * 0.004;
        if (st.active === 7) S.tr.vel = dx * 0.0025;
    });
    addEventListener('pointerup', (e) => {
        const d = down;
        down = null;
        if (!d) return;
        if (st.active === 5 && S.m.up(e)) return;
        if (!d.moved) click(e.clientX, e.clientY);
    });
    function click(x, y) {
        ptr.x = x;
        ptr.y = y;
        const a = st.active;
        if (a === 0) {
            const o = named(hits(S.hero.mk));
            if (o) secs[o.userData.to].scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
            else S.hero.vel = 3;
        }
        if (a === 3) S.chess.click();
        if (a === 4) S.it.click();
    }
    function hover() {
        let t = '';
        const a = st.active;
        if (a === 0) t = named(hits(S.hero.mk))?.userData.name || '';
        if (a === 8) t = named(hits(S.f.orbs))?.userData.name || '';
        let pointer = !!t;
        if (a === 3) pointer = S.chess.hover();
        showTip(t, ptr.x, ptr.y);
        $('#gl').style.cursor = pointer ? 'pointer' : '';
    }

    /* ---------- frame loop ---------- */
    const camP = new T.Vector3(0, 0, 8);
    const camL = new T.Vector3();
    const tmpP = new T.Vector3();
    const tmpL = new T.Vector3();
    const look = new T.Vector3();
    const cA = new T.Color();
    const cB = new T.Color();
    const up = new T.Vector3(0, 0, 0.12);
    const camFor = (i, lc, outP, outL) => {
        if (i === 1) {
            const j = S.j;
            const u = Math.min(Math.max((lc - 0.1) / 0.62, 0), 1);
            const w = j.map.localToWorld(j.path.getPointAt(u).clone());
            const ov = Math.min(1, Math.max(0, (lc - 0.02) / 0.1)) * (1 - Math.min(1, Math.max(0, (lc - 0.8) / 0.12)));
            const far = new T.Vector3(0, 9.5, 7).add(ANCH[1]);
            const near = w.clone().add(new T.Vector3(1.6, 5.6, 6.6));
            outP.lerpVectors(far, near, ov);
            outL.lerpVectors(ANCH[1].clone().add(new T.Vector3(0, 0, 0.5)), w, ov);
        } else {
            const c = CAM[i] || CAM[0];
            outP.set(...c.p).add(ANCH[i]);
            outL.set(...c.l).add(ANCH[i]);
        }
        const asp = camera.aspect;
        if (asp < 1) outP.sub(outL).multiplyScalar(1 + (1 - asp) * (i === 3 ? 1.85 : 1.5)).add(outL);
    };
    let last = performance.now();
    let frames = 0;
    let fpsT = last;
    let first = true;
    function frame(now) {
        requestAnimationFrame(frame);
        if (document.hidden) return;
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        const t = now / 1000;
        frames++;
        if (now - fpsT > 1000) {
            window.__fps = frames;
            frames = 0;
            fpsT = now;
        }
        const ss = scrollState();
        const F = ss.f;
        const local = ss.local;
        const ai = Math.round(F);
        if (ai !== st.active || first) {
            st.active = ai;
            if (!first) flash();
            document.body.dataset.tone = TONE[ai];
            $$('#dots button').forEach((b, k) => b.classList.toggle('on', k === ai));
        }
        const i0 = Math.floor(F);
        const i1 = Math.min(i0 + 1, SKY.length - 1);
        const k = F - i0;
        const a = SKY[i0];
        const b = SKY[i1];
        skyU.uTop.value.copy(cA.set(a[0])).lerp(cB.set(b[0]), k);
        skyU.uBot.value.copy(cA.set(a[1])).lerp(cB.set(b[1]), k);
        skyU.uAmt.value = a[2] + (b[2] - a[2]) * k;
        skyU.uCloud.value.copy(cA.set(a[3])).lerp(cB.set(b[3]), k);
        skyU.uTime.value = RM ? 0 : t;
        skyU.uScroll.value = scrollY / innerHeight;
        skyU.uAsp.value = camera.aspect;
        stars.material.opacity = a[4] + (b[4] - a[4]) * k;
        stars.rotation.y = t * 0.01;
        camFor(i0, i0 === ss.i ? local : i0 === 1 ? 1 : 0, camP, camL);
        if (k > 0) {
            camFor(i1, 0, tmpP, tmpL);
            camP.lerp(tmpP, k);
            camL.lerp(tmpL, k);
        }
        const pa = ptr.x / innerWidth - 0.5;
        const pb = ptr.y / innerHeight - 0.5;
        if (!RM && st.active !== 3) camP.add(tmpP.set(pa * 0.6, -pb * 0.4, 0));
        const damp = RM || first ? 1 : 1 - Math.exp(-dt * 5);
        camera.position.lerp(camP, damp);
        if (first) look.copy(camL);
        look.lerp(camL, damp);
        camera.lookAt(look);
        first = false;
        G.forEach((g, i) => (g.visible = Math.abs(F - i) < 1.15));
        const cl = planeHit(new T.Plane(new T.Vector3(0, 0, 1), -ANCH[st.active].z));
        if (cl && ptr.in) {
            cursorLight.position.copy(cl);
            cursorLight.material.opacity = TONE[st.active] === 'dark' ? 0.8 : 0.3;
        }
        const fr = { t, dt, cl, active: st.active, pa, pb, F };

        if (G[0].visible) {
            const h = S.hero;
            h.vel += (0.15 - h.vel) * Math.min(1, dt * 1.2);
            if (!RM) h.spin += h.vel * dt;
            h.orbit.rotation.set(0.35, 0, 0.12);
            h.mk.forEach((m, i) => {
                const u = m.userData;
                const a2 = u.a + h.spin;
                m.position.set(Math.cos(a2) * u.r, Math.sin(a2 * 2 + i) * 0.35, Math.sin(a2) * u.r);
                m.rotation.y += RM ? 0 : dt * 0.8;
                m.rotation.x = Math.sin(t + i) * 0.3;
            });
            h.ring.rotation.set(Math.sin(t * 0.5) * 0.2 + pb * 0.3, Math.cos(t * 0.4) * 0.2 + pa * 0.4, 0);
            h.hh.rotation.z -= RM ? 0 : dt * 0.05;
            h.mh.rotation.z -= RM ? 0 : dt * 0.6;
        }
        if (G[1].visible) {
            const j = S.j;
            const lc = ss.i === 1 ? local : F < 1 ? 0 : 1;
            const u = Math.min(Math.max((lc - 0.1) / 0.62, 0), 1);
            const n = Math.floor(u * j.TS) * 8 * 6;
            j.tube.geometry.setDrawRange(0, n);
            j.tubeG.geometry.setDrawRange(0, n);
            const p = j.path.getPointAt(u);
            const q = j.path.getPointAt(Math.min(u + 0.002, 1));
            j.train.position.copy(p).add(up);
            if (u < 0.999) j.train.rotation.z = Math.atan2(q.y - p.y, q.x - p.x);
            j.train.visible = lc > 0.06;
            let si = 0;
            STOP_AT.forEach((fr2, k2) => {
                if (k2 > 0 && u >= fr2 - 0.004) si = k2;
            });
            if (lc < 0.06) si = 0;
            if (ss.i === 1) showStop(si);
            j.pillars.forEach((pl, k2) => {
                const on = k2 === 0 || k2 <= si;
                pl.scale.z += ((on ? 1 : 0.001) - pl.scale.z) * Math.min(1, dt * 6);
            });
            j.heart.scale.setScalar(1 + Math.sin(t * 4) * 0.12);
            j.labels.forEach((el, k2) => {
                const w = j.map.localToWorld(j.P[k2].clone().add(new T.Vector3(0, 0, 1.05))).project(camera);
                el.style.left = ((w.x + 1) / 2) * innerWidth + 'px';
                el.style.top = ((1 - w.y) / 2) * innerHeight + 'px';
                el.classList.toggle('on', st.active === 1 && k2 === si && w.z < 1);
            });
        } else S.j.labels.forEach((el) => el.classList.remove('on'));
        if (G[2].visible) {
            const s = S.tech;
            const P = s.pos;
            const V = s.vel;
            const cw = cl && st.active === 2 ? s.g.worldToLocal(cl.clone()) : null;
            const boost = 1 + s.burst * 4;
            s.burst *= 0.92;
            for (let i = 0; i < s.N; i++) {
                const o = i * 3;
                if (cw) {
                    V[o] += (cw.x - P[o]) * dt * 0.15;
                    V[o + 1] += (cw.y - P[o + 1]) * dt * 0.15;
                }
                P[o] += V[o] * dt * boost;
                P[o + 1] += V[o + 1] * dt * boost;
                P[o + 2] += V[o + 2] * dt * boost;
                if (P[o + 1] > 5 || Math.abs(P[o]) > 6) s.reset(i);
            }
            s.pts.geometry.attributes.position.needsUpdate = true;
            s.lid.rotation.x = -0.25 + Math.sin(t) * 0.03;
        }
        if (G[3].visible) S.chess.update(fr);
        if (G[4].visible) S.it.update(fr);
        if (G[5].visible) S.m.update(fr);
        if (G[6].visible) {
            const b2 = S.b;
            const s = b2.st;
            const gp = st.active === 6 && ptr.in ? planeHit(new T.Plane(new T.Vector3(0, 1, 0), -ANCH[6].y)) : null;
            if (gp) {
                const tx2 = Math.max(-3, Math.min(3, gp.x - ANCH[6].x));
                b2.near.position.x += (tx2 - b2.near.position.x) * Math.min(1, dt * 10);
            } else b2.near.position.x += ((s.toNear ? s.to.x : b2.sh.position.x) - b2.near.position.x) * Math.min(1, dt * 3);
            b2.far.position.x += ((s.toNear ? b2.sh.position.x : s.to.x) - b2.far.position.x) * Math.min(1, dt * 3);
            if (s.miss > 0) {
                s.miss -= dt;
                if (s.miss <= 0) {
                    s.from.set(0, 1.4, -5.4);
                    s.to.set((Math.random() - 0.5) * 4, 1.4, 5.4);
                    s.t = 0;
                    s.toNear = true;
                }
            } else {
                s.t += dt / s.dur;
                const u = Math.min(s.t, 1);
                const p = new T.Vector3().lerpVectors(s.from, s.to, u);
                p.y = s.from.y + (s.to.y - s.from.y) * u + Math.sin(u * Math.PI) * 3;
                const prev = b2.sh.position.clone();
                b2.sh.position.copy(p);
                if (p.distanceTo(prev) > 1e-4) b2.sh.lookAt(p.clone().add(p.clone().sub(prev)));
                if (u >= 1) {
                    if (s.toNear) {
                        const ok = Math.abs(b2.near.position.x - p.x) < 0.75 || st.active !== 6;
                        if (ok) {
                            if (st.active === 6) {
                                s.rally++;
                                s.best = Math.max(s.best, s.rally);
                                $('#rally').textContent = s.rally;
                                $('#best').textContent = s.best;
                            }
                            gsap.fromTo(b2.near.rotation, { x: -0.8 }, { x: 0, duration: 0.25 });
                            s.from.copy(p);
                            s.to.set((Math.random() - 0.5) * 4.5, 1.4, -5.4);
                            s.toNear = false;
                            s.t = 0;
                        } else {
                            s.rally = 0;
                            $('#rally').textContent = 0;
                            toast('Missed. Again!');
                            s.miss = 1;
                        }
                    } else {
                        gsap.fromTo(b2.far.rotation, { x: 0.8 }, { x: 0, duration: 0.25 });
                        s.from.copy(p);
                        s.to.set((Math.random() - 0.5) * 4.5, 1.4, 5.4);
                        s.toNear = true;
                        s.t = 0;
                    }
                }
            }
        }
        if (G[7].visible) {
            const s = S.tr;
            if (!down) s.vel *= 0.95;
            s.off += s.vel;
            s.globe.rotation.y = s.base + s.off + (RM ? 0 : Math.sin(t * 0.15) * 0.25);
            s.ring.rotation.y -= RM ? 0 : dt * 0.2;
        }
        if (G[8].visible) {
            const f = S.f;
            const v = [];
            f.core.rotation.y += dt * 0.3;
            f.roof.rotation.y = Math.PI / 4 + f.core.rotation.y;
            f.orbs.forEach((o, i) => {
                const u = o.userData;
                const a2 = u.a + (RM ? 0 : t * u.sp);
                o.position.set(Math.cos(a2) * u.rad + pa * 0.6, Math.sin(a2) * u.rad * u.inc + Math.sin(t + i) * 0.15 - pb * 0.4, Math.sin(a2) * u.rad * 0.6);
                v.push(0, 0, 0, o.position.x, o.position.y, o.position.z);
            });
            f.thr.geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3));
        }
        if (G[9].visible) S.end.p.rotation.set(t * 0.3, t * 0.5, 0);
        if (!down) hover();
        scrubSections();
        renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
    if (RM) window.__timelines.intro.progress(1);
    else window.__timelines.intro.play();
}
