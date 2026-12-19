// Painted artwork for the "Off the clock" page, drawn with brush strokes on 2D canvases.
// Everything here is original homage art made in code: the Messi figure is a back view
// with no face, crest or sponsor; the Itachi figure is a cloaked silhouette with no
// Akatsuki pattern. Each function returns a canvas that the scenes use as a texture.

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

// Darken the parts of a layer that face away from the light.
function shade(target, mask, grad) {
    const L = canvas(mask.width, mask.height);
    const g = L.getContext('2d');
    g.fillStyle = grad(g);
    g.fillRect(0, 0, L.width, L.height);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(mask, 0, 0);
    const t = target.getContext('2d');
    t.save();
    t.globalCompositeOperation = 'multiply';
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

export function paintBlaugranaSky(w = 2048, h = 1024) {
    const c = canvas(w, h);
    const g = c.getContext('2d');
    const r = rng(10);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#040b2a');
    gr.addColorStop(0.35, '#0c2470');
    gr.addColorStop(0.62, '#5a0a3a');
    gr.addColorStop(0.82, '#7d0c3f');
    gr.addColorStop(1, '#0a0e2a');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    // Broad sky strokes: blue up high, garnet lower down, mixed in between.
    const bands = [
        [0, ['#0b2a7a', '#06184f', '#1d3fa0', BLAU]],
        [0.45, ['#1d3fa0', '#3a1a6e', GRANA, '#0b2a7a']],
        [0.7, [GRANA, '#7d0c3f', '#c0185a', '#4a0a3a']],
    ];
    for (let i = 0; i < 2600; i++) {
        const y = r() * h;
        const x = r() * w;
        const v = y / h + (r() - 0.5) * 0.2;
        const pal = (v > 0.7 ? bands[2] : v > 0.45 ? bands[1] : bands[0])[1];
        const ang = Math.sin(x / w * 6 + y / h * 3) * 0.25 + (r() - 0.5) * 0.3;
        dab(g, r, x, y, 80 + r() * 220, 10 + r() * 26, ang, pal[(r() * pal.length) | 0], 0.12 + r() * 0.3);
    }
    // Floodlight shafts from two towers.
    [[w * 0.12, h * 0.42], [w * 0.88, h * 0.42]].forEach(([fx, fy]) => {
        const glow = g.createRadialGradient(fx, fy, 0, fx, fy, h * 0.35);
        glow.addColorStop(0, 'rgba(255,248,220,.75)');
        glow.addColorStop(0.2, 'rgba(255,240,200,.25)');
        glow.addColorStop(1, 'rgba(255,240,200,0)');
        g.fillStyle = glow;
        g.fillRect(0, 0, w, h);
        for (let k = 0; k < 60; k++) {
            const a = Math.PI / 2 + (fx < w / 2 ? -1 : 1) * (0.2 + r() * 0.9);
            const L = h * (0.3 + r() * 0.5);
            dab(g, r, fx + Math.cos(a) * L / 2, fy + Math.sin(a) * L / 2, L, 4 + r() * 10, a, '#fff3cf', 0.03 + r() * 0.05);
        }
    });
    // Gold sparks and confetti in the air.
    for (let i = 0; i < 260; i++) {
        const x = r() * w;
        const y = r() * h * 0.7;
        dab(g, r, x, y, 4 + r() * 8, 2 + r() * 3, r() * 3, [GOLD, '#ffffff', '#ff5e9a', '#7fb2ff'][(r() * 4) | 0], 0.25 + r() * 0.5);
    }
    return c;
}

// The stand and crowd along the bottom of the stadium, on a transparent layer.
export function paintCrowd(w = 2048, h = 512) {
    const c = canvas(w, h);
    const g = c.getContext('2d');
    const r = rng(22);
    const top = (x) => h * 0.28 + Math.sin(x / w * Math.PI) * -h * 0.08 + Math.sin(x / 90) * 4;
    const mask = maskOf(w, h, (m) => {
        m.beginPath();
        m.moveTo(0, h);
        for (let x = 0; x <= w; x += 16) m.lineTo(x, top(x));
        m.lineTo(w, h);
        m.fill();
    });
    paintInMask(c, mask, r, {
        base: '#0b0f2e', n: 900, len: 70, w: 18, ang: 0, jitter: 0.3,
        pick: (x, y, rr) => ['#101642', '#1a0f3a', '#2a0b33', '#0b1a4a'][(rr() * 4) | 0],
    });
    // Fans as tiny dabs of club colours, lit from above.
    for (let i = 0; i < 5200; i++) {
        const x = r() * w;
        const t = top(x);
        const y = t + 6 + r() * (h - t - 10) * 0.8;
        const lit = 1 - (y - t) / (h - t);
        const col = [BLAU, GRANA, GOLD, '#ffffff', '#3f6bd6', '#d4246b'][(r() * 6) | 0];
        dab(g, r, x, y, 3 + r() * 4, 3 + r() * 3, r() * 3, col, 0.2 + lit * 0.55 * r());
    }
    // Waving flags in stripes.
    for (let i = 0; i < 26; i++) {
        const x = r() * w;
        const y = top(x) + 10 + r() * 50;
        for (let k = 0; k < 6; k++) dab(g, r, x + k * 7, y + Math.sin(k) * 4, 8, 22, 0.15, k % 2 ? GRANA : BLAU, 0.75);
    }
    rim(c, mask, 0, 6, '#fff1c8', 0.6);
    fadeSides(c, 0.08);
    return c;
}

/* ---------------- Messi, back view, both index fingers to the sky ---------------- */

export function paintMessi(w = 600, h = 900) {
    const c = canvas(w, h);
    const r = rng(10);
    const arm = (m, s) => {
        // s = -1 for the left arm, 1 for the right
        const sh = [300 + s * 70, 345];
        const el = [300 + s * 118, 238];
        const ha = [300 + s * 134, 132];
        m.lineWidth = 40;
        m.beginPath();
        m.moveTo(...sh);
        m.lineTo(...el);
        m.stroke();
        m.lineWidth = 31;
        m.beginPath();
        m.moveTo(...el);
        m.lineTo(...ha);
        m.stroke();
        m.beginPath();
        m.ellipse(ha[0], ha[1] - 6, 19, 23, s * 0.12, 0, 7);
        m.fill();
        m.lineWidth = 12;
        m.beginPath();
        m.moveTo(ha[0] - s * 3, ha[1] - 22);
        m.lineTo(ha[0] - s * 6, ha[1] - 62);
        m.stroke();
    };
    const skin = maskOf(w, h, (m) => {
        arm(m, -1);
        arm(m, 1);
        m.fillRect(283, 285, 34, 50);
        m.lineWidth = 34;
        m.beginPath();
        m.moveTo(268, 640);
        m.lineTo(262, 760);
        m.moveTo(332, 640);
        m.lineTo(338, 760);
        m.stroke();
    });
    paintInMask(c, skin, r, {
        base: '#b07a58', n: 700, len: 22, w: 9, ang: (x, y) => (y < 340 ? (x < 300 ? 1.1 : -1.1) : 1.57),
        pick: (x, y, rr) => ['#c48a64', '#9a6646', '#d9a27c', '#87553a'][(rr() * 4) | 0],
    });
    const torso = (m) => {
        m.beginPath();
        m.moveTo(226, 335);
        m.quadraticCurveTo(300, 312, 374, 335);
        m.lineTo(392, 360);
        m.quadraticCurveTo(372, 460, 362, 572);
        m.lineTo(238, 572);
        m.quadraticCurveTo(228, 460, 208, 360);
        m.closePath();
        m.fill();
        // short sleeves over the upper arms
        m.lineWidth = 52;
        m.beginPath();
        m.moveTo(240, 346);
        m.lineTo(207, 296);
        m.moveTo(360, 346);
        m.lineTo(393, 296);
        m.stroke();
    };
    const shirt = maskOf(w, h, torso);
    // Vertical blaugrana stripes, bending a little with the body.
    const stripeAt = (x, y) => Math.abs(Math.floor((x - 300 + 16 + Math.sin(y / 40) * 3) / 32)) % 2 === 0;
    paintInMask(c, shirt, r, {
        under: (g) => {
            for (let y = 280; y < 580; y += 4) {
                for (let x = 180; x < 420; x += 4) {
                    g.fillStyle = stripeAt(x, y) ? '#0a3a9e' : '#a50044';
                    g.fillRect(x, y, 4, 4);
                }
            }
        },
        n: 1600, len: 34, w: 13, ang: 1.57, jitter: 0.25,
        pick: (x, y, rr) => {
            const blue = stripeAt(x, y);
            const p = blue ? ['#0a3a9e', '#0d47b8', '#08307f', '#1a52c4'] : ['#a50044', '#8a0039', '#c0185a', '#7d0c3f'];
            return p[(rr() * 4) | 0];
        },
    });
    // Name and number on the back, in gold.
    const print = maskOf(w, h, (m) => {
        m.textAlign = 'center';
        m.font = '800 32px "Unbounded", "Arial Black", sans-serif';
        m.fillText('MESSI', 300, 400);
        m.font = '800 120px "Unbounded", "Arial Black", sans-serif';
        m.fillText('10', 300, 515);
    });
    paintInMask(c, print, r, {
        base: GOLD, n: 500, len: 10, w: 5, ang: 0.3, jitter: 1.5, box: [200, 360, 400, 530],
        pick: (x, y, rr) => ['#f5cc2a', '#d9a300', '#fff0a0'][(rr() * 3) | 0],
    });
    const shorts = maskOf(w, h, (m) => {
        m.beginPath();
        m.moveTo(238, 566);
        m.lineTo(362, 566);
        m.lineTo(372, 655);
        m.lineTo(306, 662);
        m.lineTo(300, 630);
        m.lineTo(294, 662);
        m.lineTo(228, 655);
        m.closePath();
        m.fill();
    });
    paintInMask(c, shorts, r, {
        base: '#0a2a6b', n: 400, len: 24, w: 10, ang: 1.4,
        pick: (x, y, rr) => ['#0d47b8', '#08307f', '#0a2a6b'][(rr() * 3) | 0],
    });
    const socks = maskOf(w, h, (m) => {
        m.lineWidth = 36;
        m.beginPath();
        m.moveTo(263, 745);
        m.lineTo(258, 845);
        m.moveTo(337, 745);
        m.lineTo(342, 845);
        m.stroke();
    });
    paintInMask(c, socks, r, {
        base: '#0a2a6b', n: 300, len: 16, w: 8, ang: 1.57,
        pick: (x, y, rr) => (y > 760 && y < 778 ? GRANA : ['#0d47b8', '#0a2a6b'][(rr() * 2) | 0]),
    });
    const boots = maskOf(w, h, (m) => {
        m.beginPath();
        m.ellipse(256, 858, 26, 14, -0.1, 0, 7);
        m.ellipse(344, 858, 26, 14, 0.1, 0, 7);
        m.fill();
    });
    paintInMask(c, boots, r, { base: '#e9e4d8', n: 120, len: 12, w: 6, ang: 0, pick: (x, y, rr) => ['#ffffff', GOLD, '#c9c2b0'][(rr() * 3) | 0] });
    // Long hair seen from behind, tied back loosely.
    const hair = maskOf(w, h, (m) => {
        m.beginPath();
        m.ellipse(300, 248, 46, 54, 0, 0, 7);
        m.fill();
        m.beginPath();
        m.moveTo(254, 250);
        m.quadraticCurveTo(248, 300, 262, 336);
        m.quadraticCurveTo(272, 346, 282, 338);
        m.quadraticCurveTo(292, 352, 304, 340);
        m.quadraticCurveTo(318, 350, 326, 338);
        m.quadraticCurveTo(342, 344, 340, 330);
        m.quadraticCurveTo(352, 300, 346, 250);
        m.fill();
    });
    paintInMask(c, hair, r, {
        base: '#24160d', n: 900, len: 30, w: 5, ang: (x) => 1.57 + (x - 300) / 140, jitter: 0.3,
        pick: (x, y, rr) => ['#3a2414', '#1a0f08', '#5a3a22', '#2b1a10'][(rr() * 4) | 0],
    });
    {
        const g = c.getContext('2d');
        g.save();
        g.lineCap = 'round';
        for (let i = 0; i < 70; i++) {
            const x = 262 + r() * 76;
            g.strokeStyle = ['#6b4528', '#4a2e18', '#8a5c34'][(r() * 3) | 0];
            g.globalAlpha = 0.35 + r() * 0.4;
            g.lineWidth = 0.8 + r() * 1.4;
            g.beginPath();
            g.moveTo(300 + (x - 300) * 0.6, 200 + r() * 20);
            g.quadraticCurveTo(x + (r() - 0.5) * 10, 280, x + (r() - 0.5) * 8, 320 + r() * 26);
            g.stroke();
        }
        g.restore();
    }
    // Body mask for light and shade.
    const body = maskOf(w, h, (m) => {
        [skin, shirt, shorts, socks, boots, hair].forEach((k) => m.drawImage(k, 0, 0));
    });
    shade(c, body, (g) => {
        const gr = g.createLinearGradient(140, 0, 460, 0);
        gr.addColorStop(0, '#ffffff');
        gr.addColorStop(0.55, '#d8d0e0');
        gr.addColorStop(1, '#6a5a80');
        return gr;
    });
    rim(c, body, 3, 3, '#ffe9b8', 0.55);
    rim(c, body, -2, 2, '#7fb2ff', 0.3);
    return c;
}

/* ---------------- Itachi: red moon, ink clouds, cloaked figure on a roof ---------------- */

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
