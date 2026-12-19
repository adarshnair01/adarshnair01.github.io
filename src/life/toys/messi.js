// Messi: the illustration opens out of a narrow window as you scroll in, the figure moves
// a little faster than the stadium, and a ball sits on top for keep-ups: touch it to kick.
import { gsap } from 'gsap';

export function initMessi(root, { reduce = false } = {}) {
    const frame = root.querySelector('.frame');
    if (!reduce) {
        gsap.fromTo(frame, { clipPath: 'inset(18% 30% 18% 30% round 24px)' }, {
            clipPath: 'inset(0% 0% 0% 0% round 24px)', ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top 95%', end: 'top 25%', scrub: true },
        });
        gsap.fromTo(root.querySelector('.fig'), { yPercent: 14 }, {
            yPercent: -2, ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
        });
        gsap.fromTo(root.querySelector('.bg'), { scale: 1.12 }, {
            scale: 1, ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
        });
    }

    // Keep-ups.
    const cv = root.querySelector('canvas');
    const g = cv.getContext('2d');
    const out = root.querySelector('.ups'), bestEl = root.querySelector('.best');
    let W = 0, H = 0, R = 20, dpr = 1;
    const b = { x: 0, y: 0, vx: 0, vy: 0, a: 0 };
    let ups = 0, best = 0, running = false, last = 0;
    try {
        best = +localStorage.getItem('life-keepups') || 0;
    } catch {
        best = 0;
    }
    bestEl.textContent = best;
    const size = () => {
        const r = cv.getBoundingClientRect();
        dpr = Math.min(2, devicePixelRatio || 1);
        W = r.width;
        H = r.height;
        cv.width = W * dpr;
        cv.height = H * dpr;
        R = Math.max(14, Math.min(W, H) * 0.045);
        if (!b.x) {
            b.x = W * 0.78;
            b.y = H - R;
        }
    };
    const drawBall = () => {
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, W, H);
        // Shadow on the ground shrinks as the ball rises.
        const h = Math.min(1, (H - R - b.y) / (H * 0.8));
        g.fillStyle = `rgba(0,0,0,${0.35 - h * 0.25})`;
        g.beginPath();
        g.ellipse(b.x, H - 4, R * (1 - h * 0.5), R * 0.22 * (1 - h * 0.5), 0, 0, 7);
        g.fill();
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.a);
        g.fillStyle = '#fff';
        g.strokeStyle = '#111';
        g.lineWidth = Math.max(2, R * 0.1);
        g.beginPath();
        g.arc(0, 0, R, 0, 7);
        g.fill();
        g.stroke();
        g.fillStyle = '#111';
        g.beginPath();
        for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
            g.lineTo(Math.cos(a) * R * 0.38, Math.sin(a) * R * 0.38);
        }
        g.fill();
        g.restore();
    };
    const step = (t) => {
        if (!running) return;
        const dt = Math.min(0.033, (t - last) / 1000 || 0.016);
        last = t;
        const G = H * 2.6;
        b.vy += G * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += (b.vx / R) * dt;
        if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * 0.7; }
        if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx) * 0.7; }
        if (b.y > H - R) {
            b.y = H - R;
            if (b.vy > 120 && ups) {
                ups = 0;
                out.textContent = 0;
            }
            b.vy = -b.vy * 0.35;
            if (Math.abs(b.vy) < 60) b.vy = 0;
            b.vx *= 0.92;
        }
        drawBall();
        requestAnimationFrame(step);
    };
    const kick = (px) => {
        b.vy = -H * (1.55 + Math.random() * 0.25);
        b.vx = ((b.x - px) / R) * W * 0.35 + (Math.random() - 0.5) * W * 0.1;
        ups++;
        out.textContent = ups;
        if (ups > best) {
            best = ups;
            bestEl.textContent = best;
            try {
                localStorage.setItem('life-keepups', best);
            } catch {
                /* storage can be unavailable */
            }
        }
        if (!reduce) gsap.fromTo(out, { scale: 1.35 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
    };
    const near = (e, k) => {
        const r = cv.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        return Math.hypot(x - b.x, y - b.y) < R * k ? [x, y] : null;
    };
    cv.addEventListener('pointerdown', (e) => {
        const p = near(e, 2.2);
        if (p) kick(p[0], Math.max(p[1], b.y + R * 0.5));
    });
    // With a mouse you can also just swipe through the ball while it falls.
    cv.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || b.vy < 0) return;
        const p = near(e, 1.15);
        if (p && b.y < H - R * 1.5) kick(p[0], b.y + R);
    });
    root.kick = () => kick(b.x + (Math.random() - 0.5) * R, b.y + R);

    size();
    drawBall();
    addEventListener('resize', () => { size(); drawBall(); });
    new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !running) {
            running = true;
            last = performance.now();
            requestAnimationFrame(step);
        } else if (!e.isIntersecting) running = false;
    }).observe(cv);
}
