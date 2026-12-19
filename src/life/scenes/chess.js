// Chess: a 3D board where visitors play a full game against the "Adarsh" bot.
// chess.js keeps the rules; the bot thinks in a Web Worker (../chess/engine.worker.js).
import { Chess } from 'chess.js';
import { CHESS_LINES } from '../../data/life.js';

const KEY = 'life-chess-v1';
const SZ = 0.6;
const pick = (a) => a[(Math.random() * a.length) | 0];

// Lathe profiles: [radius, height] pairs from the base up.
const PROFILES = {
    p: [[0, 0], [0.17, 0], [0.17, 0.04], [0.12, 0.07], [0.08, 0.1], [0.055, 0.2], [0.1, 0.22], [0.06, 0.245], [0.09, 0.29], [0.08, 0.34], [0.04, 0.375], [0, 0.385]],
    r: [[0, 0], [0.19, 0], [0.19, 0.05], [0.14, 0.08], [0.115, 0.12], [0.1, 0.34], [0.145, 0.36], [0.145, 0.45], [0.09, 0.45], [0.09, 0.42], [0, 0.42]],
    b: [[0, 0], [0.18, 0], [0.18, 0.05], [0.13, 0.08], [0.08, 0.14], [0.06, 0.34], [0.11, 0.36], [0.06, 0.385], [0.1, 0.45], [0.09, 0.52], [0.04, 0.57], [0.03, 0.6], [0, 0.61]],
    q: [[0, 0], [0.2, 0], [0.2, 0.05], [0.15, 0.08], [0.09, 0.16], [0.065, 0.44], [0.13, 0.48], [0.1, 0.51], [0.15, 0.6], [0.09, 0.6], [0.06, 0.64], [0, 0.665]],
    k: [[0, 0], [0.2, 0], [0.2, 0.05], [0.15, 0.08], [0.09, 0.16], [0.07, 0.48], [0.13, 0.51], [0.1, 0.54], [0.14, 0.62], [0, 0.63]],
    n: [[0, 0], [0.18, 0], [0.18, 0.05], [0.13, 0.08], [0.11, 0.12], [0, 0.12]],
};

