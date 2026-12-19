// Painted artwork for the "Off the clock" page, drawn with brush strokes on 2D canvases.
// Everything here is original homage art made in code: the Itachi figure is a cloaked
// silhouette with no Akatsuki pattern. (The Messi art is a webp made by tools/anime.py.) Each function returns a canvas that the scenes use as a texture.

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

const canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
};

// One tapered brush stroke with a few bristle lines through it.
function dab(g, r, x, y, len, w, ang, col, a, bristle = true) {
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.globalAlpha = a;
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(-len / 2, 0);
    g.bezierCurveTo(-len / 3, -w / 2, len / 3, -w / 2 * (0.7 + r() * 0.3), len / 2, 0);
    g.bezierCurveTo(len / 3, w / 2, -len / 3, w / 2 * (0.7 + r() * 0.3), -len / 2, 0);
    g.fill();
    if (bristle && w > 6) {
        g.globalAlpha = a * 0.35;
        g.strokeStyle = 'rgba(255,255,255,.5)';
        g.lineWidth = 0.8;
        for (let k = 0; k < 3; k++) {
            const o = (r() - 0.5) * w * 0.7;
            g.beginPath();
            g.moveTo(-len / 2.4, o);
            g.lineTo(len / 2.4, o + (r() - 0.5) * 2);
            g.stroke();
        }
    }
    g.restore();
}

