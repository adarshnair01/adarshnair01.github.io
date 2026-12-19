"""Turn the Messi photo into anime-style layers for /life/ (cel shading, ink lines, painted backdrop).

Run once by hand; outputs in public/life/ are committed, the source photo is not.
    python3 tools/anime.py path/to/photo.webp
Reuses the logo clean-up and figure cut-out from tools/watercolour.py.
"""
import sys
import numpy as np
import cv2
from watercolour import logo_mask, noise, rng  # noqa: E402

OUT = __import__('os').path.join(__import__('os').path.dirname(__file__), '..', 'public', 'life') + '/'
PREV = '/tmp/claude-0/s/814014188223/scratchpad/wc/'


def figure_mask(clean):
    h0, w0 = clean.shape[:2]
    outline = np.array([(178, 48), (200, 48), (206, 95), (220, 110), (222, 170), (212, 200), (212, 300), (240, 290),
                        (290, 250), (330, 232), (450, 225), (455, 200), (445, 150), (450, 60), (490, 18), (560, 15),
                        (600, 50), (612, 120), (595, 200), (575, 226), (640, 238), (700, 262), (760, 292), (806, 306),
                        (812, 230), (805, 160), (812, 110), (822, 72), (838, 72), (845, 100), (880, 130), (888, 175),
                        (870, 220), (870, 330), (855, 420), (830, 435), (780, 430), (700, 420), (690, 576), (330, 576),
                        (320, 420), (290, 380), (200, 395), (150, 385), (145, 320), (160, 200), (145, 150), (150, 110),
                        (178, 95)], np.int32)
    rough = np.zeros((h0, w0), np.uint8)
    cv2.fillPoly(rough, [outline], 255)
    gc = np.full((h0, w0), cv2.GC_BGD, np.uint8)
    gc[cv2.dilate(rough, np.ones((31, 31), np.uint8)) > 0] = cv2.GC_PR_BGD
    gc[rough > 0] = cv2.GC_PR_FGD
    gc[cv2.erode(rough, np.ones((45, 45), np.uint8)) > 0] = cv2.GC_FGD
    b, f = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(clean, gc, None, b, f, 6, cv2.GC_INIT_WITH_MASK)
    m = np.where((gc == 1) | (gc == 3), 255, 0).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] > 4000:
            keep[lab == i] = 255
    keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    return cv2.morphologyEx(keep, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))


def cel(img, mask, k=16):
    """Flat anime colours: smooth, then snap each pixel to one of k inks, lifted and saturated."""
    sm = img.copy()
    for _ in range(10):
        sm = cv2.bilateralFilter(sm, 11, 46, 11)
    hsv = cv2.cvtColor(sm, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.25, 0, 255)
    hsv[..., 2] = np.clip(hsv[..., 2] * 1.12 + 10, 0, 255)
    sm = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)
    lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32)
    sel = mask.reshape(-1) > 0
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 0.5)
    _, labels, centers = cv2.kmeans(lab[sel], k, None, crit, 3, cv2.KMEANS_PP_CENTERS)
    out = lab.copy()
    d = ((lab[:, None, :] - centers[None]) ** 2).sum(-1)
    out = centers[d.argmin(1)]
    q = cv2.cvtColor(out.reshape(img.shape).astype(np.uint8), cv2.COLOR_LAB2BGR)
    return cv2.medianBlur(q, 5)


