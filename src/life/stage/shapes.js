// Chapter shapes for the /life particle field. Each returns { pos, col } for exactly N
// points (colours in linear RGB). Shapes are seeded, so the page always draws the same picture.
import { Color } from 'three';
import { CITY } from '../../data/life.js';

export const CHAPTERS = ['hero', 'journey', 'tech', 'chess', 'anime', 'messi', 'badminton', 'travel', 'family', 'end'];

// Ink and one pastel-but-strong colour per chapter (dark enough to read on a pale ground).
const INK = '#2b2748';
const TONE = {
    hero: ['#6c63ff', '#ff8fab', '#45b5c4'],
    journey: ['#ff7a59', '#2b2748'],
    tech: ['#6c63ff', '#45b5c4'],
    chess: ['#7c5cff', '#2b2748'],
    anime: ['#e63950', '#2b2748'],
    messi: ['#1f5fbf', '#b5174b', '#f2b134'],
    badminton: ['#20a77b', '#2b2748'],
    travel: ['#f29d38', '#3a7bd5'],
    family: ['#ff6f91', '#ffb347', '#6c63ff'],
    end: ['#6c63ff', '#ff8fab'],
};

function rng(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
const rgb = (h) => {
    const c = new Color(h);
    return [c.r, c.g, c.b];
};

function make(N, seed) {
    const r = rng(seed);
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), part = new Float32Array(N).fill(-1);
    let i = 0;
    const gauss = () => Math.sqrt(-2 * Math.log(Math.max(r(), 1e-6))) * Math.cos(2 * Math.PI * r());
    const b = {
        r, gauss, N,
        left: () => N - i,
        add(x, y, z, c, id = -1) {
            if (i >= N) return;
            part[i] = id;
            pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
            col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
            i++;
        },
        // Whatever is left becomes a faint, wide halo so every point has somewhere to be.
        dust(c = rgb('#b9b3e8')) {
            while (i < N) {
                const t = r() * Math.PI * 2, u = r() * 2 - 1, s = Math.sqrt(1 - u * u), d = 3 + r() * 3.5;
                b.add(Math.cos(t) * s * d, u * d * 0.65, Math.sin(t) * s * d - 2, c);
            }
            return { pos, col, part };
        },
    };
    return b;
}

// Pixels of something drawn on a hidden canvas, mapped to world units `w` wide.
function raster(draw, W, H) {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000';
    g.strokeStyle = '#000';
    draw(g);
    const d = g.getImageData(0, 0, W, H).data;
    const hits = [];
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 120) hits.push(x, y);
    return hits;
}
function fill(b, hits, W, H, w, n, colors, ox = 0, oy = 0, z = 0.05) {
    const s = w / W, total = hits.length / 2;
    if (!total) return;
    for (let k = 0; k < n; k++) {
        const h = Math.floor(b.r() * total) * 2;
        b.add(ox + (hits[h] - W / 2) * s, oy - (hits[h + 1] - H / 2) * s, b.gauss() * z, colors[(b.r() * colors.length) | 0]);
    }
}
const C = (k) => TONE[k].map(rgb);