// Paint strokes over a whole layer, then keep only what falls inside the mask.
function paintInMask(target, mask, r, { base, under, pick, n, len, w, ang, jitter = 0.5, alpha = [0.35, 0.8], box, bristle = true }) {
    const L = canvas(target.width, target.height);
    const g = L.getContext('2d');
    const [x0, y0, x1, y1] = box || [0, 0, L.width, L.height];
    if (base) {
        g.fillStyle = base;
        g.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    if (under) under(g);
    for (let i = 0; i < n; i++) {
        const x = x0 + r() * (x1 - x0);
        const y = y0 + r() * (y1 - y0);
        const a = (typeof ang === 'function' ? ang(x, y) : ang) + (r() - 0.5) * jitter;
        dab(g, r, x, y, len * (0.6 + r() * 0.8), w * (0.6 + r() * 0.8), a, pick(x, y, r), alpha[0] + r() * (alpha[1] - alpha[0]), bristle);
    }
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(mask, 0, 0);
    target.getContext('2d').drawImage(L, 0, 0);
}

const maskOf = (w, h, draw) => {
    const m = canvas(w, h);
    const g = m.getContext('2d');
    g.fillStyle = g.strokeStyle = '#000';
    g.lineCap = g.lineJoin = 'round';
    draw(g);
    return m;
};

// A sliver along the edge of a mask on the side facing the light, used for rim light.
function rim(target, mask, dx, dy, col, a) {
    const L = canvas(mask.width, mask.height);
    const g = L.getContext('2d');
    g.drawImage(mask, 0, 0);
    g.globalCompositeOperation = 'destination-out';
    g.drawImage(mask, dx, dy);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = col;
    g.fillRect(0, 0, L.width, L.height);
    const t = target.getContext('2d');
    t.save();
    t.globalAlpha = a;
    t.globalCompositeOperation = 'lighter';
    t.drawImage(L, 0, 0);
    t.restore();
}

// Fade a layer out towards its left and right edges so the plane's border never shows.
function fadeSides(c, edge = 0.18) {
    const g = c.getContext('2d');
    g.save();
    g.globalCompositeOperation = 'destination-in';
    const gr = g.createLinearGradient(0, 0, c.width, 0);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(edge, 'rgba(0,0,0,1)');
    gr.addColorStop(1 - edge, 'rgba(0,0,0,1)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, c.width, c.height);
    g.restore();
}

const lerpHex = (a, b, k) => {
    const pa = parseInt(a.slice(1), 16);
    const pb = parseInt(b.slice(1), 16);
    const c = (s) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
    return `rgb(${c(16)},${c(8)},${c(0)})`;
};

/* ---------------- Barcelona night sky ---------------- */

const BLAU = '#0a3a9e';
const GRANA = '#a50044';
const GOLD = '#edbb00';

export function paintMoon(w = 1024, h = 512) {
    const c = canvas(w, h);
    const g = c.getContext('2d');
    const r = rng(4);
    g.fillStyle = '#c81d33';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) {
        const y = r() * h;
        const col = ['#8e1024', '#e0283f', '#a8162b', '#ff4a5c', '#6e0b1c'][(r() * 5) | 0];
        dab(g, r, r() * w, y, 30 + r() * 90, 8 + r() * 20, (r() - 0.5) * 0.6, col, 0.12 + r() * 0.3);
    }
    for (let i = 0; i < 40; i++) {
        const x = r() * w;
        const y = h * 0.2 + r() * h * 0.6;
        const s = 10 + r() * 40;
        const gr = g.createRadialGradient(x, y, 0, x, y, s);
        gr.addColorStop(0, 'rgba(90,6,20,.45)');
        gr.addColorStop(1, 'rgba(90,6,20,0)');
        g.fillStyle = gr;
        g.fillRect(x - s, y - s, s * 2, s * 2);
    }
    return c;
}

export function paintInkClouds(w = 2048, h = 768) {
    const c = canvas(w, h);
    const g = c.getContext('2d');
    const r = rng(7);
    const bank = (cy, spread, n, tone) => {
        for (let i = 0; i < n; i++) {
            const x = r() * w;
            const y = cy + (r() - 0.5) * spread;
            const rw = 80 + r() * 260;
            const rh = 10 + r() * 28;
            g.save();
            g.translate(x, y);
            g.scale(1, rh / rw);
            const gr = g.createRadialGradient(0, 0, 0, 0, 0, rw);
            gr.addColorStop(0, tone(0.5 + r() * 0.35));
            gr.addColorStop(1, tone(0));
            g.fillStyle = gr;
            g.beginPath();
            g.arc(0, 0, rw, 0, 7);
            g.fill();
            g.restore();
        }
    };
    bank(h * 0.55, h * 0.18, 140, (a) => `rgba(14,6,22,${a})`);
    bank(h * 0.78, h * 0.12, 90, (a) => `rgba(8,3,12,${a})`);
    // Thin bright edges where the moon catches the clouds.
    for (let i = 0; i < 160; i++) dab(g, r, r() * w, h * 0.45 + r() * h * 0.2, 60 + r() * 140, 2 + r() * 3, (r() - 0.5) * 0.1, '#ff4a5c', 0.08 + r() * 0.12);
    fadeSides(c, 0.22);
    return c;
}

export function paintItachi(w = 900, h = 1200) {
    const c = canvas(w, h);
    const g = c.getContext('2d');
    const r = rng(3);
    const ink = (x, y, rr) => ['#0b0610', '#140a1a', '#1d0e22', '#07040a'][(rr() * 4) | 0];
    // Roof ridge with tiles along the bottom.
    const roof = maskOf(w, h, (m) => {
        m.beginPath();
        m.moveTo(0, 1010);
        m.quadraticCurveTo(w * 0.5, 975, w, 1000);
        m.lineTo(w, h);
        m.lineTo(0, h);
        m.closePath();
        m.fill();
        m.beginPath();
        m.moveTo(-10, 1018);
        m.quadraticCurveTo(-30, 985, -60, 975);
        m.lineTo(-10, 1000);
        m.fill();
    });
    paintInMask(c, roof, r, { base: '#0a0610', n: 700, len: 40, w: 10, ang: 0.05, pick: ink, bristle: false });
    g.save();
    g.globalAlpha = 0.35;
    g.strokeStyle = '#3a1428';
    for (let x = 10; x < w; x += 26) {
        g.beginPath();
        g.moveTo(x, 1010 - Math.sin(x / w * Math.PI) * 30 + 8);
        g.lineTo(x - 6, h);
        g.stroke();
    }
    g.restore();
    // Cloak: high collar, wide hem blowing to the right.
    const cloak = maskOf(w, h, (m) => {
        m.beginPath();
        m.moveTo(398, 262);
        m.quadraticCurveTo(440, 240, 492, 258);
        m.quadraticCurveTo(510, 280, 520, 300);
        m.quadraticCurveTo(562, 306, 568, 342);
        m.quadraticCurveTo(592, 600, 622, 820);
        m.quadraticCurveTo(690, 858, 772, 878);
        m.quadraticCurveTo(700, 904, 642, 924);
        m.quadraticCurveTo(560, 965, 460, 975);
        m.lineTo(372, 975);
        m.quadraticCurveTo(330, 965, 318, 950);
        m.quadraticCurveTo(322, 640, 338, 352);
        m.quadraticCurveTo(345, 318, 388, 305);
        m.quadraticCurveTo(392, 285, 398, 262);
        m.fill();
    });
    paintInMask(c, cloak, r, { base: '#0d0714', n: 1500, len: 46, w: 12, ang: (x, y) => 1.45 + (x - 450) / 600 - (y > 800 ? 0.6 : 0), jitter: 0.35, pick: ink, bristle: false });
    // Folds and the collar opening, in a slightly lighter ink.
    g.save();
    g.strokeStyle = '#2a1430';
    g.lineCap = 'round';
    [[400, 300, 380, 640, 360, 960, 3], [470, 320, 480, 640, 470, 965, 2.5], [540, 330, 570, 600, 600, 900, 2.5], [430, 300, 420, 600, 410, 960, 1.6], [505, 330, 525, 620, 540, 950, 1.6]].forEach(([a, b, cx, cy, d, e, lw]) => {
        g.lineWidth = lw;
        g.globalAlpha = 0.7;
        g.beginPath();
        g.moveTo(a, b);
        g.quadraticCurveTo(cx, cy, d, e);
        g.stroke();
    });
    g.lineWidth = 2.5;
    g.strokeStyle = '#3a1a3a';
    g.beginPath();
    g.moveTo(398, 262);
    g.quadraticCurveTo(404, 300, 414, 336);
    g.stroke();
    g.restore();
    // Legs and sandals under the hem.
    const legs = maskOf(w, h, (m) => {
        m.lineWidth = 26;
        m.beginPath();
        m.moveTo(420, 950);
        m.lineTo(414, 1000);
        m.moveTo(478, 950);
        m.lineTo(490, 998);
        m.stroke();
    });
    paintInMask(c, legs, r, { base: '#120a16', n: 80, len: 14, w: 6, ang: 1.57, pick: ink });
    // Head in three-quarter view, looking left, hair with long bangs and a low tail.
    const head = maskOf(w, h, (m) => {
        m.beginPath();
        m.ellipse(440, 212, 46, 56, -0.1, 0, 7);
        m.fill();
        m.beginPath();
        m.moveTo(470, 200);
        m.quadraticCurveTo(520, 250, 515, 300);
        m.quadraticCurveTo(505, 330, 520, 380);
        m.quadraticCurveTo(495, 340, 488, 290);
        m.closePath();
        m.fill();
        m.beginPath();
        m.moveTo(398, 200);
        m.quadraticCurveTo(388, 250, 398, 292);
        m.lineTo(408, 236);
        m.closePath();
        m.fill();
    });
    paintInMask(c, head, r, { base: '#0a0610', n: 700, len: 26, w: 5, ang: (x) => 1.6 + (x - 440) / 120, jitter: 0.3, pick: ink, bristle: false });
    // Headband plate catching the moonlight.
    g.save();
    g.translate(436, 182);
    g.rotate(-0.12);
    g.fillStyle = '#2a2230';
    g.fillRect(-40, -9, 70, 16);
    g.fillStyle = '#6c6476';
    g.globalAlpha = 0.8;
    g.fillRect(-30, -7, 42, 12);
    g.strokeStyle = '#a49cb0';
    g.lineWidth = 1.4;
    g.strokeRect(-30, -7, 42, 12);
    g.restore();
    // Headband ties flying behind.
    g.save();
    g.strokeStyle = '#120a18';
    g.lineCap = 'round';
    [[0, 6], [8, 4]].forEach(([o, lw]) => {
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(478, 182 + o);
        g.bezierCurveTo(520, 170 + o, 540, 196 + o, 590, 178 + o * 2);
        g.stroke();
    });
    g.restore();
    const all = maskOf(w, h, (m) => [cloak, head, legs].forEach((k) => m.drawImage(k, 0, 0)));
    rim(c, all, -5, 3, '#ff3b4e', 0.95);
    rim(c, all, -10, 4, '#ff3b4e', 0.35);
    // A single red eye glint, as an abstract ring.
    g.save();
    const ex = 410;
    const ey = 214;
    const gl = g.createRadialGradient(ex, ey, 0, ex, ey, 26);
    gl.addColorStop(0, 'rgba(255,40,60,.95)');
    gl.addColorStop(0.3, 'rgba(255,40,60,.45)');
    gl.addColorStop(1, 'rgba(255,40,60,0)');
    g.fillStyle = gl;
    g.fillRect(ex - 30, ey - 30, 60, 60);
    g.fillStyle = '#ff2a3c';
    g.beginPath();
    g.ellipse(ex, ey, 7, 4, -0.1, 0, 7);
    g.fill();
    g.fillStyle = '#1a0006';
    g.beginPath();
    g.arc(ex, ey, 1.8, 0, 7);
    g.fill();
    g.restore();
    // The hem breaks up into crows flying off to the right.
    g.save();
    for (let i = 0; i < 34; i++) {
        const k = i / 34;
        const x = 650 + k * 230 + (r() - 0.5) * 60;
        const y = 900 - k * 520 + (r() - 0.5) * 80;
        const s = 26 - k * 16 + r() * 6;
        g.translate(x, y);
        g.rotate(-0.4 + (r() - 0.5) * 0.6);
        g.fillStyle = '#0b0610';
        g.beginPath();
        g.moveTo(-s, -s * 0.1);
        g.quadraticCurveTo(-s * 0.4, -s * 0.5, 0, 0);
        g.quadraticCurveTo(s * 0.4, -s * 0.6, s, -s * 0.25);
        g.quadraticCurveTo(s * 0.4, -s * 0.15, 0, s * 0.18);
        g.quadraticCurveTo(-s * 0.4, -s * 0.05, -s, -s * 0.1);
        g.fill();
        g.strokeStyle = 'rgba(255,59,78,.5)';
        g.lineWidth = 1;
        g.stroke();
        g.setTransform(1, 0, 0, 1, 0, 0);
    }
    g.restore();
    fadeSides(c, 0.12);
    return c;
}

// A soft light shaft (used for the rays to Messi's fingertips).
export function paintRay(w = 128, h = 512) {
    const c = canvas(w, h);
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(255,240,200,0)');
    gr.addColorStop(0.5, 'rgba(255,240,200,1)');
    gr.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    const v = g.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(0.3, 'rgba(0,0,0,.8)');
    v.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = v;
    g.fillRect(0, 0, w, h);
    return c;
}

export { lerpHex };
