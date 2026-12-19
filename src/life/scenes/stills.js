// Without WebGL the page still shows the two paintings, composed onto flat canvases.
import { paintBlaugranaSky, paintCrowd, paintMessi, paintInkClouds, paintItachi } from '../paint.js';

function place(id, draw) {
    const sec = document.getElementById(id);
    if (!sec) return;
    const c = document.createElement('canvas');
    c.width = 1200;
    c.height = 800;
    c.className = 'still';
    c.setAttribute('role', 'img');
    draw(c.getContext('2d'), c);
    sec.prepend(c);
}

export function stills() {
    try {
        place('messi', (g) => {
            g.drawImage(paintBlaugranaSky(), 0, 0, 1200, 800);
            g.drawImage(paintMessi(), 400, 60, 400, 600);
            g.drawImage(paintCrowd(), -100, 520, 1400, 350);
        });
        document.querySelector('#messi .still')?.setAttribute('aria-label', 'Painting: a number 10 in a blue and garnet striped shirt, seen from behind, both index fingers pointing to the sky');
        place('itachi', (g) => {
            g.fillStyle = '#07040a';
            g.fillRect(0, 0, 1200, 800);
            g.fillStyle = '#c81d33';
            g.beginPath();
            g.arc(560, 330, 240, 0, 7);
            g.fill();
            g.drawImage(paintInkClouds(), -200, 260, 1600, 600);
            g.drawImage(paintItachi(), 420, 40, 560, 747);
        });
        document.querySelector('#itachi .still')?.setAttribute('aria-label', 'Painting: a cloaked figure on a rooftop in front of a red moon, crows peeling off the cloak');
    } catch {
        /* the stills are decoration; the page reads fine without them */
    }
}