function hero(N, narrow) {
    const b = make(N, 3);
    const lines = narrow ? ['Off the', 'clock.'] : ['Off the clock.'];
    const W = narrow ? 700 : 1500, H = narrow ? 420 : 240;
    const hits = raster((g) => {
        g.font = `600 ${narrow ? 170 : 180}px Fredoka, "Baloo 2", Inter, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        lines.forEach((l, k) => g.fillText(l, W / 2, (H / (lines.length * 2)) * (2 * k + 1)));
    }, W, H);
    fill(b, hits, W, H, narrow ? 3.6 : 5.6, Math.floor(N * 0.8), C('hero'));
    return b.dust();
}

// Journey map geometry: India drawn in a 640 x 720 box, shown 3.6 world units wide.
const MAP = { W: 640, H: 720, w: 3.6, oy: -0.1 };
const toWorld = (x, y) => [(x - MAP.W / 2) * (MAP.w / MAP.W), MAP.oy - (y - MAP.H / 2) * (MAP.w / MAP.W)];
// Stop index -> city id (Hyderabad is stops 3 and 5) and where each city sits in the world.
export const CITY_ID = CITY.map((_, i) => (i === 5 ? 3 : i));
export const CITY_AT = CITY.map(([x, y]) => toWorld(x, y));

// India as an even dot matrix, with a bright cluster at each city the page can highlight.
function journey(N, india) {
    const b = make(N, 5);
    const { W, H } = MAP;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.fill(new Path2D(india));
    const d = g.getImageData(0, 0, W, H).data;
    const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[((y | 0) * W + (x | 0)) * 4 + 3] > 120;
    let area = 0;
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (inside(x, y)) area += 4;
    const cityN = Math.round(N * 0.012);
    const want = N * 0.78 - cityN * 7;
    const step = Math.sqrt(area / want);
    const ink = rgb('#3d3760'), soft = rgb('#8b84b8');
    for (let y = step / 2; y < H; y += step) {
        // Offset every other row for a softer, hexagonal grid.
        const off = (Math.round(y / step) % 2) * step * 0.5;
        for (let x = step / 2 + off; x < W; x += step) {
            if (!inside(x, y)) continue;
            const [wx, wy] = toWorld(x + (b.r() - 0.5) * step * 0.2, y + (b.r() - 0.5) * step * 0.2);
            b.add(wx, wy, b.gauss() * 0.03, b.r() < 0.8 ? ink : soft);
        }
    }
    const coral = rgb('#ff7a59');
    CITY.forEach((_, i) => {
        if (i === 5) return;
        const [cx, cy] = CITY_AT[i];
        for (let k = 0; k < cityN; k++) b.add(cx + b.gauss() * 0.035, cy + b.gauss() * 0.035, 0.05 + b.gauss() * 0.02, coral, CITY_ID[i]);
    });
    return b.dust(rgb('#d9cfe8'));
}

function tech(N) {
    const b = make(N, 7);
    const [a, c] = C('tech');
    // A grid of tokens: little rounded tiles in rows, like text being generated.
    const rows = 9;
    for (let row = 0; row < rows; row++) {
        let x = -2.2;
        const y = 1.6 - row * 0.4;
        while (x < 2.2 && b.left() > N * 0.25) {
            const w = 0.18 + b.r() * 0.5;
            if (row === rows - 1 && x > 0.2) break;
            const n = Math.floor(w * 140);
            for (let k = 0; k < n; k++) b.add(x + b.r() * w, y + (b.r() - 0.5) * 0.2, b.gauss() * 0.04, b.r() < 0.5 ? a : c);
            x += w + 0.08;
        }
    }
    return b.dust();
}

function chess(N) {
    const b = make(N, 9);
    const [a, ink] = C('chess');
    const W = 600, H = 600;
    const hits = raster((g) => {
        g.font = '520px "Noto Sans Symbols 2", "DejaVu Sans", "Segoe UI Symbol", serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('\u265E', W / 2, H / 2 + 20);
    }, W, H);
    fill(b, hits, W, H, 3.2, Math.floor(N * 0.6), [a, a, ink], 0, 0.2, 0.15);
    // A checkered floor under the knight.
    for (let k = 0; k < N * 0.2; k++) {
        const x = (b.r() - 0.5) * 4, z = (b.r() - 0.5) * 4;
        if ((Math.floor(x + 2) + Math.floor(z + 2)) % 2) b.add(x, -1.55, z, ink);
    }
    return b.dust();
}

function anime(N) {
    const b = make(N, 13);
    const [red, ink] = C('anime');
    // A full moon, with crows peeling off its edge.
    for (let k = 0; k < N * 0.5; k++) {
        const t = b.r() * Math.PI * 2, rr = Math.sqrt(b.r()) * 1.6;
        b.add(0.3 + Math.cos(t) * rr, 0.2 + Math.sin(t) * rr, -0.4 + b.gauss() * 0.05, red);
    }
    for (let c = 0; c < 26; c++) {
        const t = b.r() * Math.PI * 2, d = 1.8 + b.r() * 1.6;
        const cx = 0.3 + Math.cos(t) * d, cy = 0.2 + Math.sin(t) * d * 0.8, s = 0.12 + b.r() * 0.12;
        for (let k = 0; k < 40; k++) {
            const u = b.r() * 2 - 1;
            b.add(cx + u * s, cy + Math.abs(u) * s * 0.45 + b.gauss() * 0.015, b.gauss() * 0.1, ink);
        }
    }
    return b.dust(rgb('#e8b9c2'));
}

function messi(N) {
    const b = make(N, 17);
    const [blue, garnet, gold] = C('messi');
    // A ball and a big striped 10.
    const W = 700, H = 500;
    const hits = raster((g) => {
        g.font = '700 460px Fredoka, Inter, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('10', W / 2, H / 2 + 20);
    }, W, H);
    const s = 3.2 / W, total = hits.length / 2;
    for (let k = 0; k < N * 0.55 && total; k++) {
        const h = Math.floor(b.r() * total) * 2;
        const x = (hits[h] - W / 2) * s - 0.6, y = -(hits[h + 1] - H / 2) * s + 0.1;
        b.add(x, y, b.gauss() * 0.06, Math.floor(hits[h] / 40) % 2 ? blue : garnet);
    }
    for (let k = 0; k < N * 0.2; k++) {
        const t = b.r() * Math.PI * 2, u = b.r() * 2 - 1, q = Math.sqrt(1 - u * u);
        b.add(1.9 + Math.cos(t) * q * 0.55, -1.0 + u * 0.55, Math.sin(t) * q * 0.55, b.r() < 0.15 ? gold : rgb('#2b2748'));
    }
    return b.dust();
}

function badminton(N) {
    const b = make(N, 19);
    const [g, ink] = C('badminton');
    // A shuttle's flight: a dotted arc over a net, and the shuttle at the top.
    for (let k = 0; k < N * 0.3; k++) {
        const t = b.r();
        b.add(-2.4 + t * 4.8, -0.9 + Math.sin(t * Math.PI) * 2.1, b.gauss() * 0.04, g);
    }
    for (let k = 0; k < N * 0.15; k++) b.add((b.r() - 0.5) * 0.04, -1.6 + b.r() * 1.0, (b.r() - 0.5) * 3, ink);
    for (let k = 0; k < N * 0.1; k++) b.add((b.r() - 0.5) * 0.04, -0.6 + (b.r() - 0.5) * 0.06, (b.r() - 0.5) * 3, ink);
    for (let k = 0; k < N * 0.12; k++) {
        const h = b.r(), t = b.r() * Math.PI * 2, rr = 0.08 + h * 0.22;
        b.add(Math.cos(t) * rr, 1.2 + h * 0.55, Math.sin(t) * rr, ink);
    }
    return b.dust();
}

function travel(N) {
    const b = make(N, 23);
    const [o, bl] = C('travel');
    const n = Math.floor(N * 0.7), R = 1.7;
    for (let k = 0; k < n; k++) {
        const y = 1 - (k / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), t = k * 2.39996;
        b.add(Math.cos(t) * rr * R, y * R, Math.sin(t) * rr * R, (k * 7) % 11 < 3 ? o : bl);
    }
    return b.dust();
}

function family(N) {
    const b = make(N, 29);
    const cs = C('family');
    // A warm core and seven orbits around it.
    for (let k = 0; k < N * 0.15; k++) b.add(b.gauss() * 0.22, b.gauss() * 0.22, b.gauss() * 0.22, cs[0]);
    for (let o = 0; o < 7; o++) {
        const R = 0.7 + o * 0.28, tilt = (o - 3) * 0.22;
        for (let k = 0; k < N * 0.08; k++) {
            const t = b.r() * Math.PI * 2;
            b.add(Math.cos(t) * R, Math.sin(t) * R * Math.sin(0.5 + tilt) * 0.6, Math.sin(t) * R * 0.5, cs[o % cs.length]);
        }
    }
    return b.dust();
}

function end(N) {
    const b = make(N, 31);
    const [a, p] = C('end');
    // A clock face back at work time.
    for (let k = 0; k < N * 0.35; k++) {
        const t = b.r() * Math.PI * 2, rr = 1.9 + b.gauss() * 0.02;
        b.add(Math.cos(t) * rr, Math.sin(t) * rr, 0, a);
    }
    for (let h = 0; h < 12; h++) {
        const t = (h / 12) * Math.PI * 2;
        for (let k = 0; k < 30; k++) { const rr = 1.55 + b.r() * 0.2; b.add(Math.cos(t) * rr, Math.sin(t) * rr, 0, rgb(INK)); }
    }
    const hand = (ang, len, c) => { for (let k = 0; k < N * 0.06; k++) { const t = b.r() * len; b.add(Math.sin(ang) * t, Math.cos(ang) * t, 0.02, c); } };
    hand(0, 1.4, rgb(INK));
    hand(Math.PI * 1.5, 0.95, p);
    return b.dust();
}

export function buildShapes(N, { india, narrow = false }) {
    return [hero(N, narrow), journey(N, india), tech(N), chess(N), anime(N), messi(N), badminton(N), travel(N), family(N), end(N)];
}
