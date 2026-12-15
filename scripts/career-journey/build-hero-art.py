"""Build the homepage "Unfolding Career Journey" hero artwork from the approved design.

Input:  docs/design/approved-hero-reference.png (the approved 1774x887 design, user-supplied)
Output: apps/web/public/career-journey/ribbon-art-{1066,720}.{avif,webp}   illustration only, no page text
        apps/web/public/career-journey/ribbon-gold.png                   gold-edge light field (R = position along
                                                                           the ribbon 0..255, G = glow strength)
        apps/web/src/components/career-journey/geometry.ts               vector overlay geometry (art pixel space)

Run from the repo root:  python scripts/career-journey/build-hero-art.py
Needs opencv-python, numpy and Pillow (with AVIF support).
"""

from pathlib import Path
import json

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'docs/design/approved-hero-reference.png'
PUB = ROOT / 'apps/web/public/career-journey'
GEO = ROOT / 'apps/web/src/components/career-journey/geometry.ts'

# Illustration region of the approved design (right ~60%, below the header).
# X0 sits 22px left of the emerald fold's outermost gold rim (x≈706 in the reference): an earlier crop at 708 cut the rim
# into a straight vertical line. The reference ends at y=887 just as the lower tail tapers out, so PAD_B rows of
# background are added below it to give the tail tip and the soft shadows room inside the image.
X0, Y0, X1, Y1 = 684, 66, 1774, 887
DX = 708 - X0  # measured coordinates below were taken on the earlier 708-based crop
PAD_B = 44

ref = cv2.imread(str(SRC))
art = ref[Y0:Y1, X0:X1].copy()
h, w = art.shape[:2]

# 1. Paint out page text (heading, paragraph and quick facts) and header remnants that fall inside the crop.
#    Text is dark and thin; the ribbon's emerald underside is dark too but solid, so remove large dark areas from the
#    mask before inpainting.
lum = art.astype(int).sum(2)
dark = (lum < 560).astype(np.uint8)
solid = cv2.dilate(cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((13, 13), np.uint8)), np.ones((9, 9), np.uint8))
thin_dark = dark & (1 - solid)
strip = np.zeros((h, w), np.uint8)
strip[:504, :75 + DX] = 1      # heading and paragraph ends
strip[600:740, :DX + 2] = 1    # "Classroom & online / Live sessions across India"
top = np.zeros((h, w), np.uint8)
top[:16, 700 + DX:] = 1
greenish = (art[:, :, 1].astype(int) - art[:, :, 2].astype(int)) > 40
mask = (strip & thin_dark) | (top & ((lum < 560) | greenish))
mask = cv2.dilate(mask.astype(np.uint8) * 255, np.ones((5, 5), np.uint8), iterations=2)
art = cv2.inpaint(art, mask, 7, cv2.INPAINT_TELEA)

# 2. Bottom margin. The reference ends a few rows before the lower tail's emerald wedge and gold rim converge.
#    Below the old edge: the background row (tail removed) continues down, easing into a horizontally smoothed
#    version so cast shadows fade rather than streak; then the tail tip is drawn along the rim and wedge edges fitted
#    over the last rows, in colours sampled from them.
hsv0 = cv2.cvtColor(art, cv2.COLOR_BGR2HSV).astype(int)
gold0 = (hsv0[..., 0] >= 14) & (hsv0[..., 0] <= 30) & (hsv0[..., 1] >= 110) & (hsv0[..., 2] >= 140)
em0 = (hsv0[..., 0] >= 45) & (hsv0[..., 0] <= 95) & (hsv0[..., 1] >= 70) & (hsv0[..., 2] <= 150)
TAIL = slice(40, 200)  # columns of the tail where it meets the old bottom edge
fit_rows = np.arange(h - 14, h)
rim_l = np.array([np.where(gold0[y, TAIL])[0].min() + TAIL.start for y in fit_rows], float)
wedge_r = np.array([np.where(em0[y, TAIL])[0].max() + TAIL.start for y in fit_rows], float)
k_rim, b_rim = np.polyfit(fit_rows, rim_l, 1)
k_wedge, b_wedge = np.polyfit(fit_rows, wedge_r, 1)
c_gold = np.median(art[fit_rows[:, None], (rim_l[:, None] + np.arange(1, 3)).astype(int)].reshape(-1, 3), 0)
c_em = np.median(art[fit_rows[-4:, None], (rim_l[-4:, None] + np.arange(4, 8)).astype(int)].reshape(-1, 3), 0)