export function buildChess(ctx, g) {
    const { T, gsap, $, RM, mat, HOLO, CHROME, shapes, KNIGHT, glow } = ctx;
    const B = new T.Group();
    g.add(B);
    const at = (f, r) => new T.Vector3((f - 3.5) * SZ, 0, (3.5 - r) * SZ);
    const sqName = (f, r) => 'abcdefgh'[f] + (r + 1);
    const fromName = (s) => [s.charCodeAt(0) - 97, +s[1] - 1];

    /* board */
    const LIGHT = new T.Color('#e9e4ff');
    const DARK = new T.Color('#8a7fe0');
    const sq = new T.InstancedMesh(new T.BoxGeometry(SZ * 0.97, 0.08, SZ * 0.97), new T.MeshBasicMaterial(), 64);
    const m4 = new T.Matrix4();
    for (let r = 0; r < 8; r++) {
        for (let f = 0; f < 8; f++) {
            m4.setPosition(at(f, r).add(new T.Vector3(0, -0.04, 0)));
            sq.setMatrixAt(r * 8 + f, m4);
        }
    }
    B.add(sq);
    B.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(8 * SZ + 0.12, 0.1, 8 * SZ + 0.12)), new T.LineBasicMaterial({ color: 0x17121f })).translateY(-0.04));
    const frame = new T.Mesh(new T.BoxGeometry(8 * SZ + 0.34, 0.12, 8 * SZ + 0.34), mat(CHROME, 0x2a2350));
    frame.position.y = -0.1;
    B.add(ctx.inkify(frame));
    // File and rank letters round the edge.
    const letter = (txt) => {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const x = c.getContext('2d');
        x.fillStyle = '#d9ccff';
        x.font = '700 40px "DM Sans", sans-serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText(txt, 32, 34);
        const sp = new T.Sprite(new T.SpriteMaterial({ map: ctx.texOf(c), transparent: true, depthWrite: false }));
        sp.scale.setScalar(0.22);
        return sp;
    };
    for (let i = 0; i < 8; i++) {
        B.add(letter('abcdefgh'[i]).translateX((i - 3.5) * SZ).translateZ(4 * SZ + 0.32).translateY(0.02));
        B.add(letter(String(i + 1)).translateX(-4 * SZ - 0.32).translateZ((3.5 - i) * SZ).translateY(0.02));
    }

    /* pieces */
    const GEO = {};
    Object.entries(PROFILES).forEach(([k, pts]) => {
        GEO[k] = new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 28);
    });
    const knightHead = new T.ExtrudeGeometry(shapes(KNIGHT, (x, y) => [(x - 110) / 300, -(y - 178) / 300]), { depth: 0.12, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
    knightHead.translate(0, 0.1, -0.06);
    const crossV = new T.BoxGeometry(0.035, 0.14, 0.035).translate(0, 0.69, 0);
    const crossH = new T.BoxGeometry(0.1, 0.035, 0.035).translate(0, 0.69, 0);
    const MAT = { w: mat(HOLO, 0xfffaf0), b: mat(CHROME, 0x3b3160) };
    const pieceMesh = (type, color) => {
        const grp = new T.Group();
        grp.add(new T.Mesh(GEO[type], MAT[color]));
        if (type === 'n') {
            const h = new T.Mesh(knightHead, MAT[color]);
            h.rotation.y = color === 'w' ? -Math.PI / 2 : Math.PI / 2;
            grp.add(h);
        }
        if (type === 'k') {
            grp.add(new T.Mesh(crossV, MAT[color]));
            grp.add(new T.Mesh(crossH, MAT[color]));
        }
        return ctx.inkify(grp);
    };
    const pieces = new T.Group();
    B.add(pieces);

    /* move hints, selection and last-move marks */
    const dotG = new T.CylinderGeometry(0.09, 0.09, 0.02, 20);
    const ringG = new T.TorusGeometry(0.24, 0.025, 8, 32).rotateX(Math.PI / 2);
    const dots = new T.InstancedMesh(dotG, new T.MeshBasicMaterial({ color: 0xffc93c, transparent: true, opacity: 0.95 }), 32);
    const rings = new T.InstancedMesh(ringG, new T.MeshBasicMaterial({ color: 0xff5e7a }), 16);
    dots.count = rings.count = 0;
    B.add(dots, rings);
    const selGlow = glow(0xffc93c, 0.9, 0);
    B.add(selGlow);
    const checkGlow = glow(0xff2a4a, 1.1, 0);
    B.add(checkGlow);

    /* state */
    const game = new Chess();
    let side = 'w';
    let level = 'medium';
    let selected = null;
    let thinking = false;
    let worker = null;
    let lastMove = null;
    let token = 0;
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (saved) {
            if (saved.pgn) game.loadPgn(saved.pgn);
            side = saved.side === 'b' ? 'b' : 'w';
            level = ['easy', 'medium', 'hard'].includes(saved.level) ? saved.level : 'medium';
            const h = game.history({ verbose: true });
            lastMove = h.length ? h[h.length - 1] : null;
        }
    } catch {
        game.reset();
    }
    const save = () => {
        try {
            localStorage.setItem(KEY, JSON.stringify({ pgn: game.pgn(), side, level }));
        } catch {
            /* storage can be unavailable; the game still works */
        }
    };

    const say = (t) => {
        const el = $('#cline');
        el.textContent = t;
        if (!RM) gsap.fromTo(el, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3 });
    };
    const paintSquares = () => {
        const c = new T.Color();
        const hl = new T.Color('#ffc93c');
        for (let r = 0; r < 8; r++) {
            for (let f = 0; f < 8; f++) {
                c.copy((f + r) % 2 ? LIGHT : DARK);
                const name = sqName(f, r);
                if (lastMove && (lastMove.from === name || lastMove.to === name)) c.lerp(hl, 0.45);
                if (selected === name) c.lerp(hl, 0.7);
                sq.setColorAt(r * 8 + f, c);
            }
        }
        sq.instanceColor.needsUpdate = true;
    };
    const sync = () => {
        pieces.clear();
        const b = game.board();
        for (let row = 0; row < 8; row++) {
            for (let f = 0; f < 8; f++) {
                const p = b[row][f];
                if (!p) continue;
                const r = 7 - row;
                const m = pieceMesh(p.type, p.color);
                m.position.copy(at(f, r));
                m.userData.sq = sqName(f, r);
                pieces.add(m);
            }
        }
        checkGlow.material.opacity = 0;
        if (game.inCheck()) {
            const k = b.flat().find((p) => p && p.type === 'k' && p.color === game.turn());
            if (k) {
                const [f, r] = fromName(k.square);
                checkGlow.position.copy(at(f, r)).setY(0.25);
                checkGlow.material.opacity = 0.9;
            }
        }
        paintSquares();
        renderMoves();
    };
    const showHints = () => {
        dots.count = 0;
        rings.count = 0;
        selGlow.material.opacity = 0;
        if (!selected) return;
        const [sf, sr] = fromName(selected);
        selGlow.position.copy(at(sf, sr)).setY(0.3);
        selGlow.material.opacity = 0.7;
        game.moves({ square: selected, verbose: true }).forEach((m) => {
            const [f, r] = fromName(m.to);
            if (m.captured) {
                m4.makeTranslation(at(f, r).setY(0.02));
                rings.setMatrixAt(rings.count++, m4);
            } else {
                m4.makeTranslation(at(f, r).setY(0.02));
                dots.setMatrixAt(dots.count++, m4);
            }
        });
        dots.instanceMatrix.needsUpdate = true;
        rings.instanceMatrix.needsUpdate = true;
    };
    const renderMoves = () => {
        const h = game.history();
        const out = [];
        for (let i = 0; i < h.length; i += 2) out.push(`<li>${i / 2 + 1}. <span>${h[i]}</span>${h[i + 1] ? ` <span>${h[i + 1]}</span>` : ''}</li>`);
        const el = $('#cmoves');
        el.innerHTML = out.join('');
        el.scrollTop = el.scrollHeight;
        $('#cundo').disabled = thinking || h.length === 0;
    };
    const setSeg = () => {
        document.querySelectorAll('[data-side]').forEach((b) => b.classList.toggle('on', b.dataset.side === side));
        document.querySelectorAll('[data-lvl]').forEach((b) => b.classList.toggle('on', b.dataset.lvl === level));
    };
    const orient = (instant) => {
        const target = side === 'w' ? 0 : Math.PI;
        if (instant || RM) B.rotation.y = target;
        else gsap.to(B.rotation, { y: target, duration: 0.8, ease: 'power3.inOut' });
    };

    // Animate one move on the board, then redraw from the position.
    const animate = (mv, done) => {
        const mesh = pieces.children.find((c) => c.userData.sq === mv.from);
        const [tf, tr] = fromName(mv.to);
        const to = at(tf, tr);
        const victim = pieces.children.find((c) => c.userData.sq === mv.to);
        if (!mesh || RM) {
            done();
            return;
        }
        const from = mesh.position.clone();
        const o = { t: 0 };
        const hop = mv.piece === 'n' ? 0.6 : 0.25;
        gsap.to(o, {
            t: 1, duration: 0.42, ease: 'power2.inOut',
            onUpdate: () => {
                mesh.position.lerpVectors(from, to, o.t);
                mesh.position.y = Math.sin(o.t * Math.PI) * hop;
                if (victim && o.t > 0.6) victim.scale.setScalar(Math.max(0.01, 1 - (o.t - 0.6) * 2.5));
            },
            onComplete: done,
        });
    };

    // Says the result and returns true when the game has ended.
    const status = (who) => {
        if (game.isCheckmate()) say(pick(who === 'bot' ? CHESS_LINES.botWin : CHESS_LINES.youWin));
        else if (game.isDraw() || game.isStalemate()) say(pick(CHESS_LINES.draw));
        else return false;
        return true;
    };

    const ensureWorker = () => {
        if (worker) return worker;
        worker = new Worker(new URL('../chess/engine.worker.js', import.meta.url), { type: 'module' });
        return worker;
    };

    const botMove = () => {
        if (game.isGameOver() || game.turn() === side) return;
        thinking = true;
        renderMoves();
        say(pick(CHESS_LINES.think));
        const my = ++token;
        const started = performance.now();
        const w = ensureWorker();
        w.onmessage = (e) => {
            if (my !== token) return;
            const wait = Math.max(0, 450 - (performance.now() - started));
            setTimeout(() => {
                if (my !== token) return;
                let mv = null;
                try {
                    mv = game.move(e.data.san);
                } catch {
                    mv = null;
                }
                if (!mv) {
                    const all = game.moves();
                    if (all.length) mv = game.move(all[(Math.random() * all.length) | 0]);
                }
                thinking = false;
                if (!mv) return sync();
                lastMove = mv;
                save();
                animate(mv, () => {
                    sync();
                    if (status('bot')) return;
                    if (game.inCheck()) say(pick(CHESS_LINES.botCheck));
                    else if (mv.captured) say(pick(CHESS_LINES.botCapture));
                    else say(pick(CHESS_LINES.quiet));
                });
            }, wait);
        };
        w.postMessage({ fen: game.fen(), history: game.history(), level });
    };

    const playerMove = (from, to) => {
        let mv = null;
        try {
            mv = game.move({ from, to, promotion: 'q' });
        } catch {
            mv = null;
        }
        selected = null;
        showHints();
        if (!mv) {
            paintSquares();
            return;
        }
        lastMove = mv;
        save();
        animate(mv, () => {
            sync();
            if (status('you')) return;
            if (game.inCheck()) say(pick(CHESS_LINES.youCheck));
            else if (mv.captured) say(pick(CHESS_LINES.youCapture));
            botMove();
        });
    };

    const newGame = () => {
        token++;
        thinking = false;
        game.reset();
        selected = null;
        lastMove = null;
        showHints();
        sync();
        save();
        orient();
        say(pick(CHESS_LINES.start));
        if (side === 'b') setTimeout(botMove, 700);
    };

    $('#cnew').onclick = newGame;
    $('#cundo').onclick = () => {
        if (thinking) return;
        token++;
        game.undo();
        if (game.turn() !== side) game.undo();
        const h = game.history({ verbose: true });
        lastMove = h.length ? h[h.length - 1] : null;
        selected = null;
        showHints();
        sync();
        save();
        say('Fine, take it back.');
        if (game.turn() !== side) botMove();
    };
    document.querySelectorAll('[data-side]').forEach((b) => (b.onclick = () => {
        if (b.dataset.side === side) return;
        side = b.dataset.side;
        setSeg();
        newGame();
    }));
    document.querySelectorAll('[data-lvl]').forEach((b) => (b.onclick = () => {
        level = b.dataset.lvl;
        setSeg();
        save();
        say(level === 'easy' ? 'Easy mode. I\'ll go gentle.' : level === 'hard' ? 'Hard mode. No mercy.' : 'Medium it is.');
    }));

    setSeg();
    orient(true);
    sync();
    if (game.history().length) say(game.isGameOver() ? 'That game is over. New game?' : 'Picking up where we left off.');
    else say(pick(CHESS_LINES.start));
    let kicked = false;
    // Hook for the page's browser tests (?test): where a square is on screen.
    if (location.search.includes('test')) {
        window.__chessSquare = (name) => {
            const [f, r] = fromName(name);
            const v = B.localToWorld(at(f, r).setY(game.get(name) ? 0.25 : 0)).project(ctx.camera);
            return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight];
        };
    }

    // Squares under the pointer, nearest first: pieces, then the board behind them.
    // A tall piece in front can hide the square you mean, so callers pick the first useful one.
    const squaresAt = () => {
        const out = [];
        ctx.hits([pieces, sq]).forEach((h) => {
            let o = h.object;
            while (o && !o.userData.sq && o !== B) o = o.parent;
            let name = o && o.userData.sq;
            if (!name && h.object === sq && h.instanceId != null) name = sqName(h.instanceId % 8, (h.instanceId / 8) | 0);
            if (name && !out.includes(name)) out.push(name);
        });
        return out;
    };
    const targets = () => (selected ? game.moves({ square: selected, verbose: true }).map((m) => m.to) : []);
    const mine = (s) => {
        const p = game.get(s);
        return !!(p && p.color === side);
    };

    return {
        click() {
            if (thinking || game.isGameOver() || game.turn() !== side) {
                if (thinking) ctx.toast('Hang on, I\'m thinking');
                return;
            }
            const under = squaresAt();
            const legal = targets();
            const dest = under.find((s) => legal.includes(s));
            if (dest) {
                playerMove(selected, dest);
                return;
            }
            const own = under.find(mine);
            if (own) selected = selected === own ? null : own;
            else {
                if (selected && under.length) ctx.toast('That piece can\'t go there');
                selected = null;
            }
            showHints();
            paintSquares();
        },
        hover() {
            if (thinking || game.turn() !== side) return false;
            const under = squaresAt();
            const legal = targets();
            return under.some((s) => legal.includes(s) || mine(s));
        },
        update({ t, active }) {
            B.position.y = Math.sin(t * 0.8) * 0.03;
            dots.scale.setScalar(1);
            selGlow.scale.setScalar(0.8 + Math.sin(t * 5) * 0.1);
            if (active === 3 && !kicked) {
                kicked = true;
                // If the bot is to move (playing Black, or a saved game), let it move now.
                if (game.turn() !== side && !game.isGameOver()) botMove();
            }
        },
    };
}
