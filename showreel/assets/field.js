// The site's particle field, drawn on a 2D canvas for video. Every frame is a pure
// function of time: a list of keyframes says which shape the points hold and when they
// move to the next one. Shared by the showreel and the vertical cut.
(function () {
    function rng(seed) {
        let a = seed >>> 0;
        return function () {
            a = (a + 0x6d2b79f5) >>> 0;
            let t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function gauss(r) {
        return Math.sqrt(-2 * Math.log(Math.max(r(), 1e-6))) * Math.cos(2 * Math.PI * r());
    }
    const C = {
        genai: [109, 139, 255], reco: [52, 211, 153], forecast: [245, 165, 36], mmm: [192, 132, 252],
        research: [148, 163, 184], accent: [91, 124, 255], light: [142, 162, 255], white: [232, 235, 243], amber: [245, 165, 36],
    };
    const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    // A shape is { x, y, c (colour), a (alpha), fx, fy (flow segment) } per point.
    function shapeOf(N, fill) {
        const s = { x: new Float32Array(N), y: new Float32Array(N), a: new Float32Array(N), c: new Array(N), fx: new Float32Array(N), fy: new Float32Array(N) };
        let i = 0;
        const add = (x, y, c, a, fx = 0, fy = 0) => {
            if (i >= N) return;
            s.x[i] = x; s.y[i] = y; s.c[i] = c; s.a[i] = a; s.fx[i] = fx; s.fy[i] = fy;
            i += 1;
        };
        fill(add, () => N - i);
        return s;
    }

    window.Field = function Field(canvas, { W, H, N = 2600, keys, nameLines = ['ADARSH NAIR'], nameWidth = 0.78, scale = 1, cy = 0.46 }) {
        const ctx = canvas.getContext('2d');
        canvas.width = W;
        canvas.height = H;
        const cx = W / 2;
        const midY = H * cy;
        const S = scale * Math.min(W, H * 1.78) / 1920;
        const r = rng(7);
        const rand = new Float32Array(N);
        for (let i = 0; i < N; i += 1) rand[i] = r();
        const dust = (add, left, c = C.accent, a = 0.25) => {
            while (left() > 0) add(cx + (r() - 0.5) * W * 1.1, H / 2 + (r() - 0.5) * H * 1.1, c, a * (0.4 + r()));
        };

        const shapes = {};
        shapes.noise = shapeOf(N, (add, left) => {
            while (left() > 0) {
                const t = r() * Math.PI * 2;
                const d = 40 + Math.pow(r(), 0.6) * 520 * S;
                add(cx + Math.cos(t) * d * 1.5, midY + Math.sin(t) * d * 0.8, r() < 0.2 ? C.light : C.accent, 0.4 + r() * 0.5);
            }
        });
        shapes.name = shapeOf(N, (add, left) => {
            const cw = 1400;
            const ch = nameLines.length * 220;
            const cv = document.createElement('canvas');
            cv.width = cw; cv.height = ch;
            const g = cv.getContext('2d');
            g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
            g.font = `700 ${nameLines.length > 1 ? 200 : 170}px "Space Grotesk"`;
            nameLines.forEach((l, k) => g.fillText(l, cw / 2, 110 + k * 220));
            const d = g.getImageData(0, 0, cw, ch).data;
            const hits = [];
            for (let y = 0; y < ch; y += 3) for (let x = 0; x < cw; x += 3) if (d[(y * cw + x) * 4 + 3] > 128) hits.push(x, y);
            let minX = cw; let maxX = 0;
            for (let k = 0; k < hits.length; k += 2) { minX = Math.min(minX, hits[k]); maxX = Math.max(maxX, hits[k]); }
            const sc = (W * nameWidth) / (maxX - minX);
            const n = Math.floor(N * 0.88);
            for (let k = 0; k < n; k += 1) {
                const h = Math.floor(r() * (hits.length / 2)) * 2;
                add(cx + (hits[h] - (minX + maxX) / 2) * sc, midY + (hits[h + 1] - ch / 2) * sc, r() < 0.25 ? C.light : C.white, 0.55 + r() * 0.4);
            }
            dust(add, left, C.accent, 0.15);
        });
        const groups = [[C.genai, -1.45, 0.62], [C.reco, 1.35, 0.7], [C.forecast, -1.1, -0.72], [C.mmm, 1.15, -0.66], [C.research, 2.6, -0.05]];
        shapes.clusters = shapeOf(N, (add, left) => {
            const n = Math.floor(N * 0.85);
            const u = 300 * S;
            for (let k = 0; k < n; k += 1) {
                const g = groups[k % 5];
                const sub = (k * 7) % 4;
                const ox = Math.cos(sub * 1.9) * 0.22;
                const oy = Math.sin(sub * 2.3) * 0.16;
                const core = r() < 0.7;
                const sig = core ? 0.07 : 0.2;
                add(cx + (g[1] - 0.55 + ox + gauss(r) * sig) * u, midY - (g[2] + oy + gauss(r) * sig) * u, g[0], core ? 0.75 : 0.4);
            }
            dust(add, left, C.accent, 0.14);
        });
        shapes.pipeline = shapeOf(N, (add, left) => {
            const x0 = cx - 700 * S; const x1 = cx + 700 * S; const y = midY + 140 * S;
            for (let k = 0; k < N * 0.3; k += 1) { const t = r(); const a = r() * Math.PI * 2; add(x0 + (x1 - x0) * t, y + Math.cos(a) * 34 * S, C.accent, 0.3 + r() * 0.2); }
            for (let s = 0; s < 5; s += 1) {
                const x = x0 + 80 * S + s * ((x1 - x0 - 160 * S) / 4);
                for (let k = 0; k < N * 0.05; k += 1) { const a = r() * Math.PI * 2; add(x + Math.cos(a) * 54 * S, y + Math.sin(a) * 54 * S, C.light, 0.7); }
            }
            for (let k = 0; k < N * 0.2; k += 1) add(cx, y + gauss(r) * 9 * S, k % 9 === 0 ? C.amber : C.light, 0.95, (x1 - x0), 0);
            dust(add, left, C.accent, 0.12);
        });
        shapes.towers = shapeOf(N, (add, left) => {
            const xs = [cx - 360 * S, cx + 360 * S];
            const top = midY - 260 * S; const bot = midY + 300 * S;
            xs.forEach((x, i) => {
                for (let k = 0; k < N * 0.22; k += 1) add(x + gauss(r) * 34 * S, top + r() * (bot - top), i ? C.reco : C.genai, 0.5 + r() * 0.4);
            });
            for (let k = 0; k < N * 0.25; k += 1) {
                const y = top + 60 * S + r() * (bot - top - 120 * S);
                add(cx, y, C.white, 0.85, (xs[1] - xs[0]) * (k % 2 ? 1 : -1), 0);
            }
            dust(add, left, C.accent, 0.12);
        });
        shapes.dust = shapeOf(N, (add, left) => dust(add, left, C.accent, 0.22));
        shapes.converge = shapeOf(N, (add, left) => {
            for (let k = 0; k < N * 0.55; k += 1) { const s = (2 + Math.pow(r(), 3) * 26) * S; add(cx + gauss(r) * s, midY + gauss(r) * s, r() < 0.5 ? C.white : C.light, 0.6 + r() * 0.4); }
            while (left() > 0) { const t = r() * Math.PI * 2; const d = (90 + Math.pow(r(), 0.7) * 600) * S; add(cx + Math.cos(t) * d, midY + Math.sin(t) * d * 0.55, C.accent, 0.12 + r() * 0.12); }
        });

        // keys: [[time, shape, morphSeconds], ...] sorted by time.
        function state(t) {
            let k = 0;
            while (k + 1 < keys.length && keys[k + 1][0] <= t) k += 1;
            const cur = keys[k];
            const prev = keys[Math.max(0, k - 1)];
            const m = k === 0 ? 1 : (t - cur[0]) / cur[2];
            return { from: shapes[prev[1]], to: shapes[cur[1]], m };
        }

        function render(t) {
            ctx.clearRect(0, 0, W, H);
            const { from, to, m } = state(t);
            const swirl = t < 2.2 ? 1 - ease(t / 2.2) : 0;
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < N; i += 1) {
                const mi = ease(Math.min(1, Math.max(0, m * 1.35 - rand[i] * 0.35)));
                let fx = from.x[i]; let fy = from.y[i];
                if (swirl > 0 && from === shapes.noise) {
                    const dx = fx - cx; const dy = fy - midY;
                    const a = swirl * (t * 0.9 + 140 / (40 + Math.hypot(dx, dy) / S));
                    fx = cx + dx * Math.cos(a) - dy * Math.sin(a);
                    fy = midY + dx * Math.sin(a) + dy * Math.cos(a);
                }
                const bend = Math.sin(mi * Math.PI) * 60 * S;
                let x = fx + (to.x[i] - fx) * mi + Math.sin(rand[i] * 41) * bend;
                let y = fy + (to.y[i] - fy) * mi + Math.cos(rand[i] * 23) * bend;
                const flx = from.fx[i] + (to.fx[i] - from.fx[i]) * mi;
                const fly = from.fy[i] + (to.fy[i] - from.fy[i]) * mi;
                if (flx || fly) { const ph = ((t * 0.22 + rand[i] * 7.31) % 1) - 0.5; x += flx * ph; y += fly * ph; }
                x += Math.sin(t * 0.6 + rand[i] * 30) * 2.5 * S;
                y += Math.cos(t * 0.5 + rand[i] * 17) * 2.5 * S;
                const c = mi < 0.5 ? from.c[i] : to.c[i];
                const a = from.a[i] + (to.a[i] - from.a[i]) * mi;
                ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(a * 0.12).toFixed(3)})`;
                ctx.beginPath(); ctx.arc(x, y, 5 * S * (0.7 + rand[i] * 0.6), 0, 6.283); ctx.fill();
                ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
                ctx.fillRect(x - 1.3 * S, y - 1.3 * S, 2.6 * S, 2.6 * S);
            }
            ctx.globalCompositeOperation = 'source-over';
        }
        return render;
    };

    // Mount a field on a canvas, wait for the display font, and follow the seek clock.
    window.mountField = function mountField(id, opts) {
        window.__hf = window.__hf || {};
        window.__hf.buildReady = window.__hf.buildReady || {};
        let render = null;
        let last = 0;
        const ready = document.fonts.load('700 170px "Space Grotesk"').then(() => {
            render = window.Field(document.getElementById(id), opts);
            render(last);
        });
        window.__hf.buildReady[id] = ready;
        window.addEventListener('hf-seek', (e) => {
            last = e.detail.time;
            if (render) render(last);
            else e.detail.waitUntil(ready.then(() => render(last)));
        });
    };
})();
