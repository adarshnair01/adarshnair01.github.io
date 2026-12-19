"""Turn the Messi photo into watercolour layers for /life/.

Run once by hand; the outputs in public/life/ are committed, the source photo is not.
    python3 tools/watercolour.py path/to/photo.webp

Steps: paint out logos (Beko, LaLiga, crest, badge), flatten into pigment areas, add
wet edges, granulation and a little bleed on cotton paper, then split the figure from
the crowd so the page can move them at different depths.
"""
import sys
import numpy as np
import cv2

PAPER = np.array([231, 241, 246], np.float32)  # BGR of #F6F1E7
OUT = 'public/life/'
rng = np.random.default_rng(7)


def noise(h, w, scale, octaves=4):
    """Smooth value noise in 0..1."""
    acc = np.zeros((h, w), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        s = max(2, int(scale / (2 ** o)))
        small = rng.random((h // s + 2, w // s + 2)).astype(np.float32)
        acc += amp * cv2.resize(small, (w, h), interpolation=cv2.INTER_CUBIC)[:h, :w]
        tot += amp
        amp *= 0.5
    acc /= tot
    return (acc - acc.min()) / (acc.max() - acc.min() + 1e-6)


def paper(h, w):
    fine = noise(h, w, 3, 2)
    fibre = cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), sigmaX=6, sigmaY=0.6)
    fibre = (fibre - fibre.mean()) / (fibre.std() + 1e-6)
    t = 1 - 0.035 * fine - 0.012 * fibre
    return PAPER[None, None, :] * t[..., None]


def logo_mask(h, w):
    m = np.zeros((h, w), np.uint8)
    polys = [
        [(278, 258), (302, 252), (330, 322), (318, 348), (284, 342), (272, 286)],  # Beko
        [(210, 290), (262, 286), (266, 340), (214, 346)],  # crest and CAPITA on the armband
        [(198, 312), (216, 306), (224, 352), (204, 354)],
        [(698, 283), (731, 283), (731, 315), (698, 315)],  # round badge
        [(724, 300), (782, 296), (808, 336), (800, 374), (736, 368), (722, 330)],  # LaLiga patch
    ]
    for p in polys:
        cv2.fillPoly(m, [np.array(p, np.int32)], 255)
    return cv2.dilate(m, np.ones((5, 5), np.uint8))


def watercolour(img, pap, strength=1.0):
    h, w = img.shape[:2]
    flat = cv2.pyrMeanShiftFiltering(img, 16, 36)
    flat = cv2.edgePreservingFilter(flat, flags=1, sigma_s=50, sigma_r=0.35)
    f = flat.astype(np.float32) / 255
    # pigment density, lighter than the photo: watercolour is transparent
    dens = np.clip(1 - f, 0, 1) * 0.92
    gran = noise(h, w, 10, 3)
    dens *= (1 - (0.18 - 0.36 * gran)[..., None] * (1 - dens))
    # wet edges: pigment gathers where the colour changes
    lum = cv2.cvtColor(flat, cv2.COLOR_BGR2GRAY).astype(np.float32)
    edge = cv2.GaussianBlur(np.abs(cv2.Laplacian(cv2.GaussianBlur(lum, (0, 0), 2), cv2.CV_32F, ksize=3)), (0, 0), 1.2)
    edge = np.clip(edge / (np.percentile(edge, 98) + 1e-6), 0, 1)
    dens = np.clip(dens * (1 + 0.35 * edge[..., None] * strength), 0, 1)
    # bleed: nudge the pigment along a smooth field
    dx = (noise(h, w, 60, 2) - 0.5) * 7 * strength
    dy = (noise(h, w, 60, 2) - 0.5) * 7 * strength
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    dens = cv2.remap(dens, gx + dx, gy + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    pig_col = np.clip(f / (np.maximum(1 - dens, 1e-3)), 0, 1)  # unused colour cast guard
    del pig_col
    out = pap * (1 - dens)
    return np.clip(out, 0, 255)


def wash(img, pap):
    """Loose, light washes for the background: no edges, just pooled colour on paper."""
    h, w = img.shape[:2]
    f = cv2.GaussianBlur(img, (0, 0), 10).astype(np.float32) / 255
    dens = np.clip(1 - f, 0, 1) * 0.55
    pool = noise(h, w, 260, 3)
    dens *= (0.7 + 0.6 * pool)[..., None]
    gran = noise(h, w, 8, 2)
    dens *= (0.9 + 0.2 * gran)[..., None]
    # blaugrana washes laid over the crowd: blue up high, garnet lower, pooled unevenly
    blue = np.array([152, 58, 10], np.float32) / 255  # BGR of #0a3a98
    grana = np.array([70, 0, 165], np.float32) / 255
    yy = np.mgrid[0:h, 0:w][0].astype(np.float32) / h
    mixk = np.clip(yy + (noise(h, w, 300, 3) - 0.5) * 0.9, 0, 1)[..., None]
    tint = (1 - blue) * (1 - mixk) + (1 - grana) * mixk
    amt = (noise(h, w, 220, 4) ** 1.6 * 0.55)[..., None]
    dens = 1 - (1 - dens) * (1 - tint * amt)
    return np.clip(pap * (1 - np.clip(dens, 0, 1)), 0, 255)


def ragged(h, w, inset, soft, scale=80):
    """A mask that fades to nothing at the edges, with a hand-painted, uneven border."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.minimum.reduce([xx, w - 1 - xx, yy, h - 1 - yy])
    n = (noise(h, w, scale, 3) - 0.5) * inset * 1.2
    return np.clip((d - inset + n) / soft, 0, 1)


def main(src):
    img = cv2.imread(src)
    h0, w0 = img.shape[:2]
    clean = cv2.inpaint(img, logo_mask(h0, w0), 7, cv2.INPAINT_TELEA)
    cv2.imwrite('/tmp/claude-0/s/814014188223/scratchpad/wc/clean.png', clean)

    # figure mask from GrabCut, seeded by a rough hand-drawn outline of the figure
    outline = np.array([(178, 48), (200, 48), (206, 95), (220, 110), (222, 170), (212, 200), (212, 300), (240, 290),
                        (290, 250), (330, 232), (450, 225), (455, 200), (445, 150), (450, 60), (490, 18), (560, 15),
                        (600, 50), (612, 120), (595, 200), (575, 226), (640, 238), (700, 262), (760, 292), (806, 306), (812, 230),
                        (805, 160), (812, 110), (822, 72), (838, 72), (845, 100), (880, 130), (888, 175), (870, 220),
                        (870, 330), (855, 420), (830, 435), (780, 430), (700, 420), (690, 576), (330, 576), (320, 420),
                        (290, 380), (200, 395), (150, 385), (145, 320), (160, 200), (145, 150), (150, 110), (178, 95)], np.int32)
    rough = np.zeros((h0, w0), np.uint8)
    cv2.fillPoly(rough, [outline], 255)
    gc = np.full((h0, w0), cv2.GC_BGD, np.uint8)
    gc[cv2.dilate(rough, np.ones((31, 31), np.uint8)) > 0] = cv2.GC_PR_BGD
    gc[rough > 0] = cv2.GC_PR_FGD
    gc[cv2.erode(rough, np.ones((45, 45), np.uint8)) > 0] = cv2.GC_FGD
    bgm, fgm = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(clean, gc, None, bgm, fgm, 6, cv2.GC_INIT_WITH_MASK)
    fig = np.where((gc == cv2.GC_FGD) | (gc == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(fig)
    keep = np.zeros_like(fig)
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] > 4000:
            keep[lab == i] = 255
    fig = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))

    S = 2
    W, H = w0 * S, h0 * S
    big = cv2.resize(clean, (W, H), interpolation=cv2.INTER_LANCZOS4)
    figB = cv2.resize(fig, (W, H), interpolation=cv2.INTER_LINEAR)
    pap = paper(H, W)

    # crowd: fill the figure's place, then blur into loose washes
    bg_small = cv2.inpaint(clean, cv2.dilate(fig, np.ones((25, 25), np.uint8)), 15, cv2.INPAINT_TELEA)
    bg_small = cv2.GaussianBlur(bg_small, (0, 0), 6)
    bg = cv2.resize(bg_small, (W, H), interpolation=cv2.INTER_CUBIC)
    bgw = wash(bg, pap)
    m = ragged(H, W, 90, 160, 120)[..., None]
    bgw = pap * (1 - m) + bgw * m
    cv2.imwrite(OUT + 'messi-bg.webp', bgw.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])

    figw = watercolour(big, pap, 1.0)
    a = cv2.GaussianBlur(figB.astype(np.float32) / 255, (0, 0), 2.2)
    a *= np.clip((noise(H, W, 30, 3) * 0.5 + 0.75), 0, 1)  # uneven pigment at the edge
    a = np.clip((a - 0.25) / 0.6, 0, 1)
    yy = np.mgrid[0:H, 0:W][0].astype(np.float32)
    a *= np.clip((H - 1 - yy - 10 + (noise(H, W, 70, 2) - 0.5) * 60) / 180, 0, 1)  # dissolve the cut at the bottom
    rgba = np.dstack([figw, a * 255]).astype(np.uint8)
    x0, y0, bw, bh = cv2.boundingRect((a > 0.02).astype(np.uint8))
    rgba = rgba[y0:y0 + bh, x0:x0 + bw]
    cv2.imwrite(OUT + 'messi-fig.webp', rgba, [cv2.IMWRITE_WEBP_QUALITY, 85])
    # where the figure layer sits on the background, as fractions, for the scene to place it
    print('fig box', x0 / W, y0 / H, bw / W, bh / H)
    cv2.imwrite('/tmp/claude-0/s/814014188223/scratchpad/wc/preview.jpg', (bgw * (1 - a[..., None]) + figw * a[..., None]).astype(np.uint8))


if __name__ == '__main__':
    main(sys.argv[1])
