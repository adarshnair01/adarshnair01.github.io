// /life entry: the pastel personal page. Everything is set up in app.js; this file only
// supplies the chess bot worker (bundled by Vite) and the India outline.
import './life.css';
import india from './india.json';
import { boot } from './app.js';

boot({
    createWorker: () => new Worker(new URL('./chess/engine.worker.js', import.meta.url), { type: 'module' }),
    india: india.d,
});
