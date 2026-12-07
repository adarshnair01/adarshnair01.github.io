import { useEffect, useRef, useState } from "react";

// Crisp manga ink-ring cursor follower with comic star/slash burst on click.
// Runs on a single canvas so pointer movement never triggers React re-renders.

const BURST_COLORS = ['#e62429', '#ffbe0b', '#00c2ff', '#111115'];

const useFancyCursorEnabled = () => {
    const query = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
    const [enabled, setEnabled] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
    useEffect(() => {
        const mql = window.matchMedia(query);
        const onChange = () => setEnabled(mql.matches);
        mql.addEventListener('change', onChange);
        return () => mql.removeEventListener('change', onChange);
    }, []);
    return enabled;
};

const MouseFollower = () => {
    const enabled = useFancyCursorEnabled();
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!enabled) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let w = 0, h = 0, raf = 0;
        const mouse = { x: -100, y: -100, gx: -100, gy: -100, down: false };
        let particles = [];

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth; h = window.innerHeight;
            canvas.width = w * dpr; canvas.height = h * dpr;
            canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const onMove = (e) => {
            mouse.x = e.clientX; mouse.y = e.clientY;
            if (Math.random() > 0.84) {
                particles.push({
                    x: e.clientX,
                    y: e.clientY,
                    vx: (Math.random() - 0.5) * 0.6,
                    vy: (Math.random() - 0.5) * 0.6,
                    life: 1,
                    decay: 0.035,
                    r: Math.random() * 2.2 + 1,
                    color: Math.random() > 0.5 ? '#111115' : '#e62429',
                    type: 'dot',
                });
            }
        };

        const onDown = (e) => {
            mouse.down = true;
            // Comic impact burst: sharp spikes + ink diamonds
            for (let i = 0; i < 10; i++) {
                const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.25;
                const speed = Math.random() * 2.5 + 2.2;
                particles.push({
                    x: e.clientX,
                    y: e.clientY,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1,
                    decay: 0.04,
                    r: Math.random() * 4 + 3,
                    angle,
                    color: BURST_COLORS[i % BURST_COLORS.length],
                    type: i % 2 === 0 ? 'slash' : 'diamond',
                });
            }
        };
        const onUp = () => { mouse.down = false; };

        const draw = () => {
            ctx.clearRect(0, 0, w, h);

            mouse.gx += (mouse.x - mouse.gx) * 0.35;
            mouse.gy += (mouse.y - mouse.gy) * 0.35;

            if (mouse.gx > -50) {
                const radius = mouse.down ? 16 : 11;
                ctx.save();
                ctx.strokeStyle = mouse.down ? '#e62429' : 'rgba(17, 17, 21, 0.5)';
                ctx.lineWidth = mouse.down ? 2.5 : 1.5;
                ctx.beginPath();
                ctx.arc(mouse.gx, mouse.gy, radius, 0, Math.PI * 2);
                ctx.stroke();

                // Tiny ink crosshair ticks
                if (mouse.down) {
                    ctx.beginPath();
                    ctx.moveTo(mouse.gx - radius - 4, mouse.gy);
                    ctx.lineTo(mouse.gx - radius + 2, mouse.gy);
                    ctx.moveTo(mouse.gx + radius - 2, mouse.gy);
                    ctx.lineTo(mouse.gx + radius + 4, mouse.gy);
                    ctx.stroke();
                }
                ctx.restore();
            }

            particles = particles.filter((p) => p.life > 0);
            if (particles.length > 75) particles.splice(0, particles.length - 75);

            for (const p of particles) {
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.93;
                p.vy *= 0.93;
                p.life -= p.decay;

                ctx.save();
                ctx.globalAlpha = Math.max(p.life, 0);
                ctx.fillStyle = p.color;
                ctx.strokeStyle = p.color;

                if (p.type === 'slash') {
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.angle);
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(-p.r * 1.4, 0);
                    ctx.lineTo(p.r * 1.4, 0);
                    ctx.stroke();
                } else if (p.type === 'diamond') {
                    ctx.translate(p.x, p.y);
                    ctx.rotate(Math.PI / 4);
                    ctx.fillRect(-p.r * 0.5, -p.r * 0.5, p.r, p.r);
                } else {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            }

            raf = requestAnimationFrame(draw);
        };

        resize();
        window.addEventListener('resize', resize);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mousedown', onDown);
        window.addEventListener('mouseup', onUp);
        raf = requestAnimationFrame(draw);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mousedown', onDown);
            window.removeEventListener('mouseup', onUp);
        };
    }, [enabled]);

    if (!enabled) return null;
    return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[300]" aria-hidden="true" />;
};

export default MouseFollower;