last = art[-1].astype(np.float32).copy()
l0, r0 = int(rim_l[-1]) - 6, int(wedge_r[-1]) + 6
for c in range(3):
    last[l0:r0, c] = np.interp(np.arange(l0, r0), [l0 - 1, r0], [last[l0 - 1, c], last[r0, c]])
smooth = cv2.GaussianBlur(last[None], (0, 0), sigmaX=36, sigmaY=0.1)[0]
t = (np.arange(1, PAD_B + 1) / PAD_B)[:, None, None] ** 0.8
pad = last[None] * (1 - t) + smooth[None] * t
art = np.concatenate([art, np.clip(pad, 0, 255).astype(np.uint8)], 0)

tip = np.zeros(art.shape[:2], np.float32)
colour = np.zeros(art.shape, np.float32)
for y in range(h - 2, h + PAD_B):
    l = k_rim * y + b_rim
    r = k_wedge * y + b_wedge
    if r - l < 0.5:
        break
    for x in range(int(np.floor(l)), int(np.ceil(r)) + 1):
        cover = float(np.clip(min(x + 1 - l, r - x), 0, 1))  # 1px anti-aliased edges
        if cover <= 0:
            continue
        tip[y, x] = max(tip[y, x], cover)
        colour[y, x] = c_gold if x - l < 2.2 else c_em
alpha = cv2.GaussianBlur(tip, (0, 0), 0.6)[..., None]
art = (art.astype(np.float32) * (1 - alpha) + colour * alpha).astype(np.uint8) if True else art
art[: h - 2] = art[: h - 2]  # rows above the old edge are untouched apart from the 2-row seam
h, w = art.shape[:2]

# 3. Alpha. The reference background is a slightly different peach from the page's hero gradient, so an opaque box
#    shows a soft seam. Estimate the background as a smooth field (blurring only pixels that are not sculpture), keep
#    everything that differs from it (sculpture, gold, cast shadows) opaque, and fade the rest out over ~40px.
img = art.astype(np.float32)
keep = np.ones(art.shape[:2], np.float32)
for _ in range(3):
    num = cv2.GaussianBlur(img * keep[..., None], (0, 0), 48)
    den = cv2.GaussianBlur(keep, (0, 0), 48)[..., None] + 1e-4
    bgf = num / den
    diff = np.abs(img - bgf).sum(2)
    fg = (diff > 34).astype(np.uint8)
    keep = 1 - cv2.dilate(fg, np.ones((15, 15), np.uint8)).astype(np.float32)
fg = cv2.morphologyEx((diff > 20).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n_, lab_, st_, _ = cv2.connectedComponentsWithStats(fg, 8)
big = np.zeros_like(fg)
for i in range(1, n_):
    if st_[i][4] >= 400:
        big[lab_ == i] = 1
alpha = cv2.GaussianBlur(cv2.dilate(big, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))).astype(np.float32), (0, 0), 14)
alpha = np.clip(alpha * 1.15, 0, 1)

# 3b. Edge taper. The cast shadows run into the bitmap's bottom and right edges (and the background into the others),
#     so the opaque mask above ended them on straight lines. Fade everything that is not solid sculpture to zero before
#     each edge (smoothstep over EDGE px), while the paper, emerald underside and gold rim stay fully opaque, including
#     the lower tail tip that sits only ~40px above the bottom edge.
EDGE = {'top': 28, 'left': 30, 'right': 96, 'bottom': 64}
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
def ramp(d, n):
    t = np.clip(d / n, 0, 1)
    return t * t * (3 - 2 * t)
