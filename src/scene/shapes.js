// Target shapes for the particle field. Every generator returns exactly N points:
//   pos  (x, y, z) where the point rests,
//   col  (r, g, b) its colour and brightness (the field is drawn additively),
//   flow (x, y, z) a segment the point travels along, centred on pos (0 = still),
//   part an id the page can highlight (a cluster, a pipeline stage, a company), or -1.
// Shapes are seeded, so the same page always draws the same picture.

const hex = (h, k = 1) => [((h >> 16) & 255) / 255 * k, ((h >> 8) & 255) / 255 * k, (h & 255) / 255 * k];

export const COLORS = {
    genai: 0x6d8bff,
    reco: 0x34d399,
    forecast: 0xf5a524,
    mmm: 0xc084fc,
    research: 0x94a3b8,
    accent: 0x5b7cff,
    light: 0x8ea2ff,
    white: 0xe8ebf3,
    amber: 0xf5a524,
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

function gauss(r) {
    const u = Math.max(r(), 1e-6);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}

function make(N, seed) {
    const r = rng(seed);
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const flow = new Float32Array(N * 3);
    const part = new Float32Array(N).fill(-1);
    let i = 0;
    const b = {
        r,
        N,
        k: N / 6000,
        n: (c) => Math.max(1, Math.round(c * (N / 6000))),
        get count() { return i; },
        left: () => N - i,
        add(x, y, z, c, f, p = -1) {
            if (i >= N) return false;
            pos.set([x, y, z], i * 3);
            col.set(c, i * 3);
            if (f) flow.set(f, i * 3);
            part[i] = p;
            i += 1;
            return true;
        },
        // Scatter what is left as faint dust in a wide shell, so no point is ever idle.
        dust(c = hex(COLORS.accent, 0.16), radius = 5) {
            while (i < N) {
                const t = r() * Math.PI * 2;
                const u = r() * 2 - 1;
                const rad = radius * (0.45 + 0.55 * Math.cbrt(r()));
                const s = Math.sqrt(1 - u * u);
                b.add(Math.cos(t) * s * rad, u * rad * 0.7, Math.sin(t) * s * rad - 1.5, c.map((v) => v * (0.5 + r() * 0.8)));
            }
            return { pos, col, flow, part };
        },
    };
    return b;
}

// Points evenly along a segment, with a little jitter.
function line(b, a, c, n0, color, jitter = 0.012, p = -1) {
    const n = Math.max(2, b.n(n0));
    for (let k = 0; k < n; k += 1) {
        const t = (k + b.r()) / n;
        b.add(
            a[0] + (c[0] - a[0]) * t + gauss(b.r) * jitter,
            a[1] + (c[1] - a[1]) * t + gauss(b.r) * jitter,
            a[2] + (c[2] - a[2]) * t + gauss(b.r) * jitter,
            color, null, p,
        );
    }
}

// Points that stream along a segment (the shader moves them from a to c, over and over).
function stream(b, a, c, n0, color, p = -1) {
    const n = b.n(n0);
    const mid = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
    const d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    for (let k = 0; k < n; k += 1) b.add(mid[0], mid[1], mid[2], color, d, p);
}

function blob(b, center, n0, sigma, color, p = -1) {
    const n = b.n(n0);
    for (let k = 0; k < n; k += 1) {
        b.add(center[0] + gauss(b.r) * sigma, center[1] + gauss(b.r) * sigma, center[2] + gauss(b.r) * sigma, color.map((v) => v * (0.75 + b.r() * 0.5)), null, p);
    }
}

// ---- 0 · Intro noise ---------------------------------------------------------------------

export function noise(N) {
    const b = make(N, 11);
    while (b.left()) {
        const rad = 0.4 + Math.pow(b.r(), 0.6) * 3.2;
        const t = b.r() * Math.PI * 2;
        const z = gauss(b.r) * 0.6;
        const c = hex(b.r() < 0.2 ? COLORS.light : COLORS.accent, 0.35 + b.r() * 0.5);
        b.add(Math.cos(t) * rad, Math.sin(t) * rad * 0.62, z, c);
    }
    return b.dust();
}

// ---- 1 · The name, sampled from text drawn on a hidden canvas --------------------------

export function name(N, { narrow = false, font = 'Space Grotesk' } = {}) {
    const b = make(N, 21);
    const lines = narrow ? ['ADARSH', 'NAIR'] : ['ADARSH NAIR'];
    const W = narrow ? 640 : 1400;
    const H = narrow ? 380 : 220;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${narrow ? 150 : 168}px "${font}", "Inter", sans-serif`;
    lines.forEach((l, k) => ctx.fillText(l, W / 2, H / (lines.length * 2) * (2 * k + 1) + 6));
    const data = ctx.getImageData(0, 0, W, H).data;
    const hits = [];
    for (let y = 0; y < H; y += 3) {
        for (let x = 0; x < W; x += 3) if (data[(y * W + x) * 4 + 3] > 128) hits.push(x, y);
    }
    const worldW = narrow ? 3.3 : 6.2;
    // On phones the view is centred on the clusters, which sit a little right of 0.
    const ox = narrow ? 0.55 : 0;
    const scale = worldW / W;
    const keep = Math.floor(N * 0.86);
    const total = hits.length / 2;
    for (let k = 0; k < keep && total; k += 1) {
        const h = Math.floor(b.r() * total) * 2;
        const x = ox + (hits[h] - W / 2) * scale + gauss(b.r) * 0.006;
        const y = -(hits[h + 1] - H / 2) * scale + gauss(b.r) * 0.006;
        b.add(x, y, gauss(b.r) * 0.04, hex(b.r() < 0.25 ? COLORS.light : COLORS.white, 0.45 + b.r() * 0.35));
    }
    return b.dust(hex(COLORS.accent, 0.12));
}

// ---- 2 · Embedding clusters (hero) -------------------------------------------------------

export const CLUSTERS = [
    { id: 'genai', color: COLORS.genai, at: [-1.45, 0.6, 0.35], section: 'ai' },
    { id: 'reco', color: COLORS.reco, at: [1.35, 0.68, -0.3], section: 'work' },
    { id: 'forecast', color: COLORS.forecast, at: [-1.1, -0.72, -0.2], section: 'work' },
    { id: 'mmm', color: COLORS.mmm, at: [1.15, -0.66, 0.45], section: 'work' },
    { id: 'research', color: COLORS.research, at: [2.6, -0.05, -0.7], section: 'credentials' },
];

export function clusters(N, groups) {
    const b = make(N, 31);
    const total = Math.floor(N * 0.88);
    const weights = CLUSTERS.map((c) => (groups.find((g) => g.id === c.id)?.points.length || 1) + 2);
    const sum = weights.reduce((a, c) => a + c, 0);
    CLUSTERS.forEach((c, gi) => {
        const n = Math.floor(total * weights[gi] / sum);
        const subs = Math.max(2, groups.find((g) => g.id === c.id)?.points.length || 2);
        const r = rng(100 + gi);
        const centers = Array.from({ length: subs }, () => [c.at[0] + gauss(r) * 0.2, c.at[1] + gauss(r) * 0.16, c.at[2] + gauss(r) * 0.2]);
        for (let k = 0; k < n; k += 1) {
            const s = centers[k % subs];
            const core = b.r() < 0.7;
            const sig = core ? 0.07 : 0.2;
            const br = core ? 0.7 + b.r() * 0.5 : 0.35 + b.r() * 0.3;
            b.add(s[0] + gauss(b.r) * sig, s[1] + gauss(b.r) * sig, s[2] + gauss(b.r) * sig, hex(c.color, br), null, gi);
        }
    });
    return b.dust(hex(COLORS.accent, 0.14));
}

// ---- 3 · Neural network (About) ------------------------------------------------------------

export function network(N) {
    const b = make(N, 41);
    const layers = [5, 8, 8, 6, 3];
    const nodes = layers.map((n, li) => Array.from({ length: n }, (_, k) => [
        -1.8 + li * 0.9,
        (k - (n - 1) / 2) * (n > 6 ? 0.42 : 0.52),
        (li % 2 ? 0.15 : -0.15),
    ]));
    const path = [1, 3, 5, 2, 1];
    // Edges: faint static points everywhere, bright streams on one path through the net.
    for (let li = 0; li < layers.length - 1; li += 1) {
        nodes[li].forEach((a, ai) => nodes[li + 1].forEach((c, ci) => {
            const hot = ai === path[li] && ci === path[li + 1];
            const warm = !hot && (ai + ci + li) % 5 === 0;
            line(b, a, c, 8, hex(COLORS.accent, hot ? 0.6 : 0.28), 0.006);
            if (hot) stream(b, a, c, 26, hex(COLORS.light, 1.1), 1);
            else if (warm) stream(b, a, c, 5, hex(COLORS.light, 0.7), -1);
        }));
    }
    nodes.forEach((layer, li) => layer.forEach((n, k) => {
        const hot = k === path[li];
        blob(b, n, 46, hot ? 0.035 : 0.03, hex(hot ? COLORS.white : COLORS.light, hot ? 1.0 : 0.65), hot ? 1 : 0);
    }));
    return b.dust();
}

// ---- 4 · RAG and an agent loop (GenAI) ----------------------------------------------------
// Parts: 0 documents → vector store, 1 agent loop and tools, 2 the model, 3 evaluation ring.

export function rag(N) {
    const b = make(N, 51);
    const store = [-0.2, -0.15, 0];
    // Documents: six sheets on the left, each an outline with text lines.
    for (let d = 0; d < 6; d += 1) {
        const cx = -2.45 + (d % 2) * 0.55;
        const cy = 0.95 - Math.floor(d / 2) * 0.62;
        const cz = (d % 3) * 0.2 - 0.2;
        const w = 0.36;
        const h = 0.46;
        const c = hex(COLORS.white, 0.5);
        line(b, [cx - w / 2, cy - h / 2, cz], [cx + w / 2, cy - h / 2, cz], 14, c, 0.003, 0);
        line(b, [cx - w / 2, cy + h / 2, cz], [cx + w / 2, cy + h / 2, cz], 14, c, 0.003, 0);
        line(b, [cx - w / 2, cy - h / 2, cz], [cx - w / 2, cy + h / 2, cz], 18, c, 0.003, 0);
        line(b, [cx + w / 2, cy - h / 2, cz], [cx + w / 2, cy + h / 2, cz], 18, c, 0.003, 0);
        for (let t = 0; t < 4; t += 1) line(b, [cx - w / 2 + 0.05, cy + h / 2 - 0.1 - t * 0.09, cz], [cx + w / 2 - 0.08 - (t % 2) * 0.08, cy + h / 2 - 0.1 - t * 0.09, cz], 8, hex(COLORS.light, 0.35), 0.003, 0);
        // Chunks falling from the sheet into the store.
        stream(b, [cx + w / 2, cy, cz], [store[0] - 0.5, store[1] + 0.3, store[2]], 14, hex(COLORS.light, 0.85), 0);
    }
    // Vector store: a cylinder of rings.
    for (let ring = 0; ring < 7; ring += 1) {
        const y = store[1] - 0.7 + ring * 0.23;
        for (let k = 0; k < b.n(64); k += 1) {
            const t = (k / b.n(64)) * Math.PI * 2;
            b.add(store[0] + Math.cos(t) * 0.55, y, store[2] + Math.sin(t) * 0.55, hex(ring === 3 ? COLORS.light : COLORS.accent, ring === 0 || ring === 6 ? 0.8 : 0.45), null, 0);
        }
    }
    blob(b, store, 260, 0.2, hex(COLORS.genai, 0.55), 0);
    // The agent: a ring with four tools on it, a query beam back to the store.
    const agent = [1.75, 0.1, 0.2];
    for (let k = 0; k < b.n(220); k += 1) {
        const t = (k / b.n(220)) * Math.PI * 2;
        b.add(agent[0] + Math.cos(t) * 0.62, agent[1] + Math.sin(t) * 0.62, agent[2], hex(COLORS.light, 0.5), null, 1);
    }
    for (let k = 0; k < 4; k += 1) {
        const t = (k / 4) * Math.PI * 2 + 0.4;
        const tool = [agent[0] + Math.cos(t) * 0.62, agent[1] + Math.sin(t) * 0.62, agent[2]];
        blob(b, tool, 50, 0.04, hex(COLORS.white, 0.9), 1);
        const t2 = t + Math.PI / 2;
        stream(b, tool, [agent[0] + Math.cos(t2) * 0.62, agent[1] + Math.sin(t2) * 0.62, agent[2]], 12, hex(COLORS.white, 0.9), 1);
    }
    stream(b, [agent[0] - 0.62, agent[1], agent[2]], [store[0] + 0.55, store[1] + 0.1, store[2]], 70, hex(COLORS.amber, 0.9), 0);
    line(b, [agent[0] - 0.62, agent[1], agent[2]], [store[0] + 0.55, store[1] + 0.1, store[2]], 40, hex(COLORS.amber, 0.3), 0.004, 0);
    // The model: a dense core in the middle of the loop.
    blob(b, agent, 320, 0.12, hex(COLORS.genai, 0.85), 2);
    // Evaluation: a wide ring around everything, with checks travelling round it.
    for (let k = 0; k < b.n(360); k += 1) {
        const t = (k / b.n(360)) * Math.PI * 2;
        b.add(0 + Math.cos(t) * 2.9, -0.05 + Math.sin(t) * 1.75, -0.6, hex(COLORS.reco, 0.28), null, 3);
    }
    for (let k = 0; k < 8; k += 1) {
        const t = (k / 8) * Math.PI * 2;
        const t2 = t + 0.5;
        stream(b, [Math.cos(t) * 2.9, -0.05 + Math.sin(t) * 1.75, -0.6], [Math.cos(t2) * 2.9, -0.05 + Math.sin(t2) * 1.75, -0.6], 10, hex(COLORS.reco, 0.9), 3);
    }
    return b.dust();
}

// ---- 5 · Pipeline tube (Case studies) ----------------------------------------------------
// Parts 0–4 are the stage nodes, in order.

export const TUBE = { from: -2.6, to: 2.6, stages: 5 };

export function tube(N) {
    const b = make(N, 61);
    const R = 0.3;
    const len = TUBE.to - TUBE.from;
    for (let k = 0; k < b.n(1500); k += 1) {
        const x = TUBE.from + b.r() * len;
        const t = b.r() * Math.PI * 2;
        b.add(x, Math.cos(t) * R, Math.sin(t) * R, hex(COLORS.accent, 0.32 + b.r() * 0.2));
    }
    for (let s = 0; s < TUBE.stages; s += 1) {
        const x = TUBE.from + 0.5 + s * ((len - 1) / (TUBE.stages - 1));
        for (let k = 0; k < b.n(120); k += 1) {
            const t = (k / b.n(120)) * Math.PI * 2;
            b.add(x, Math.cos(t) * R * 1.6, Math.sin(t) * R * 1.6, hex(COLORS.light, 0.7), null, s);
        }
        blob(b, [x, 0, 0], 70, 0.06, hex(COLORS.white, 0.85), s);
    }
    // Packets: many points streaming the length of the tube.
    for (let k = 0; k < b.n(520); k += 1) {
        const y = gauss(b.r) * 0.08;
        const z = gauss(b.r) * 0.08;
        b.add(0, y, z, hex(k % 9 === 0 ? COLORS.amber : COLORS.light, 0.95), [len, 0, 0]);
    }
    return b.dust();
}

// ---- 6 · Git graph (Experience) ------------------------------------------------------------
// Parts: 0 MAQ Software, 1 Kvantum, 2 Yum!

export function git(N) {
    const b = make(N, 71);
    const main = [[-2.6, -0.35, 0], [2.4, -0.35, 0]];
    line(b, main[0], main[1], 700, hex(COLORS.accent, 0.45), 0.01);
    stream(b, main[0], main[1], 180, hex(COLORS.light, 0.9));
    // The Kvantum branch leaves main, runs above it in depth, and merges back (the acquisition).
    const br = [[-1.5, -0.35, 0], [-1.0, 0.45, 0.35], [0.3, 0.45, 0.35], [0.8, -0.35, 0]];
    for (let s = 0; s < br.length - 1; s += 1) {
        line(b, br[s], br[s + 1], 220, hex(COLORS.reco, 0.45), 0.01, 1);
        stream(b, br[s], br[s + 1], 40, hex(COLORS.reco, 0.95), 1);
    }
    const commits = [
        { at: [-2.2, -0.35, 0], p: 0, c: COLORS.research },
        { at: [-1.5, -0.35, 0], p: 0, c: COLORS.research },
        { at: [-0.75, 0.45, 0.35], p: 1, c: COLORS.reco },
        { at: [-0.05, 0.45, 0.35], p: 1, c: COLORS.reco },
        { at: [0.8, -0.35, 0], p: 2, c: COLORS.genai },
        { at: [1.45, -0.35, 0], p: 2, c: COLORS.genai },
        { at: [2.1, -0.35, 0], p: 2, c: COLORS.white },
    ];
    commits.forEach((c, k) => blob(b, c.at, k === commits.length - 1 ? 240 : 120, k === commits.length - 1 ? 0.07 : 0.045, hex(c.c, 1), c.p));
    // A halo for HEAD.
    for (let k = 0; k < b.n(160); k += 1) {
        const t = (k / b.n(160)) * Math.PI * 2;
        b.add(2.1 + Math.cos(t) * 0.22, -0.35 + Math.sin(t) * 0.22, 0, hex(COLORS.white, 0.5), null, 2);
    }
    return b.dust();
}

// ---- 7 · Voronoi cells and a planned path (Research), lying flat ------------------------

export function voronoi(N) {
    const b = make(N, 81);
    const r = rng(7);
    const W = 5.2;
    const D = 3.2;
    const seeds = Array.from({ length: 26 }, () => [(r() - 0.5) * W, (r() - 0.5) * D]);
    let tries = 0;
    let edges = 0;
    while (edges < b.n(2400) && tries < 400000) {
        tries += 1;
        const x = (b.r() - 0.5) * W;
        const z = (b.r() - 0.5) * D;
        let d1 = 1e9;
        let d2 = 1e9;
        for (const s of seeds) {
            const d = Math.hypot(s[0] - x, s[1] - z);
            if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
        }
        if (d2 - d1 < 0.018) {
            b.add(x, 0, z, hex(COLORS.light, 0.32 + b.r() * 0.2));
            edges += 1;
        }
    }
    seeds.forEach((s) => blob(b, [s[0], 0.02, s[1]], 12, 0.018, hex(COLORS.research, 0.8)));
    // The path from start to goal: amber, drawn and streamed.
    const path = [[-2.4, -1.3], [-1.6, -0.7], [-0.9, -0.85], [-0.2, -0.1], [0.6, 0.05], [1.3, 0.7], [2.3, 1.2]];
    for (let k = 0; k < path.length - 1; k += 1) {
        const a = [path[k][0], 0.03, path[k][1]];
        const c = [path[k + 1][0], 0.03, path[k + 1][1]];
        line(b, a, c, 80, hex(COLORS.amber, 0.7), 0.006, 0);
        stream(b, a, c, 30, hex(COLORS.amber, 1.1), 0);
    }
    blob(b, [path[0][0], 0.05, path[0][1]], 80, 0.04, hex(COLORS.white, 1), 0);
    blob(b, [path[path.length - 1][0], 0.05, path[path.length - 1][1]], 80, 0.04, hex(COLORS.amber, 1.2), 0);
    return b.dust();
}

// ---- 8 · A ring of screens (Built) --------------------------------------------------------

export function gallery(N) {
    const b = make(N, 91);
    const R = 2.6;
    for (let s = 0; s < 6; s += 1) {
        const a = (s / 6) * Math.PI * 2;
        const cx = Math.sin(a) * R;
        const cz = Math.cos(a) * R - 1.2;
        const w = 1.3;
        const h = 0.82;
        const ux = Math.cos(a);
        const uz = -Math.sin(a);
        const corner = (sx, sy) => [cx + ux * w / 2 * sx, sy * h / 2, cz + uz * w / 2 * sx];
        const c = hex(COLORS.light, 0.55);
        line(b, corner(-1, -1), corner(1, -1), 60, c, 0.004, s);
        line(b, corner(-1, 1), corner(1, 1), 60, c, 0.004, s);
        line(b, corner(-1, -1), corner(-1, 1), 40, c, 0.004, s);
        line(b, corner(1, -1), corner(1, 1), 40, c, 0.004, s);
        for (let k = 0; k < b.n(160); k += 1) {
            const sx = b.r() * 2 - 1;
            const sy = b.r() * 2 - 1;
            const p = corner(sx, sy);
            b.add(p[0], p[1], p[2], hex(COLORS.accent, 0.14), null, s);
        }
    }
    return b.dust(hex(COLORS.accent, 0.12), 6);
}

// ---- 9 · Converge (Contact) ---------------------------------------------------------------

export function converge(N) {
    const b = make(N, 101);
    const core = Math.floor(N * 0.55);
    for (let k = 0; k < core; k += 1) {
        const s = 0.02 + Math.pow(b.r(), 3) * 0.12;
        b.add(gauss(b.r) * s, gauss(b.r) * s, gauss(b.r) * s, hex(b.r() < 0.5 ? COLORS.white : COLORS.light, 0.5 + b.r() * 0.4));
    }
    // Points still falling in from far away.
    for (let k = 0; k < Math.floor(N * 0.12); k += 1) {
        const t = b.r() * Math.PI * 2;
        const u = b.r() * 2 - 1;
        const s = Math.sqrt(1 - u * u);
        const d = 2.2 + b.r() * 2;
        const end = [Math.cos(t) * s * d, u * d * 0.6, Math.sin(t) * s * d];
        b.add(end[0] / 2, end[1] / 2, end[2] / 2, hex(COLORS.light, 0.6), [-end[0], -end[1], -end[2]]);
    }
    while (b.left()) {
        const t = b.r() * Math.PI * 2;
        const d = 0.5 + Math.pow(b.r(), 0.7) * 2.4;
        b.add(Math.cos(t) * d, Math.sin(t) * d * 0.55, gauss(b.r) * 0.3, hex(COLORS.accent, 0.12 + b.r() * 0.1));
    }
    return b.dust();
}
