// A small 2D physics playground on a canvas: labelled bubbles drop in, bounce off each other
// and the walls, and can be grabbed and thrown. Bubbles marked `home` are pulled gently
// toward the "Me" bubble, so the family always drifts back together.
export function createPlayground(canvas, items, { reduce = false, font = 'Fredoka, Inter, sans-serif' } = {}) {
    const g = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    const B = items.map((it, i) => ({ ...it, x: 0, y: 0, vx: 0, vy: 0, r: 40, i }));
    const me = B.find((b) => b.me);
    const size = () => {
        const r = canvas.getBoundingClientRect();
        dpr = Math.min(2, devicePixelRatio || 1);
        W = r.width;
        H = r.height;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        const base = Math.max(30, Math.min(64, W / 15));
        B.forEach((b) => (b.r = base * (b.size || 1)));
    };
    const place = () => {
        B.forEach((b, i) => {
            b.x = b.r + ((i * 0.618 * W) % Math.max(1, W - 2 * b.r));
            b.y = reduce ? H - b.r - (i % 3) * b.r * 2 : -b.r * (1 + i * 1.4);
            b.vx = 0;
            b.vy = 0;
        });
    };
    size();
    place();

    let drag = null, running = false, last = 0, started = false;
    const hit = (x, y) => B.slice().reverse().find((b) => Math.hypot(x - b.x, y - b.y) < b.r);
    const at = (e) => {
        const r = canvas.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
    };
    canvas.addEventListener('pointerdown', (e) => {
        const [x, y] = at(e);
        const b = hit(x, y);
        if (!b) return;
        e.preventDefault();
        canvas.setPointerCapture(e.pointerId);
        drag = { b, ox: x - b.x, oy: y - b.y, px: x, py: y, t: performance.now() };
        canvas.dataset.dragging = b.label;
    });
    canvas.addEventListener('pointermove', (e) => {
        const [x, y] = at(e);
        canvas.style.cursor = drag ? 'grabbing' : hit(x, y) ? 'grab' : '';
        if (!drag) return;
        const now = performance.now(), dt = Math.max(1, now - drag.t) / 1000;
        drag.b.vx = (x - drag.px) / dt;
        drag.b.vy = (y - drag.py) / dt;
        drag.b.x = x - drag.ox;
        drag.b.y = y - drag.oy;
        drag.px = x;
        drag.py = y;
        drag.t = now;
    });
    const drop = () => {
        drag = null;
        delete canvas.dataset.dragging;
    };
    canvas.addEventListener('pointerup', drop);
    canvas.addEventListener('pointercancel', drop);

    const step = (dt) => {
        const G = 1800;
        B.forEach((b) => {
            if (drag && drag.b === b) return;
            b.vy += G * dt;
            if (b.home && me && me !== b) {
                const dx = me.x - b.x, dy = me.y - b.y, d = Math.hypot(dx, dy) || 1;
                if (d > (b.r + me.r) * 1.15) {
                    b.vx += (dx / d) * 260 * dt;
                    b.vy += (dy / d) * 120 * dt;
                }
            }
            b.vx *= 0.995;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.6; }
            if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.6; }
            if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy) * 0.45; b.vx *= 0.9; }
            if (b.y < -H) b.vy = Math.abs(b.vy);
        });
        // Push overlapping bubbles apart (a few passes keeps stacks stable).
        for (let pass = 0; pass < 3; pass++) {
            for (let i = 0; i < B.length; i++) {
                for (let j = i + 1; j < B.length; j++) {
                    const a = B[i], c = B[j];
                    const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = a.r + c.r;
                    if (d >= min) continue;
                    const nx = dx / d, ny = dy / d, push = (min - d) / 2;
                    const fa = drag && drag.b === a ? 0 : 1, fc = drag && drag.b === c ? 0 : 1;
                    const k = fa + fc || 1;
                    a.x -= nx * push * 2 * (fa / k); a.y -= ny * push * 2 * (fa / k);
                    c.x += nx * push * 2 * (fc / k); c.y += ny * push * 2 * (fc / k);
                    const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
                    if (rv < 0) {
                        const imp = -rv * 0.7;
                        if (fa) { a.vx -= nx * imp * (fa / k); a.vy -= ny * imp * (fa / k); }
                        if (fc) { c.vx += nx * imp * (fc / k); c.vy += ny * imp * (fc / k); }
                    }
                }
            }
        }
    };
    const draw = () => {
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, W, H);
        B.forEach((b) => {
            g.fillStyle = 'rgba(43,39,72,0.08)';
            g.beginPath();
            g.ellipse(b.x, H - 3, b.r * 0.8 * Math.max(0.3, 1 - (H - b.y) / H), b.r * 0.12, 0, 0, 7);
            g.fill();
            g.fillStyle = b.color;
            g.beginPath();
            g.arc(b.x, b.y, b.r, 0, 7);
            g.fill();
            g.lineWidth = 2.5;
            g.strokeStyle = '#2b2748';
            g.stroke();
            g.fillStyle = b.ink || '#2b2748';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            const fs = Math.max(12, Math.min(b.r * 0.42, (b.r * 1.7) / Math.max(4, b.label.length) * 1.7));
            g.font = `600 ${fs}px ${font}`;
            g.fillText(b.label, b.x, b.y + 1);
        });
    };
    const loop = (now) => {
        if (!running) return;
        const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
        last = now;
        for (let s = 0; s < 2; s++) step(dt / 2);
        draw();
        requestAnimationFrame(loop);
    };
    addEventListener('resize', () => { size(); draw(); });
    new IntersectionObserver(([e]) => {
        if (e.isIntersecting) {
            if (!started) { started = true; place(); }
            if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
        } else running = false;
    }, { threshold: 0.2 }).observe(canvas);
    draw();
    return { shake() { B.forEach((b) => { b.vy -= 900 + Math.random() * 600; b.vx += (Math.random() - 0.5) * 900; }); } };
}
