// The "Adarsh" chess bot. Runs in a Web Worker so the page never stalls while it thinks.
// Negamax with alpha-beta pruning, a short capture search, piece-square tables and a
// small opening book. Message in: { fen, history, level }. Message out: { san }.
import { Chess } from 'chess.js';

const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

// Piece-square tables from White's side, rank 8 first (index = row * 8 + file).
const PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
};

// Openings Adarsh likes: Italian and Queen's Gambit as White; e5 and the Slav as Black.
const BOOK = [
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O',
    'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6',
    'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7',
    'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5',
    'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4',
    'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O',
    'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O',
    'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5',
    'Nf3 d5 d4 Nf6 c4 c6',
].map((l) => l.split(' '));

function bookMove(history) {
    const options = BOOK.filter((l) => l.length > history.length && history.every((m, i) => l[i] === m)).map((l) => l[history.length]);
    return options.length ? options[(Math.random() * options.length) | 0] : null;
}

function evaluate(game) {
    // Score from the side to move.
    const b = game.board();
    let s = 0;
    for (let r = 0; r < 8; r++) {
        for (let f = 0; f < 8; f++) {
            const p = b[r][f];
            if (!p) continue;
            const idx = p.color === 'w' ? r * 8 + f : (7 - r) * 8 + f;
            const v = VAL[p.type] + PST[p.type][idx];
            s += p.color === 'w' ? v : -v;
        }
    }
    return game.turn() === 'w' ? s : -s;
}

const MATE = 100000;
let nodes = 0;
let deadline = Infinity;
let stopped = false;

function ordered(moves) {
    return moves
        .map((m) => ({ m, k: (m.captured ? 10 * VAL[m.captured] - VAL[m.piece] + 1000 : 0) + (m.promotion ? 800 : 0) + (m.san.includes('+') ? 50 : 0) }))
        .sort((a, b) => b.k - a.k)
        .map((x) => x.m);
}

function quiesce(game, alpha, beta, depth) {
    nodes++;
    if ((nodes & 255) === 0 && performance.now() > deadline) stopped = true;
    if (stopped) return alpha;
    const stand = evaluate(game);
    if (stand >= beta) return beta;
    if (alpha < stand) alpha = stand;
    if (depth === 0) return alpha;
    const caps = ordered(game.moves({ verbose: true }).filter((m) => m.captured));
    for (const m of caps) {
        game.move(m);
        const sc = -quiesce(game, -beta, -alpha, depth - 1);
        game.undo();
        if (sc >= beta) return beta;
        if (sc > alpha) alpha = sc;
    }
    return alpha;
}

function negamax(game, depth, alpha, beta, ply) {
    nodes++;
    if ((nodes & 255) === 0 && performance.now() > deadline) stopped = true;
    if (stopped) return 0;
    if (game.isCheckmate()) return -MATE + ply;
    if (game.isDraw()) return 0;
    if (depth === 0) return quiesce(game, alpha, beta, 4);
    let best = -Infinity;
    for (const m of ordered(game.moves({ verbose: true }))) {
        game.move(m);
        const sc = -negamax(game, depth - 1, -beta, -alpha, ply + 1);
        game.undo();
        if (stopped) return 0;
        if (sc > best) best = sc;
        if (sc > alpha) alpha = sc;
        if (alpha >= beta) break;
    }
    return best;
}

function search(game, level) {
    const moves = ordered(game.moves({ verbose: true }));
    if (!moves.length) return null;
    const noise = level === 'easy' ? 160 : level === 'medium' ? 25 : 0;
    const maxDepth = level === 'easy' ? 1 : level === 'medium' ? 3 : 4;
    deadline = performance.now() + (level === 'hard' ? 1500 : 900);
    stopped = false;
    nodes = 0;
    let bestMove = moves[0];
    for (let d = 1; d <= maxDepth; d++) {
        let alpha = -Infinity;
        let iterBest = null;
        let iterScore = -Infinity;
        for (const m of moves) {
            game.move(m);
            // Widen the window by the noise so a pruned bound can never beat a real score.
            const sc = -negamax(game, d - 1, -Infinity, -(alpha - noise), 1) + (noise ? (Math.random() - 0.5) * noise : 0);
            game.undo();
            if (stopped) break;
            if (sc > iterScore) {
                iterScore = sc;
                iterBest = m;
            }
            if (sc > alpha) alpha = sc;
        }
        if (stopped) break;
        bestMove = iterBest || bestMove;
        // Search the best move first on the next pass.
        moves.splice(moves.indexOf(bestMove), 1);
        moves.unshift(bestMove);
        if (iterScore > MATE - 100) break;
    }
    // On easy, sometimes just play something reasonable-looking.
    if (level === 'easy' && Math.random() < 0.2) return moves[(Math.random() * Math.min(moves.length, 6)) | 0].san;
    return bestMove.san;
}

self.onmessage = (e) => {
    const { fen, history = [], level = 'medium' } = e.data;
    const game = new Chess(fen);
    let san = level !== 'easy' || Math.random() < 0.6 ? bookMove(history) : null;
    if (san && !game.moves().includes(san)) san = null;
    if (!san) san = search(game, level);
    self.postMessage({ san });
};
