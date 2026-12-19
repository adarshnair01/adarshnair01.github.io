// Ori, the page's mascot: a paper plane folded from one sheet of coral paper, with a little face.
// It flies after the cursor (staying a little to one side), wanders when you stop, lands in the
// corner and dozes when nothing has moved for a while, and chats in a speech bubble with lines
// that follow the chapter you are reading. Grab it and throw it: the world drops into slow motion
// while it glides, loops and bumps off the edges, then it picks itself up and flies on.
import { gsap } from 'gsap';

const INK = '#2b2748';
const PAPER = { l: '#ffab94', m: '#ff8e74', d: '#ef6a52', back: '#fff4e8' };

const SVG = `
<svg viewBox="0 0 200 120" class="ori-svg" aria-hidden="true">
  <defs>
    <filter id="oriLift" x="-30%" y="-40%" width="160%" height="180%"><feDropShadow dx="0" dy="6" stdDeviation="4" flood-color="${INK}" flood-opacity=".2"/></filter>
  </defs>
  <g class="o-bank">
    <g class="o-turn">
      <g class="o-plane" filter="url(#oriLift)">
        <polygon points="192,58 22,14 78,58" fill="${PAPER.l}"/>
        <polygon points="192,58 78,58 96,52" fill="${PAPER.m}"/>
        <polygon class="o-keel" points="192,60 64,62 46,84" fill="${PAPER.d}"/>
        <polygon class="o-wing" points="192,60 14,96 76,64" fill="${PAPER.m}"/>
        <path d="M192 58L40 30M192 60L56 74M192 59L70 60" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" fill="none"/>
        <g class="o-face">
          <g class="o-eyes">
            <g class="o-eye"><circle cx="146" cy="68" r="4.6" fill="${INK}"/><circle cx="147.6" cy="66.4" r="1.6" fill="#fff"/></g>
            <g class="o-eye"><circle cx="162" cy="66" r="4.2" fill="${INK}"/><circle cx="163.4" cy="64.6" r="1.5" fill="#fff"/></g>
          </g>
          <g class="o-shut" opacity="0">
            <path d="M141.5 68Q146 72 150.5 68M158 66Q162 70 166 66" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
          </g>
          <ellipse cx="138" cy="76" rx="5" ry="3" fill="#ff6f94" opacity=".55"/>
          <path class="o-smile" d="M151 76Q155 80 159 76" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
          <ellipse class="o-open" cx="155" cy="78" rx="3.6" ry="3.4" fill="${INK}" opacity="0"/>
        </g>
      </g>
    </g>
  </g>
</svg>`;

