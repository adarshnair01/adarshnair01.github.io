// Chess: a flat SVG board where visitors play a full game against the "Adarsh" bot.
// chess.js keeps the rules; the bot thinks in a Web Worker (../chess/engine.worker.js).
import { Chess } from 'chess.js';
import { gsap } from 'gsap';
import { CHESS_LINES } from '../../data/life.js';

const KEY = 'life-chess-v1';
const NS = 'http://www.w3.org/2000/svg';
const S = 100;
// Filled glyphs for both sides; colour comes from CSS. \uFE0E keeps the pawn from turning into an emoji.
const GLYPH = { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F\uFE0E' };
const pick = (a) => a[(Math.random() * a.length) | 0];
const el = (tag, attrs = {}) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
};

export function initChess(root, { createWorker, reduce = false } = {}) {
    const $ = (s) => root.querySelector(s);
    const svg = $('.board');
    svg.setAttribute('viewBox', `0 0 ${8 * S} ${8 * S}`);
    const gSq = el('g'), gMark = el('g'), gPc = el('g'), gHint = el('g', { 'pointer-events': 'none' });
    svg.append(gSq, gMark, gPc, gHint);

    const game = new Chess();
    let side = 'w', level = 'medium', selected = null, thinking = false, worker = null, lastMove = null, token = 0;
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

    // Board coordinates: file 0..7, rank 0..7, drawn from the player's side.
    const xy = (name) => {
        const f = name.charCodeAt(0) - 97, r = +name[1] - 1;
        return side === 'w' ? [f * S, (7 - r) * S] : [(7 - f) * S, r * S];
    };
    const nameAt = (x, y) => {
        const c = Math.floor(x / S), w = Math.floor(y / S);
        if (c < 0 || c > 7 || w < 0 || w > 7) return null;
        const f = side === 'w' ? c : 7 - c, r = side === 'w' ? 7 - w : w;
        return String.fromCharCode(97 + f) + (r + 1);
    };

    const say = (t) => {
        const e = $('.cline');
        e.textContent = t;
        if (!reduce) gsap.fromTo(e, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3 });
    };

    const drawSquares = () => {
        gSq.replaceChildren();
        for (let i = 0; i < 64; i++) {
            const c = i % 8, w = (i / 8) | 0;
            gSq.append(el('rect', { x: c * S, y: w * S, width: S, height: S, class: (c + w) % 2 ? 'sq d' : 'sq l' }));
        }
        // File and rank labels along the edges.
        for (let i = 0; i < 8; i++) {
            const f = side === 'w' ? i : 7 - i;
            const t = el('text', { x: i * S + S - 8, y: 8 * S - 8, class: 'co', 'text-anchor': 'end' });
            t.textContent = String.fromCharCode(97 + f);
            const r = el('text', { x: 8, y: i * S + 22, class: 'co' });
            r.textContent = side === 'w' ? 8 - i : i + 1;
            gSq.append(t, r);
        }
    };
    const marks = () => {
        gMark.replaceChildren();
        gHint.replaceChildren();
        const box = (name, cls) => {
            const [x, y] = xy(name);
            gMark.append(el('rect', { x, y, width: S, height: S, class: cls }));
        };
        if (lastMove) {
            box(lastMove.from, 'last');
            box(lastMove.to, 'last');
        }
        if (game.inCheck()) {
            const k = game.board().flat().find((p) => p && p.type === 'k' && p.color === game.turn());
            if (k) box(k.square, 'check');
        }
        if (!selected) return;
        box(selected, 'sel');
        game.moves({ square: selected, verbose: true }).forEach((m) => {
            const [x, y] = xy(m.to);
            gHint.append(m.captured
                ? el('circle', { cx: x + S / 2, cy: y + S / 2, r: S * 0.44, class: 'cap' })
                : el('circle', { cx: x + S / 2, cy: y + S / 2, r: S * 0.12, class: 'dot' }));
        });
    };
    const pieces = () => {
        gPc.replaceChildren();
        game.board().flat().forEach((p) => {
            if (!p) return;
            const [x, y] = xy(p.square);
            const t = el('text', { x: x + S / 2, y: y + S * 0.8, class: `pc ${p.color}`, 'data-sq': p.square });
            t.textContent = GLYPH[p.type];
            gPc.append(t);
        });
    };
    const moves = () => {
        const h = game.history();
        const out = [];
        for (let i = 0; i < h.length; i += 2) out.push(`<li>${i / 2 + 1}. <span>${h[i]}</span>${h[i + 1] ? ` <span>${h[i + 1]}</span>` : ''}</li>`);
        const e = $('.cmoves');
        e.innerHTML = out.join('');
        e.scrollTop = e.scrollHeight;
        $('.cundo').disabled = thinking || h.length === 0;
    };
    const sync = () => {
        pieces();
        marks();
        moves();
    };
    const setSeg = () => {
        root.querySelectorAll('[data-side]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.side === side));
        root.querySelectorAll('[data-lvl]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lvl === level));
    };

    // Slide the moving piece across, then redraw from the position.
    const animate = (mv, done) => {
        const t = gPc.querySelector(`[data-sq="${mv.from}"]`);
        if (!t || reduce) return done();
        const [x0, y0] = xy(mv.from), [x1, y1] = xy(mv.to);
        gPc.append(t);
        gsap.to(t, { x: x1 - x0, y: y1 - y0, duration: 0.32, ease: 'power3.inOut', onComplete: done });
        const victim = gPc.querySelector(`[data-sq="${mv.to}"]`);
        if (victim) gsap.to(victim, { opacity: 0, duration: 0.25, delay: 0.12 });
    };

    // Says the result and returns true when the game has ended.
    const status = (who) => {
        if (game.isCheckmate()) say(pick(who === 'bot' ? CHESS_LINES.botWin : CHESS_LINES.youWin));
        else if (game.isDraw() || game.isStalemate()) say(pick(CHESS_LINES.draw));
        else return false;
        return true;
    };

    const botMove = () => {
        if (game.isGameOver() || game.turn() === side) return;
        thinking = true;
        moves();
        say(pick(CHESS_LINES.think));
        const my = ++token;
        const started = performance.now();
        worker = worker || createWorker();
        worker.onmessage = (e) => {
            if (my !== token) return;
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
            }, Math.max(0, 450 - (performance.now() - started)));
        };
        worker.postMessage({ fen: game.fen(), history: game.history(), level });
    };

    const playerMove = (from, to) => {
        let mv = null;
        try {
            mv = game.move({ from, to, promotion: 'q' });
        } catch {
            mv = null;
        }
        selected = null;
        if (!mv) return marks();
        lastMove = mv;
        save();
        marks();
        animate(mv, () => {
            sync();
            if (status('you')) return;
            if (game.inCheck()) say(pick(CHESS_LINES.youCheck));
            else if (mv.captured) say(pick(CHESS_LINES.youCapture));
            botMove();
        });
    };

    const tap = (name) => {
        if (!name) return;
        if (thinking || game.isGameOver() || game.turn() !== side) {
            if (thinking) say('Hang on, I\u2019m thinking.');
            return;
        }
        const legal = selected ? game.moves({ square: selected, verbose: true }).map((m) => m.to) : [];
        if (legal.includes(name)) return playerMove(selected, name);
        const p = game.get(name);
        selected = p && p.color === side && selected !== name ? name : null;
        marks();
    };
    const toBoard = (e) => {
        const r = svg.getBoundingClientRect();
        return nameAt(((e.clientX - r.left) / r.width) * 8 * S, ((e.clientY - r.top) / r.height) * 8 * S);
    };
    svg.addEventListener('click', (e) => tap(toBoard(e)));

    const newGame = () => {
        token++;
        thinking = false;
        game.reset();
        selected = null;
        lastMove = null;
        drawSquares();
        sync();
        save();
        say(pick(CHESS_LINES.start));
        if (side === 'b') setTimeout(botMove, 600);
    };
    $('.cnew').onclick = newGame;
    $('.cundo').onclick = () => {
        if (thinking) return;
        token++;
        game.undo();
        if (game.turn() !== side) game.undo();
        const h = game.history({ verbose: true });
        lastMove = h.length ? h[h.length - 1] : null;
        selected = null;
        sync();
        save();
        say('Fine, take it back.');
        if (game.turn() !== side) botMove();
    };
    root.querySelectorAll('[data-side]').forEach((b) => (b.onclick = () => {
        if (b.dataset.side === side) return;
        side = b.dataset.side;
        setSeg();
        newGame();
    }));
    root.querySelectorAll('[data-lvl]').forEach((b) => (b.onclick = () => {
        level = b.dataset.lvl;
        setSeg();
        save();
        say(level === 'easy' ? 'Easy mode. I\u2019ll go gentle.' : level === 'hard' ? 'Hard mode. No mercy.' : 'Medium it is.');
    }));

    setSeg();
    drawSquares();
    sync();
    if (game.history().length) say(game.isGameOver() ? 'That game is over. New game?' : 'Picking up where we left off.');
    else say(pick(CHESS_LINES.start));
    if (side === 'b' && game.turn() !== side) botMove();

    // Hook for the page's browser tests (?test): where a square is on screen.
    if (location.search.includes('test')) {
        window.__chessSquare = (name) => {
            const r = svg.getBoundingClientRect();
            const [x, y] = xy(name);
            return [r.left + ((x + S / 2) / (8 * S)) * r.width, r.top + ((y + S / 2) / (8 * S)) * r.height];
        };
    }
}