fade = ramp(yy, EDGE['top']) * ramp(h - 1 - yy, EDGE['bottom']) * ramp(xx, EDGE['left']) * ramp(w - 1 - xx, EDGE['right'])
hsv = cv2.cvtColor(art, cv2.COLOR_BGR2HSV).astype(int)
hsv_bg = cv2.cvtColor(np.clip(bgf, 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(int)
# Paper is whiter (less saturated) than the peach behind it; light shadow is the same peach, only darker.
ivory = (hsv[..., 2] >= 205) & (hsv[..., 1] <= hsv_bg[..., 1] - 12) & (diff > 26)
green = (hsv[..., 0] >= 40) & (hsv[..., 0] <= 95) & (hsv[..., 1] >= 60) & (hsv[..., 2] <= 190)
# Gold trim is far more saturated than the brown cast shadow of the same hue.
goldm = (hsv[..., 0] >= 12) & (hsv[..., 0] <= 32) & (hsv[..., 1] >= 150) & (hsv[..., 1] >= hsv_bg[..., 1] + 70) & (hsv[..., 2] >= 150)
core = ((ivory | green | goldm) & (big > 0)) | (tip > 0)
core = cv2.morphologyEx(core.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
core = cv2.GaussianBlur(cv2.dilate(core, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 0.9)
alpha = np.maximum(alpha * fade, np.minimum(core, alpha))
ALPHA = (alpha * 255).astype(np.uint8)

PUB.mkdir(parents=True, exist_ok=True)
rgb = Image.fromarray(cv2.cvtColor(art, cv2.COLOR_BGR2RGB))
rgb.putalpha(Image.fromarray(ALPHA))
for old in PUB.glob('ribbon-art-*'):
    old.unlink()
for width in (w, 720):
    im = rgb if width == w else rgb.resize((width, round(h * width / w)), Image.LANCZOS)
    im.save(PUB / f'ribbon-art-{width}.webp', quality=88, alpha_quality=80, method=6)
    im.save(PUB / f'ribbon-art-{width}.avif', quality=72)

# 2. Gold-edge light field.
hsv = cv2.cvtColor(art, cv2.COLOR_BGR2HSV).astype(int)
H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
gold = (((H >= 17) & (H <= 29) & (S >= 150) & (V >= 165))).astype(np.uint8) * 255
blobs = cv2.morphologyEx(gold, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
thin = cv2.subtract(gold, blobs)
for (bx0, by0, bx1, by1) in [(700, 318, 785, 378), (440, 92, 592, 198), (676, 392, 708, 424)]:  # parcels, podium/lanyard, roller
    thin[by0:by1, bx0 + DX:bx1 + DX] = 0
n, lab, st, _ = cv2.connectedComponentsWithStats(thin, 8)
edges = np.zeros_like(thin)
for i in range(1, n):
    if max(st[i][2], st[i][3]) >= 40:
        edges[lab == i] = 255
glow = cv2.GaussianBlur(cv2.dilate(edges, np.ones((3, 3), np.uint8)).astype(np.float32) / 255, (0, 0), 2.2)
glow = np.clip(glow * 1.6, 0, 1)

# The ribbon's journey, top curl to lower tail, as a polyline; every glow pixel takes its position along it.
PATH = np.array([(210, 70), (200, 150), (260, 220), (450, 248), (650, 232), (780, 218), (875, 280), (860, 375), (700, 422),
                 (420, 436), (150, 452), (60, 500), (10, 580), (70, 670), (300, 705), (600, 700), (850, 640), (880, 560),
                 (680, 555), (940, 500), (1000, 425)], np.float32) + np.array([DX, 0], np.float32)
seg = np.diff(PATH, axis=0)
seglen = np.hypot(seg[:, 0], seg[:, 1])
cum = np.concatenate([[0], np.cumsum(seglen)])
ys, xs = np.nonzero(glow > 0.03)
P = np.stack([xs, ys], 1).astype(np.float32)
best_d = np.full(len(P), np.inf, np.float32)
best_t = np.zeros(len(P), np.float32)
for k in range(len(seg)):
    a, d = PATH[k], seg[k]
    u = np.clip(((P - a) @ d) / (d @ d), 0, 1)
    q = a + u[:, None] * d
    dist = np.hypot(*(P - q).T)
    better = dist < best_d
    best_d[better] = dist[better]
    best_t[better] = (cum[k] + u[better] * seglen[k]) / cum[-1]
field = np.zeros((h, w, 3), np.uint8)
field[ys, xs, 0] = np.round(best_t * 255).astype(np.uint8)
field[ys, xs, 1] = np.round(glow[ys, xs] * 255).astype(np.uint8)
Image.fromarray(field, 'RGB').save(PUB / 'ribbon-gold.png', optimize=True)

# 3. Vector overlay geometry, measured on the artwork.
nodes0 = [(605, 60), (653, 54), (701, 67), (555.5, 99.5), (592.5, 94), (626, 87), (613, 102.5), (647.5, 104), (681, 97.5),
         (584.5, 118), (562, 131), (615, 132), (571, 148), (521, 157.5), (661, 169.5), (569, 157.5)]
nodes = [(x + DX, y) for x, y in nodes0]
blue = ((hsv[..., 0] >= 100) & (hsv[..., 0] <= 130) & (hsv[..., 1] >= 90) & (hsv[..., 2] >= 60)).astype(np.uint8)
blue = cv2.dilate(blue, np.ones((3, 3), np.uint8))
links = []
for i in range(len(nodes)):
    for j in range(i + 1, len(nodes)):
        (ax, ay), (bx, by) = nodes[i], nodes[j]
        L = float(np.hypot(bx - ax, by - ay))
        ts = np.linspace(0.15, 0.85, max(8, int(L / 2)))
        if np.mean([blue[int(round(ay + (by - ay) * t)), int(round(ax + (bx - ax) * t))] for t in ts]) < 0.9:
            continue
        # Drop "edges" that only exist because three nodes are collinear.
        through = False
        for k, (cx, cy) in enumerate(nodes):
            if k in (i, j):
                continue
            t = ((cx - ax) * (bx - ax) + (cy - ay) * (by - ay)) / (L * L)
            if 0.05 < t < 0.95 and abs((bx - ax) * (ay - cy) - (ax - cx) * (by - ay)) / L < 4.5:
                through = True
                break
        if not through:
            links.append((i, j))

# Lowest row with sculpture (not background or shadow) pixels: paper-white or emerald.
solid_px = ((hsv[..., 2] > 225) & (hsv[..., 1] < 40)) | ((hsv[..., 0] >= 50) & (hsv[..., 0] <= 90) & (hsv[..., 1] > 90) & (hsv[..., 2] < 140))
rows_any = np.where(solid_px.sum(1) > 3)[0]
SOLID_BOTTOM = int(rows_any.max())


def sx(points):
    return [(x + DX, *rest) for x, *rest in points]


geometry = {
    'width': w,
    'height': h,
    'network': {'nodes': nodes, 'links': links, 'origin': 13},
    'ecg': sx([(450, 355), (481, 356), (488, 343), (492.5, 357), (497, 354.5), (502.5, 371), (511, 281), (520.5, 396), (526, 357.5),
               (539, 357.5), (543, 341), (550, 359), (587.5, 360), (600, 367.5), (612.5, 385), (625, 392.5)]),
    'rollers': sx([(693.75, 407.5, 9), (748.75, 393.75, 7.5), (792, 375, 6.5), (820, 362, 5.5), (837.5, 347.5, 4.5)]),
    'belt': sx([(632, 392), (720, 371), (800, 346), (846, 326)]),
    'bars': sx([(638, 610), (671.7, 596.7), (708, 575), (745, 553), (785, 516.7)]),
    'cloud': (712 + DX, 38),
    # Lowest point of the solid sculpture (the tail tip), for aligning its visible bottom with page text.
    'solidBottom': SOLID_BOTTOM,
}
GEO.parent.mkdir(parents=True, exist_ok=True)
GEO.write_text(
    '// Generated by scripts/career-journey/build-hero-art.py. Do not edit by hand.\n'
    f'// Coordinates are pixels of the {w}x{h} hero artwork (public/career-journey/ribbon-art-{w}.*).\n\n'
    f'export const ART = {json.dumps(geometry, indent=2)} as const;\n',
    encoding='utf-8',
)
print(f'art {w}x{h}; glow pixels {len(xs)}; network links {len(links)}')
