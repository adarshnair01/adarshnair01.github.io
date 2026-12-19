// Without WebGL the page still shows the two paintings, composed onto flat canvases.
import { paintInkClouds, paintItachi } from '../paint.js';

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
        const img = document.createElement('img');
        img.src = '/life/messi-bg.webp';
        img.className = 'still';
        img.alt = 'Anime-style illustration: a number 10 in a blue and garnet striped shirt, seen from behind, both index fingers pointing to the sky';
        const fig = new Image();
        fig.src = '/life/messi-fig.webp';
        fig.decode().then(() => {
            const c = document.createElement('canvas');
            c.width = 1600;
            c.height = 900;
            const g = c.getContext('2d');
            g.drawImage(img, 0, 0, 1600, 900);
            g.drawImage(fig, 1600 * 0.1367, 900 * 0.0208, 1600 * (0.7314 - 0.1367), 900 * (0.9766 - 0.0208));
            img.src = c.toDataURL('image/webp', 0.9);
        }).catch(() => {});
        document.getElementById('messi')?.prepend(img);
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