def ink(img):
    """XDoG ink lines: thin, clean, darker where the form turns."""
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    g = cv2.bilateralFilter(g, 9, 0.1, 5)
    a = cv2.GaussianBlur(g, (0, 0), 1.2)
    b = cv2.GaussianBlur(g, (0, 0), 1.2 * 1.6)
    dog = a - 0.985 * b
    e = np.clip(np.where(dog >= 0.004, 1.0, 1 + np.tanh(60 * (dog - 0.004))), 0, 1)
    # drop specks: keep only line strokes of a decent size
    on = (e < 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(on, connectivity=8)
    small = np.isin(lab, np.where(st[:, cv2.CC_STAT_AREA] < 90)[0])
    e[small] = 1.0
    return cv2.GaussianBlur(e, (0, 0), 0.6)


def backdrop(W, H):
    """A painted anime night stadium in blaugrana: gradient sky, floodlight bokeh, light rays, crowd."""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    t = yy / H
    top = np.array([60, 18, 10], np.float32)      # deep navy (BGR)
    mid = np.array([140, 40, 40], np.float32)     # indigo
    low = np.array([90, 20, 150], np.float32)     # garnet
    sky = np.where(t[..., None] < 0.55, top + (mid - top) * (t / 0.55)[..., None], mid + (low - mid) * ((t - 0.55) / 0.45)[..., None])
    img = sky.copy()
    # floodlight glows and rays
    for fx, fy in [(0.12, 0.18), (0.88, 0.16)]:
        cx, cy = fx * W, fy * H
        d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
        img += np.exp(-(d / (0.16 * H)) ** 2)[..., None] * np.array([200, 235, 255], np.float32) * 0.9
        ang = np.arctan2(yy - cy, xx - cx)
        rays = (np.sin(ang * 9 + fx * 9) * 0.5 + 0.5) ** 18 * np.exp(-d / (0.7 * H))
        img += cv2.GaussianBlur(rays, (0, 0), 4)[..., None] * np.array([150, 200, 255], np.float32) * 0.3
    # bokeh: soft discs of light in club colours
    bok = np.zeros_like(img)
    cols = [(255, 230, 180), (120, 60, 255), (255, 120, 60), (90, 200, 255), (200, 200, 255)]
    for _ in range(70):
        cx, cy = rng.uniform(0, W), rng.uniform(0.25 * H, 0.8 * H)
        r = rng.uniform(10, 46)
        c = np.array(cols[rng.integers(len(cols))], np.float32)
        x0, x1, y0, y1 = int(max(0, cx - r - 4)), int(min(W, cx + r + 4)), int(max(0, cy - r - 4)), int(min(H, cy + r + 4))
        d = np.sqrt((xx[y0:y1, x0:x1] - cx) ** 2 + (yy[y0:y1, x0:x1] - cy) ** 2)
        disc = np.clip((r - d) / 2.5, 0, 1) * (0.35 + 0.25 * (d / r) ** 4)
        bok[y0:y1, x0:x1] += disc[..., None] * c * rng.uniform(0.25, 0.6)
    img += cv2.GaussianBlur(bok, (0, 0), 2)
    # crowd: a dark band of stands with tiny lit specks
    stand = 0.72 * H + np.sin(xx[0] / W * np.pi) * -0.05 * H
    band = (yy > stand[None, :]).astype(np.float32)
    band = cv2.GaussianBlur(band, (0, 0), 3)
    img = img * (1 - band[..., None] * 0.65)
    specks = (rng.random((H, W)) > 0.9965).astype(np.float32) * band
    sc = cv2.GaussianBlur(specks, (0, 0), 1.0)
    img += sc[..., None] * np.array([180, 210, 255], np.float32) * 3
    # gentle posterise so it reads as painted cels, not a photo
    img = np.clip(img, 0, 255)
    img = (np.round(img / 12) * 12)
    img = cv2.GaussianBlur(img, (0, 0), 1.2)
    return np.clip(img, 0, 255).astype(np.uint8)


def main(src):
    img = cv2.imread(src)
    h0, w0 = img.shape[:2]
    clean = cv2.inpaint(img, logo_mask(h0, w0), 7, cv2.INPAINT_TELEA)
    fig = figure_mask(clean)
    S = 2
    W, H = w0 * S, h0 * S
    big = cv2.resize(clean, (W, H), interpolation=cv2.INTER_LANCZOS4)
    m = cv2.resize(fig, (W, H), interpolation=cv2.INTER_LINEAR)
    m = (cv2.GaussianBlur(m, (0, 0), 1.5) > 127).astype(np.uint8) * 255
    col = cel(big, m)
    lines = ink(big)
    # outer contour: a firmer ink line round the whole figure
    cnt = cv2.morphologyEx(m, cv2.MORPH_GRADIENT, np.ones((5, 5), np.uint8)).astype(np.float32) / 255
    lines = np.minimum(lines, 1 - cv2.GaussianBlur(cnt, (0, 0), 0.8))
    inkc = np.array([40, 22, 20], np.float32)
    figc = col.astype(np.float32) * lines[..., None] + inkc * (1 - lines[..., None])
    a = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1.0)
    yy = np.mgrid[0:H, 0:W][0].astype(np.float32)
    a *= np.clip((H - 1 - yy) / 140, 0, 1)  # fade the cut at the bottom
    bg = backdrop(W, H)
    cv2.imwrite(OUT + 'messi-bg.webp', bg, [cv2.IMWRITE_WEBP_QUALITY, 84])
    rgba = np.dstack([figc, a * 255]).astype(np.uint8)
    x0, y0, bw, bh = cv2.boundingRect((a > 0.02).astype(np.uint8))
    cv2.imwrite(OUT + 'messi-fig.webp', rgba[y0:y0 + bh, x0:x0 + bw], [cv2.IMWRITE_WEBP_QUALITY, 88])
    print('fig box', x0 / W, y0 / H, bw / W, bh / H)
    cv2.imwrite(PREV + 'anime.jpg', (bg * (1 - a[..., None]) + figc * a[..., None]).astype(np.uint8))


if __name__ == '__main__':
    main(sys.argv[1])