// Things Ori says. Chapter lines stick to what the page itself shows.
const LINES = {
    any: [
        'Folded from one sheet. No glue, no tape.',
        'Psst. Keep scrolling, it gets better.',
        'Grab me and throw me. I dare you.',
        'Off the clock means no meetings. My favourite.',
        'Look, no engine!',
        'I am mostly paper and opinions.',
        'Follow me, I know this page by heart.',
    ],
    hero: ['Hi! I am Ori, a paper plane with opinions.', 'This is the personal side. Less work, more fun.'],
    journey: ['Kannur roots, Bengaluru now. Quite the route.', 'Six cities called home, plus Kannur roots.', 'Tap a city and the map jumps there.'],
    tech: ['Type something. Watch it turn into tokens.', 'Words in, tokens out. Try it!'],
    chess: ['Fancy a game? The bot plays for Adarsh.', 'I would play, but paper cannot hold a knight.'],
    anime: ['Shh. A moon and crows. Itachi territory.', 'Very dramatic chapter. I approve.'],
    messi: ['Number 10. You know who.', 'Keep it up! Do not let the ball drop.'],
    badminton: ['Shuttles fly too. I am faster. Probably.'],
    travel: ['More stories on Wander Notes, the travel blog.', 'Trips! I am basically a tiny airline.'],
    end: ['Back on the clock already? I will wait here.', 'Thanks for flying with me!'],
    poke: ['Hey, that tickles!', 'Again! Again!', 'Loop-de-loop!'],
    grab: ['Ooh, where are we going?', 'Gentle! I crease easily.', 'Up we go!'],
    throw: ['Slooow mooo...', 'Wheeeee!', 'Look at me gooo...'],
    bump: ['Oof!', 'Ow, the edge!', 'Who put a wall there?'],
    wake: ['Oh! I was not sleeping. Just resting my folds.', 'I am up, I am up.'],
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;

export function createMascot(el, { reduce = false, phone = false, status } = {}) {
    el.innerHTML = SVG;
    const svg = el.querySelector('svg');
    const q = (s) => svg.querySelector(s);
    const bank = q('.o-bank'), turn = q('.o-turn'), plane = q('.o-plane'), wing = q('.o-wing');
    const eyes = q('.o-eyes'), shut = q('.o-shut'), smile = q('.o-smile'), open = q('.o-open');
    gsap.set([bank, turn, plane], { svgOrigin: '110 60' });
    gsap.set(wing, { svgOrigin: '100 62' });

    const SIZE = phone ? 84 : 128;
    el.style.width = `${SIZE}px`;
    el.style.height = `${SIZE * 0.6}px`;

    const make = (cls, html = '') => {
        const d = document.createElement('div');
        d.className = cls;
        d.setAttribute('aria-hidden', 'true');
        d.innerHTML = html;
        return d;
    };
    const zz = make('tock-z', '<span>z</span><span>z</span><span>Z</span>');
    const bubble = make('ori-say', '<span></span>');
    const vignette = make('ori-vignette');
    const trailBox = make('ori-trail', '<svg><polyline/></svg>');
    el.before(trailBox, vignette);
    el.after(zz, bubble);
    const btext = bubble.firstChild;
    const trailLine = trailBox.querySelector('polyline');

    const perchAt = () => ({ x: innerWidth - SIZE * (phone ? 0.62 : 0.75), y: innerHeight - SIZE * (phone ? 0.6 : 0.45) });
    const pos = { ...perchAt() }, vel = { x: 0, y: 0 };
    const ptr = { x: innerWidth / 2, y: innerHeight / 2, seen: false, at: performance.now() };
    let state = 'awake', mode = 'perched', facing = -1, side = -1, ang = 8, busy = false;
    let chapter = null, tour = [], tourAt = performance.now() + 9000, visitUntil = 0;
    let ts = 1, slowAt = -1e9, thrownAt = 0, bumpAt = 0, loopDir = 1;
    const held = { on: false, id: 0, x: 0, y: 0, dx: 0, dy: 0, at: 0, moved: 0, samples: [] };
    const trail = [];
    const setStatus = (k, v) => { if (status) status.dataset[k] = v; };
    setStatus('state', 'awake');
    setStatus('slowmo', '0');

    // Speech.
    let sayTimer = 0, typeTimer = 0, talkTimer = 0, nextTalk = performance.now() + 2500, lastSaid = 0;
    const talk = (on) => {
        gsap.to(open, { opacity: on ? 1 : 0, duration: 0.12 });
        gsap.to(smile, { opacity: on ? 0 : 1, duration: 0.12 });
    };
    const say = (text) => {
        if (!text) return;
        clearTimeout(sayTimer);
        clearTimeout(talkTimer);
        clearInterval(typeTimer);
        lastSaid = performance.now();
        nextTalk = lastSaid + (phone ? 14000 : 9000) + Math.random() * 6000;
        setStatus('say', text);
        bubble.classList.add('on');
        if (reduce) btext.textContent = text;
        else {
            let n = 0;
            btext.textContent = '';
            typeTimer = setInterval(() => {
                btext.textContent = text.slice(0, ++n);
                if (n >= text.length) clearInterval(typeTimer);
            }, 24);
            gsap.fromTo(btext, { scale: 0.6 }, { scale: 1, duration: 0.45, ease: 'back.out(2.5)' });
        }
        talk(true);
        talkTimer = setTimeout(() => talk(false), Math.min(1500, text.length * 32));
        sayTimer = setTimeout(() => bubble.classList.remove('on'), 2400 + text.length * 45);
    };

    const sleep = (on) => {
        state = on ? 'sleep' : 'awake';
        setStatus('state', state);
        gsap.to(eyes, { opacity: on ? 0 : 1, duration: 0.2 });
        gsap.to(shut, { opacity: on ? 1 : 0, duration: 0.2 });
        zz.classList.toggle('on', on);
        if (on) bubble.classList.remove('on');
    };
    const wake = () => {
        ptr.at = performance.now();
        if (state !== 'sleep') return;
        sleep(false);
        if (Math.random() < 0.6) say(pick(LINES.wake));
    };
    const hit = (x, y) => Math.hypot(x - pos.x, y - pos.y) < SIZE * 0.6;

    addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'touch') {
            ptr.x = e.clientX;
            ptr.y = e.clientY;
            ptr.seen = true;
        }
        wake();
        const on = !held.on && hit(e.clientX, e.clientY) && state === 'awake';
        if (on !== (status?.dataset.wave === '1')) setStatus('wave', on ? '1' : '0');
        if (on && performance.now() - lastSaid > 7000) say('Hi! Grab me.');
    }, { passive: true });
    addEventListener('scroll', () => {
        ptr.at = Math.max(ptr.at, performance.now() - 4000);
        if (state === 'sleep' && phone) wake();
    }, { passive: true });
    addEventListener('pointerdown', (e) => {
        if (el.contains(e.target)) return;
        const wasAsleep = state === 'sleep';
        wake();
        if (phone && !reduce && !wasAsleep && !held.on) {
            // Tap elsewhere: fly over for a look, then go home.
            tour = [{ x: e.clientX + (e.clientX > innerWidth / 2 ? -70 : 70), y: Math.max(80, e.clientY - 70) }];
            visitUntil = performance.now() + 3500;
            mode = 'tour';
        }
    });

    // Pick up and throw.
    el.addEventListener('pointerdown', (e) => {
        if (busy) return;
        e.preventDefault();
        wake();
        el.setPointerCapture?.(e.pointerId);
        Object.assign(held, { on: true, id: e.pointerId, x: e.clientX, y: e.clientY, dx: pos.x - e.clientX, dy: pos.y - e.clientY, at: performance.now(), moved: 0, samples: [] });
        held.samples.push([performance.now(), e.clientX, e.clientY]);
        mode = 'held';
        el.classList.add('held');
        setStatus('held', '1');
        if (!reduce) gsap.to(plane, { scale: 1.15, duration: 0.25, ease: 'back.out(3)' });
    });
    el.addEventListener('pointermove', (e) => {
        if (!held.on || e.pointerId !== held.id) return;
        held.moved += Math.hypot(e.clientX - held.x, e.clientY - held.y);
        held.x = e.clientX;
        held.y = e.clientY;
        const now = performance.now();
        held.samples.push([now, e.clientX, e.clientY]);
        while (held.samples.length > 2 && now - held.samples[0][0] > 160) held.samples.shift();
        if (held.moved > 30 && !held.spoke) { held.spoke = true; say(pick(LINES.grab)); }
    });
    const release = (e) => {
        if (!held.on || e.pointerId !== held.id) return;
        held.on = false;
        held.spoke = false;
        el.classList.remove('held');
        setStatus('held', '0');
        if (!reduce) gsap.to(plane, { scale: 1, duration: 0.3 });
        const now = performance.now();
        if (held.moved < 8 && now - held.at < 350) { mode = 'free'; loop(); return; }
        // Throw speed from the last ~120 ms of movement (or the last two samples if events were sparse).
        let s = held.samples.filter((p) => now - p[0] < 120);
        if (s.length < 2 && now - held.samples[held.samples.length - 1][0] < 150) s = held.samples.slice(-2);
        const a = s[0], b = s[s.length - 1];
        let vx = 0, vy = 0;
        if (a && b && b[0] - a[0] > 8) {
            vx = ((b[1] - a[1]) / (b[0] - a[0])) * 1000;
            vy = ((b[2] - a[2]) / (b[0] - a[0])) * 1000;
        }
        const sp = Math.hypot(vx, vy), cap = 2800;
        if (sp > cap) { vx *= cap / sp; vy *= cap / sp; }
        ptr.at = now;
        if (sp < 180 || reduce) { mode = reduce ? 'landing' : 'free'; vel.x = vx * 0.3; vel.y = vy * 0.3; return; }
        vel.x = vx;
        vel.y = vy;
        mode = 'thrown';
        thrownAt = now;
        loopDir = vx >= 0 ? 1 : -1;
        face(loopDir);
        slowAt = now;
        setStatus('thrown', String((+status?.dataset.thrown || 0) + 1));
        say(pick(LINES.throw));
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);

    const loop = () => {
        if (busy) return;
        busy = true;
        setStatus('flips', String((+status?.dataset.flips || 0) + 1));
        say(pick(LINES.poke));
        if (reduce) { busy = false; return; }
        if (mode === 'perched') mode = 'free';
        gsap.timeline({ onComplete: () => { busy = false; } })
            .to(bank, { rotation: `-=${360 * facing}`, duration: 0.9, ease: 'power2.inOut' })
            .to(pos, { y: `-=${SIZE * 0.9}`, duration: 0.45, ease: 'power2.out' }, 0)
            .to(pos, { y: `+=${SIZE * 0.9}`, duration: 0.45, ease: 'power2.in' }, 0.45);
    };

    const face = (dir) => {
        if (dir === facing) return;
        facing = dir;
        ang = wrap(ang + 180);
        gsap.to(turn, { scaleX: dir, duration: reduce ? 0 : 0.25, ease: 'power2.inOut' });
    };
    gsap.set(turn, { scaleX: facing });

    const mx = SIZE * 0.5, my = SIZE * 0.35;
    const clampX = (x) => Math.min(innerWidth - mx, Math.max(mx, x));
    const clampY = (y) => Math.min(innerHeight - my, Math.max(my + 10, y));
    const newTour = () => {
        tour = [];
        for (let i = 0; i < 3; i++) tour.push({ x: innerWidth * (0.15 + Math.random() * 0.7), y: innerHeight * (0.12 + Math.random() * 0.45) });
    };

    let last = performance.now(), blinkAt = last + 2000, running = true, landedAt = 0;
    const tick = (now) => {
        if (!running) return;
        const rdt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const t = now / 1000;
        const idle = now - ptr.at;

        // Slow motion: hold at a quarter speed, then ease back to normal.
        const since = (now - slowAt) / 1000;
        const target = reduce ? 1 : since < 0.55 ? 0.25 : since < 1.9 ? 0.25 + 0.75 * gsap.parseEase('power2.inOut')((since - 0.55) / 1.35) : 1;
        if (target !== ts) {
            ts = target;
            gsap.globalTimeline.timeScale(ts);
            setStatus('slowmo', ts < 0.98 ? '1' : '0');
        }
        const dt = rdt * ts;
        vignette.style.opacity = String((1 - ts) / 0.75);
        vignette.style.setProperty('--x', `${pos.x}px`);
        vignette.style.setProperty('--y', `${pos.y}px`);

        // Decide where to go.
        let goal = null;
        if (mode === 'held') {
            const hx = held.x + held.dx * 0.6, hy = held.y + held.dy * 0.6;
            const k = Math.min(1, rdt * 16);
            const nvx = (hx - pos.x) * k / Math.max(rdt, 0.001), nvy = (hy - pos.y) * k / Math.max(rdt, 0.001);
            vel.x += (nvx - vel.x) * 0.5;
            vel.y += (nvy - vel.y) * 0.5;
            pos.x += (hx - pos.x) * k;
            pos.y += (hy - pos.y) * k;
        } else if (mode === 'thrown') {
            // Paper-plane glide: gravity, drag, and lift that curls the path upward (loops when fast).
            const sp = Math.hypot(vel.x, vel.y);
            const w = -loopDir * Math.min(3.4, sp / 620) * dt;
            const c = Math.cos(w), s = Math.sin(w);
            const nx = vel.x * c - vel.y * s, ny = vel.x * s + vel.y * c;
            vel.x = nx * (1 - 0.55 * dt);
            vel.y = ny * (1 - 0.55 * dt) + 720 * dt;
            pos.x += vel.x * dt;
            pos.y += vel.y * dt;
            let bumped = false;
            if (pos.x < mx) { pos.x = mx; vel.x = Math.abs(vel.x) * 0.45; bumped = true; }
            if (pos.x > innerWidth - mx) { pos.x = innerWidth - mx; vel.x = -Math.abs(vel.x) * 0.45; bumped = true; }
            if (pos.y < my) { pos.y = my; vel.y = Math.abs(vel.y) * 0.45; bumped = true; }
            if (pos.y > innerHeight - my) { pos.y = innerHeight - my; vel.y = -Math.abs(vel.y) * 0.5; vel.x *= 0.8; bumped = true; }
            if (bumped && now - bumpAt > 700) {
                bumpAt = now;
                gsap.fromTo(plane, { scaleX: 0.78, scaleY: 1.2 }, { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.35)' });
                if (Math.random() < 0.7) say(pick(LINES.bump));
            }
            if (now - thrownAt > 1400 && Math.hypot(vel.x, vel.y) < 320) { mode = 'free'; ptr.at = now; }
        } else if (reduce) {
            mode = 'perched';
        } else if (!phone) {
            if (busy) goal = null;
            else if (ptr.seen && idle < 6500 && Math.hypot(ptr.x - pos.x, ptr.y - pos.y) < SIZE * 0.75) {
                mode = 'free';
                goal = { x: pos.x, y: pos.y };
            } else if (idle < 2600 && ptr.seen) {
                mode = 'free';
                if (Math.abs(ptr.x - pos.x) > SIZE * 1.4) side = pos.x < ptr.x ? -1 : 1;
                if (ptr.x + side * 150 < SIZE || ptr.x + side * 150 > innerWidth - SIZE) side = -side;
                goal = { x: ptr.x + side * 150, y: ptr.y - 60 };
            } else if (idle < 6500 && ptr.seen) {
                mode = 'free';
                goal = { x: ptr.x + Math.cos(t * 0.8) * 180, y: ptr.y - 50 + Math.sin(t * 1.3) * 70 };
            } else if (mode !== 'perched') {
                mode = 'landing';
                goal = perchAt();
            }
        } else {
            if (mode === 'free') mode = 'landing';
            if (mode === 'perched' && state === 'awake' && now > tourAt) { newTour(); mode = 'tour'; }
            if (mode === 'tour') {
                if (!tour.length || (visitUntil && now > visitUntil && tour.length === 1)) { tour = []; visitUntil = 0; mode = 'landing'; }
                else goal = tour[0];
            }
            if (mode === 'landing') goal = perchAt();
        }
        if (goal) {
            goal.x = clampX(goal.x);
            goal.y = clampY(goal.y);
        }

        if (mode === 'perched') {
            const p = perchAt();
            pos.x += (p.x - pos.x) * Math.min(1, dt * 8);
            pos.y += (p.y - pos.y) * Math.min(1, dt * 8);
            vel.x = vel.y = 0;
            if (state === 'awake' && !phone && !reduce && idle > 6500 && now - landedAt > 600) sleep(true);
        } else if (goal && !busy) {
            const dx = goal.x - pos.x, dy = goal.y - pos.y, d = Math.hypot(dx, dy);
            const sp = Math.min(phone ? 400 : 640, d * 3.2);
            const k = Math.min(1, dt * 3.2);
            vel.x += ((d ? (dx / d) * sp : 0) - vel.x) * k;
            vel.y += ((d ? (dy / d) * sp : 0) - vel.y) * k;
            pos.x += vel.x * dt;
            pos.y += vel.y * dt;
            if (mode === 'tour' && d < 30 && !(visitUntil && tour.length === 1)) tour.shift();
            if (mode === 'landing' && d < 6) {
                mode = 'perched';
                landedAt = now;
                tourAt = now + 15000 + Math.random() * 8000;
                if (!phone && !reduce) sleep(true);
            }
        }

        // Heading: the nose follows the velocity. Thrown planes keep their side so loops read as loops.
        const sp = Math.hypot(vel.x, vel.y);
        const free = mode !== 'thrown' && mode !== 'held';
        if (free) {
            if (vel.x > 80) face(1);
            else if (vel.x < -80) face(-1);
            else if (mode !== 'perched' && ptr.seen && Math.abs(ptr.x - pos.x) > 50 && state === 'awake' && sp < 60) face(ptr.x > pos.x ? 1 : -1);
        } else if (mode === 'held' && Math.abs(vel.x) > 250) face(vel.x > 0 ? 1 : -1);
        // Rotation of the (possibly mirrored) plane so its nose points along the velocity.
        let want;
        if (mode === 'perched') want = 10 * facing;
        else if (sp > 40) {
            const th = (Math.atan2(vel.y, vel.x) * 180) / Math.PI;
            want = facing > 0 ? th : wrap(th + 180);
            if (free) want = Math.max(-35, Math.min(35, want));
        } else want = Math.sin(t * 1.7) * 4;
        const turnErr = wrap(want - ang);
        ang = wrap(ang + turnErr * Math.min(1, (mode === 'thrown' ? 10 : 6) * rdt));
        if (!busy) gsap.set(bank, { rotation: ang });
        const flying = mode !== 'perched';
        const bob = flying && !reduce && mode !== 'thrown' && mode !== 'held' ? Math.sin(t * 2.6) * 4 : 0;
        const breathe = !flying && !reduce ? Math.sin(t * (state === 'sleep' ? 1.4 : 2.4)) * 1.2 : 0;
        gsap.set(plane, { y: bob + breathe });
        // Roll: the wing tips and shows its cream underside in hard turns.
        const roll = reduce ? 1 : Math.cos(t * 3.1) * 0.12 + 0.88 - Math.min(0.9, Math.abs(turnErr) / 40);
        gsap.set(wing, { scaleY: roll });
        wing.setAttribute('fill', roll < 0.2 ? PAPER.back : PAPER.m);

        el.style.transform = `translate3d(${pos.x - SIZE / 2}px,${pos.y - SIZE * 0.3}px,0)`;
        zz.style.transform = `translate3d(${pos.x - SIZE * 0.1}px,${pos.y - SIZE * 0.45}px,0)`;
        if (bubble.classList.contains('on')) {
            const bw = bubble.offsetWidth, bh = bubble.offsetHeight;
            const bx = Math.min(innerWidth - bw - 10, Math.max(10, pos.x - bw / 2));
            const above = pos.y - SIZE * 0.34 - bh - 12 > 8;
            const by = above ? pos.y - SIZE * 0.34 - bh - 12 : pos.y + SIZE * 0.34 + 12;
            bubble.style.transform = `translate3d(${bx}px,${by}px,0)`;
            bubble.style.setProperty('--tx', `${Math.max(14, Math.min(bw - 14, pos.x - bx))}px`);
            bubble.classList.toggle('below', !above);
        }

        // Contrail from the tail: longer and denser in slow motion.
        if (!reduce) {
            const r = (ang * Math.PI) / 180;
            const tx = pos.x - Math.cos(r) * facing * SIZE * 0.42, ty = pos.y - Math.sin(r) * facing * SIZE * 0.42;
            if (flying && sp > 60) trail.push([tx, ty]);
            else if (trail.length) trail.shift();
            const max = ts < 0.98 ? 70 : 22;
            while (trail.length > max) trail.shift();
            trailLine.setAttribute('points', trail.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '));
            trailBox.style.opacity = ts < 0.98 ? '0.9' : '0.45';
        }

        // Look at the cursor; blink.
        const lx = Math.max(-1, Math.min(1, (ptr.x - pos.x) / 400)), ly = Math.max(-1, Math.min(1, (ptr.y - pos.y) / 400));
        setStatus('look', `${lx.toFixed(2)},${ly.toFixed(2)}`);
        let lid = 1;
        if (state === 'awake' && now > blinkAt) {
            const k = (now - blinkAt) / 130;
            lid = k < 1 ? 1 - Math.sin(k * Math.PI) * 0.9 : 1;
            if (k >= 1) blinkAt = now + 2000 + Math.random() * 3000;
        }
        gsap.set(eyes, { x: lx * facing * 1.8, y: ly * 1.4, scaleY: lid, svgOrigin: '154 67' });

        // Chatter.
        if (state === 'awake' && now > nextTalk && !document.hidden && mode !== 'held') {
            const pool = chapter && LINES[chapter] && Math.random() < 0.6 ? LINES[chapter] : LINES.any;
            say(pick(pool));
        }
        requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', () => {
        const was = running;
        running = !document.hidden;
        if (!running) gsap.globalTimeline.timeScale(1);
        if (running && !was) { last = performance.now(); requestAnimationFrame(tick); }
    });
    addEventListener('resize', () => { if (mode === 'perched') Object.assign(pos, perchAt()); });

    return {
        // Called when the reader reaches a new chapter.
        setChapter(name) {
            name = name || null;
            if (name === chapter) return;
            chapter = name;
            setStatus('prop', name || '');
            if (name && LINES[name] && state === 'awake' && performance.now() - lastSaid > 2500) {
                setTimeout(() => { if (chapter === name) say(LINES[name][0]); }, 500);
            }
        },
        loop,
        say,
    };
}
