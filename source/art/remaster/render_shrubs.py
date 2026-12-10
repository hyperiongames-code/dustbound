"""Render 18 highly detailed, 3x-supersampled hand-inked wasteland shrubs (`rm_bush_0..17.png`)
for Dustbound, replacing the smooth/round cloud-like bushes with rugged, jagged, botanical
foliage built from gnarled branching skeletons, hundreds of individually inked pointed/serrated
leaves, protruding dead twigs, thorns, dry seed stalks, and weathered berries.

Outputs:
  - source/art/remaster/cut/rm_bush_0.png .. rm_bush_17.png (RES=6 RGBA)
  - source/art/remaster/shrubs_preview.png (contact sheet of all 18 shrubs for visual QA)
"""
import math
import os
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
CUT = os.path.join(HERE, 'cut')
os.makedirs(CUT, exist_ok=True)

RES = 6
SS = 3
S = RES * SS  # 18 px per logical px -> Lanczos downsampled 3x to RES=6
OL = (23, 17, 12, 255)  # #17110c warm dark ink


def clamp8(v):
    return max(0, min(255, int(round(v))))


def shade(c, mul):
    return (clamp8(c[0] * mul), clamp8(c[1] * mul), clamp8(c[2] * mul), c[3] if len(c) > 3 else 255)


def lerp_c(c1, c2, t):
    t = max(0.0, min(1.0, float(t)))
    return tuple(clamp8(c1[i] + (c2[i] - c1[i]) * t) for i in range(4))


def draw_tapered_branch(d, pts, w0, w1, col_hi, col_dk, ink_w=3):
    """Draw an organic crooked tapered woody branch with dark ink outline and upper-left highlight."""
    if len(pts) < 2:
        return
    # Compute smooth perpendicular offsets along polyline
    n = len(pts)
    left_side = []
    right_side = []
    for i, (x, y) in enumerate(pts):
        t = i / max(1, n - 1)
        w = (w0 * (1.0 - t) + w1 * t) * 0.5
        if i == 0:
            dx, dy = pts[1][0] - x, pts[1][1] - y
        elif i == n - 1:
            dx, dy = x - pts[i - 1][0], y - pts[i - 1][1]
        else:
            dx, dy = pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1]
        ln = math.hypot(dx, dy) or 1.0
        nx, ny = -dy / ln, dx / ln
        left_side.append((x + nx * w, y + ny * w))
        right_side.append((x - nx * w, y - ny * w))

    poly = left_side + list(reversed(right_side))
    # Dark ink silhouette first
    d.polygon(poly, fill=col_dk)
    # Lit upper-left edge strip
    hi_poly = left_side + list(reversed(pts))
    d.polygon(hi_poly, fill=col_hi)
    # Crisp ink outline along both sides
    d.line(left_side, fill=OL, width=ink_w)
    d.line(right_side, fill=OL, width=ink_w)
    # Bark ridge tick marks
    if n >= 3 and w0 >= S * 0.45:
        for i in range(1, n - 1):
            d.line([pts[i], right_side[i]], fill=(30, 21, 14, 210), width=max(1, ink_w - 1))


def grow_branch(d, x, y, angle, length, w0, w1, col_hi, col_dk, rng, segs=5,
                curve=0.0, jitter=0.22, thorns=False, twigs=True):
    """Grow a crooked woody branch, returning its polyline points for foliage attachment."""
    pts = [(x, y)]
    ang = angle
    cx, cy = x, y
    step = length / segs
    for i in range(segs):
        ang += curve / segs + rng.uniform(-jitter, jitter)
        cx += math.cos(ang) * step
        cy += math.sin(ang) * step
        pts.append((cx, cy))

    draw_tapered_branch(d, pts, w0, w1, col_hi, col_dk, ink_w=max(2, int(S * 0.14)))

    # Optional sharp briar thorns along the cane
    if thorns:
        for i in range(1, len(pts) - 1):
            if rng.random() < 0.72:
                px, py = pts[i]
                nx = pts[i][0] - pts[i - 1][0]
                ny = pts[i][1] - pts[i - 1][1]
                ba = math.atan2(ny, nx)
                side = rng.choice([-1, 1])
                ta = ba + side * rng.uniform(0.95, 1.45)
                tl = rng.uniform(S * 0.38, S * 0.68)
                bw = S * 0.16
                p_tip = (px + math.cos(ta) * tl, py + math.sin(ta) * tl)
                p_l = (px + math.cos(ba) * bw, py + math.sin(ba) * bw)
                p_r = (px - math.cos(ba) * bw, py - math.sin(ba) * bw)
                d.polygon([p_l, p_tip, p_r], fill=col_dk, outline=OL)

    # Optional dead forked twig offshoots
    if twigs and w0 > S * 0.25:
        for i in range(1, len(pts) - 1):
            if rng.random() < 0.45:
                px, py = pts[i]
                nx = pts[i][0] - pts[i - 1][0]
                ny = pts[i][1] - pts[i - 1][1]
                ba = math.atan2(ny, nx) + rng.choice([-1, 1]) * rng.uniform(0.45, 0.95)
                tl = length * rng.uniform(0.26, 0.48)
                tpts = [(px, py),
                        (px + math.cos(ba) * tl * 0.55, py + math.sin(ba) * tl * 0.55),
                        (px + math.cos(ba + rng.uniform(-0.35, 0.35)) * tl,
                         py + math.sin(ba + rng.uniform(-0.35, 0.35)) * tl)]
                draw_tapered_branch(d, tpts, w0 * 0.42, max(2.0, w1 * 0.6), col_hi, col_dk, ink_w=2)

    return pts


def draw_leaf(d, cx, cy, angle, length, width, col_main, col_hi, col_dk,
              style='pointed', ink_w=2):
    """Draw a single crisp hand-inked botanical leaf (pointed, serrated, narrow, or curled)."""
    ca, sa = math.cos(angle), math.sin(angle)
    nx, ny = -sa, ca

    def pt(u, v):
        return (cx + ca * (u * length) + nx * (v * width),
                cy + sa * (u * length) + ny * (v * width))

    if style == 'serrated':
        # Jagged 7-point serrated wasteland leaf
        poly = [
            pt(0.00, 0.00),
            pt(0.24, 0.46), pt(0.32, 0.30),
            pt(0.56, 0.54), pt(0.64, 0.32),
            pt(0.84, 0.34),
            pt(1.00, 0.00),
            pt(0.84, -0.34),
            pt(0.64, -0.32), pt(0.56, -0.54),
            pt(0.32, -0.30), pt(0.24, -0.46),
        ]
    elif style == 'narrow':
        # Sharp lance-shaped sagebrush / greasewood needle-leaf
        poly = [
            pt(0.00, 0.00),
            pt(0.25, 0.34),
            pt(0.65, 0.24),
            pt(1.00, 0.00),
            pt(0.65, -0.24),
            pt(0.25, -0.34),
        ]
    elif style == 'curled':
        # Parched, asymmetrical curled dry leaf
        poly = [
            pt(0.00, 0.00),
            pt(0.22, 0.48),
            pt(0.55, 0.42),
            pt(0.82, 0.14),
            pt(1.00, -0.22),
            pt(0.68, -0.18),
            pt(0.35, -0.36),
        ]
    else:
        # Classic pointed diamond-ovate leaf
        poly = [
            pt(0.00, 0.00),
            pt(0.30, 0.50),
            pt(0.68, 0.38),
            pt(1.00, 0.00),
            pt(0.68, -0.38),
            pt(0.30, -0.50),
        ]

    d.polygon(poly, fill=col_main)
    # Two-tone sunlit upper half / shaded lower half
    upper_half = [pt(0.0, 0.0), pt(0.32, 0.44), pt(0.72, 0.28), pt(0.95, 0.0)]
    lower_half = [pt(0.0, 0.0), pt(0.95, 0.0), pt(0.72, -0.28), pt(0.32, -0.44)]
    # Upper-left light direction ~ (-0.7, -0.7)
    light_dot = nx * (-0.7) + ny * (-0.7)
    if light_dot >= 0:
        d.polygon(upper_half, fill=col_hi)
        d.polygon(lower_half, fill=col_dk)
    else:
        d.polygon(upper_half, fill=col_dk)
        d.polygon(lower_half, fill=col_hi)

    # Crisp ink outline around leaf (lighter on narrow leaves so dense tufts stay bright & readable)
    n = len(poly)
    ew = 1 if style == 'narrow' else ink_w
    for i in range(n):
        d.line([poly[i], poly[(i + 1) % n]], fill=OL, width=ew)
    # Fine midrib vein
    if style != 'narrow':
        d.line([pt(0.08, 0.0), pt(0.82, 0.0)], fill=(28, 22, 15, 165), width=1)


def draw_leaf_spray(d, cx, cy, base_angle, count, len_range, wid_range,
                    pal, dry_pal, rng, style='pointed', spread=1.8, depth_mul=1.0, dry_prob=0.18):
    """Draw a fanning botanical spray of individually inked leaves (zero round blobs!)."""
    for i in range(count):
        ang = base_angle + rng.uniform(-spread * 0.5, spread * 0.5)
        ox = cx + rng.uniform(-S * 0.55, S * 0.55)
        oy = cy + rng.uniform(-S * 0.38, S * 0.38)
        ln = rng.uniform(*len_range)
        wd = rng.uniform(*wid_range)
        use_dry = rng.random() < dry_prob
        p = dry_pal if use_dry else pal
        # Light factor based on vertical position & angle
        l_mul = depth_mul * rng.uniform(0.86, 1.12)
        c_hi = shade(p[0], l_mul)
        c_mid = shade(p[1], l_mul)
        c_dk = shade(p[2], l_mul)
        draw_leaf(d, ox, oy, ang, ln, wd, c_mid, c_hi, c_dk,
                  style='curled' if use_dry else style, ink_w=2)


def draw_berry_cluster(d, cx, cy, count, col_base, col_hi, rng):
    """Draw small weathered wild berries / rosehips tucked into foliage."""
    for _ in range(count):
        bx = cx + rng.uniform(-S * 0.75, S * 0.75)
        by = cy + rng.uniform(-S * 0.55, S * 0.55)
        r = rng.uniform(S * 0.24, S * 0.38)
        d.ellipse([bx - r - 1.5, by - r - 1.5, bx + r + 1.5, by + r + 1.5], fill=OL)
        d.ellipse([bx - r, by - r, bx + r, by + r], fill=shade(col_base, 0.72))
        d.ellipse([bx - r * 0.85, by - r * 0.85, bx + r * 0.65, by + r * 0.65], fill=col_base)
        hr = r * 0.34
        d.ellipse([bx - r * 0.55, by - r * 0.55, bx - r * 0.55 + hr * 2, by - r * 0.55 + hr * 2], fill=col_hi)


def draw_seed_stalk(d, x0, y0, angle, length, col_stem, col_head, rng, thistle=False):
    """Draw a dry wild seed stalk or spiky thistle burr poking above a shrub."""
    pts = [(x0, y0)]
    cx, cy = x0, y0
    ang = angle
    for _ in range(4):
        ang += rng.uniform(-0.18, 0.18)
        cx += math.cos(ang) * (length / 4)
        cy += math.sin(ang) * (length / 4)
        pts.append((cx, cy))
    draw_tapered_branch(d, pts, S * 0.24, S * 0.12, shade(col_stem, 1.15), col_stem, ink_w=2)
    tx, ty = pts[-1]
    if thistle:
        # Spiky dry thistle burr
        for k in range(7):
            sa = k * (math.pi * 2 / 7) + rng.uniform(-0.2, 0.2)
            sl = rng.uniform(S * 0.35, S * 0.62)
            d.line([(tx, ty), (tx + math.cos(sa) * sl, ty + math.sin(sa) * sl)], fill=OL, width=3)
            d.line([(tx, ty), (tx + math.cos(sa) * sl * 0.85, ty + math.sin(sa) * sl * 0.85)], fill=col_head, width=2)
        r = S * 0.24
        d.ellipse([tx - r, ty - r, tx + r, ty + r], fill=col_head, outline=OL)
    else:
        # Dried grass/sage seed husks along upper stalk
        for k in range(3):
            px, py = pts[-(k + 1)]
            for side in (-1, 1):
                ha = ang + side * rng.uniform(0.35, 0.75)
                draw_leaf(d, px, py, ha, S * 0.65, S * 0.22, col_head, shade(col_head, 1.15),
                          shade(col_head, 0.75), style='narrow', ink_w=2)


# ---- 6 Distinct Wasteland Botanical Species Palettes ----
# Each palette: (hi, mid, dk) — tuned for sunlit upper-left readability against wasteland ground
PAL_BRIAR   = ((132, 148,  86, 255), ( 94, 110,  62, 255), ( 56,  68,  38, 255))
PAL_SAGE    = ((176, 186, 154, 255), (138, 150, 122, 255), ( 88,  98,  78, 255))
PAL_HAWTHORN= ((146, 158,  90, 255), (108, 120,  66, 255), ( 64,  74,  42, 255))
PAL_TUMBLE  = ((196, 170, 118, 255), (156, 132,  88, 255), (104,  84,  54, 255))
PAL_GREASE  = ((158, 162,  92, 255), (120, 126,  66, 255), ( 74,  80,  42, 255))
PAL_SCORCH  = ((146, 130,  94, 255), (108,  96,  68, 255), ( 64,  56,  40, 255))
PAL_DRY     = ((182, 150,  98, 255), (140, 112,  72, 255), ( 90,  70,  44, 255))

BARK_DARK   = ((110,  86,  64, 255), ( 68,  52,  38, 255))
BARK_GREY   = ((138, 126, 108, 255), ( 88,  78,  66, 255))
BARK_DRY    = ((148, 122,  86, 255), ( 96,  76,  52, 255))
BARK_CHAR   = (( 86,  74,  62, 255), ( 48,  40,  34, 255))


def render_rugged_shrub(idx):
    """Render one of 18 distinct, jagged, hand-inked wasteland shrubs."""
    rng = random.Random(9100 + idx * 137)
    species = idx // 3   # 0..5
    sub = idx % 3        # 0..2

    # Canvas size in supersampled px
    W, H = int(34 * S), int(28 * S)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    bx = W * 0.50 + rng.uniform(-S * 0.8, S * 0.8)
    by = H * 0.84

    # Species configuration
    if species == 0:
        # 0..2: Thorny Briar / Bramble Thicket
        pal, bark = PAL_BRIAR, BARK_DARK
        leaf_style = 'serrated'
        n_canes = 6 + sub
        thorns = True
        has_berries = True
        berry_col = ((156, 54, 42, 255), (218, 118, 96, 255))
        dry_prob = 0.20
    elif species == 1:
        # 3..5: Gnarled Desert Sagebrush
        pal, bark = PAL_SAGE, BARK_GREY
        leaf_style = 'narrow'
        n_canes = 5 + sub
        thorns = False
        has_berries = False
        dry_prob = 0.16
    elif species == 2:
        # 6..8: Wild Hawthorn / Berry Scrub
        pal, bark = PAL_HAWTHORN, BARK_DARK
        leaf_style = 'serrated'
        n_canes = 6 + sub
        thorns = False
        has_berries = True
        berry_col = ((176, 62, 40, 255), (232, 134, 96, 255))
        dry_prob = 0.24
    elif species == 3:
        # 9..11: Parched Tumble-Scrub / Dead Thistle
        pal, bark = PAL_TUMBLE, BARK_DRY
        leaf_style = 'curled'
        n_canes = 7 + sub
        thorns = True
        has_berries = False
        dry_prob = 0.55
    elif species == 4:
        # 12..14: Spiny Desert Greasewood / Buckthorn
        pal, bark = PAL_GREASE, BARK_GREY
        leaf_style = 'narrow'
        n_canes = 7 + sub
        thorns = True
        has_berries = False
        dry_prob = 0.22
    else:
        # 15..17: Wind-Bent Ash-Dusted Heath Scrub
        pal, bark = PAL_SCORCH, BARK_CHAR
        leaf_style = 'pointed'
        n_canes = 6 + sub
        thorns = False
        has_berries = (sub == 2)
        berry_col = ((168, 94, 44, 255), (222, 152, 92, 255))
        dry_prob = 0.36

    # Asymmetry / wind lean per variant
    lean = (sub - 1) * 0.22 + (0.28 if species == 5 else 0.0)

    # 1. Splayed gnarled root crown & exposed base roots
    for r_i in range(rng.randint(3, 5)):
        ra = math.pi * 0.06 + (r_i / 4.0) * math.pi * 0.88 + rng.uniform(-0.15, 0.15)
        rlen = rng.uniform(S * 2.2, S * 4.4)
        rx = bx + math.cos(ra) * rlen * (1 if r_i % 2 == 0 else -1)
        ry = by + rng.uniform(-S * 0.3, S * 0.8)
        rpts = [(bx + rng.uniform(-S * 0.5, S * 0.5), by - S * 0.4),
                ((bx + rx) * 0.5, by + rng.uniform(-S * 0.2, S * 0.4)),
                (rx, ry)]
        draw_tapered_branch(d, rpts, S * 0.95, S * 0.22, bark[0], bark[1], ink_w=3)

    # 2. Dark deep interior shadow twigs + back-layer foliage (creates rich depth & crevices)
    branches = []
    for i in range(n_canes):
        u = (i + 0.5) / n_canes
        # Spread from left (-2.85 rad) to right (-0.28 rad), asymmetrical!
        ang = -math.pi * 0.90 + u * math.pi * 0.80 + lean + rng.uniform(-0.16, 0.16)
        # Varied lengths so silhouette is jagged & irregular, NEVER a dome!
        if species == 0:  # arching briar canes
            ln = S * rng.uniform(7.0, 12.2)
            crv = rng.choice([-1, 1]) * rng.uniform(0.55, 1.15)
        elif species == 3:  # tangled sprawl
            ln = S * rng.uniform(6.2, 11.4)
            crv = rng.uniform(-0.9, 0.9)
        else:
            ln = S * rng.uniform(6.0, 11.2) * (0.72 + 0.45 * rng.random())
            crv = rng.uniform(-0.65, 0.65) + lean * 0.4

        sx = bx + rng.uniform(-S * 1.4, S * 1.4)
        sy = by - rng.uniform(0, S * 0.8)
        pts = grow_branch(d, sx, sy, ang, ln, S * rng.uniform(0.68, 1.05), S * 0.18,
                          bark[0], bark[1], rng, segs=5, curve=crv,
                          jitter=0.28, thorns=thorns, twigs=True)
        branches.append((ang, pts))

    # 3. Back-layer dark leaf clusters along inner/lower branch nodes
    for ang, pts in branches:
        for node_idx in (1, 2, 3):
            px, py = pts[node_idx]
            if rng.random() < 0.82:
                draw_leaf_spray(
                    d, px, py, ang,
                    count=rng.randint(5, 8) if species != 3 else rng.randint(3, 5),
                    len_range=(S * 1.6, S * 3.1) if leaf_style != 'narrow' else (S * 1.8, S * 3.5),
                    wid_range=(S * 0.75, S * 1.35) if leaf_style != 'narrow' else (S * 0.36, S * 0.68),
                    pal=pal, dry_pal=PAL_DRY, rng=rng, style=leaf_style,
                    spread=2.2, depth_mul=0.68, dry_prob=dry_prob,
                )

    # 4. Mid-layer exposed crooked branches & protruding dead twigs (gives rugged wasteland texture!)
    for _ in range(rng.randint(3, 5)):
        ang = -math.pi * 0.86 + rng.uniform(0.0, math.pi * 0.72) + lean
        ln = S * rng.uniform(7.5, 13.0)
        grow_branch(d, bx + rng.uniform(-S * 1.2, S * 1.2), by - S * 0.6,
                    ang, ln, S * 0.52, S * 0.12, bark[0], bark[1], rng,
                    segs=5, curve=rng.uniform(-0.7, 0.7), jitter=0.32,
                    thorns=thorns, twigs=True)

    # 5. Mid & foreground crisp individual leaf sprays (jagged silhouette, varied density!)
    for b_idx, (ang, pts) in enumerate(branches):
        # Leave some branch tips bare/dead for natural wasteland grit!
        tip_bare = (species in (0, 3, 5) and b_idx % 3 == 0)
        nodes = [2, 3, 4] if tip_bare else [2, 3, 4, 5]
        for node_idx in nodes:
            px, py = pts[node_idx]
            # Vertical height controls sunlight
            ht = max(0.0, min(1.0, (by - py) / (11.5 * S)))
            depth_mul = 0.80 + ht * 0.34
            cnt = rng.randint(5, 9) if species != 3 else rng.randint(3, 6)
            if species == 4:  # dense spiky needle tufts
                cnt = rng.randint(8, 13)
            draw_leaf_spray(
                d, px, py, ang,
                count=cnt,
                len_range=(S * 1.5, S * 3.0) if leaf_style != 'narrow' else (S * 1.7, S * 3.4),
                wid_range=(S * 0.68, S * 1.28) if leaf_style != 'narrow' else (S * 0.30, S * 0.58),
                pal=pal, dry_pal=PAL_DRY, rng=rng, style=leaf_style,
                spread=2.1, depth_mul=depth_mul, dry_prob=dry_prob,
            )

    # 6. Optional weathered berries / rosehips tucked organically among leaves
    if has_berries:
        n_cl = rng.randint(3, 5)
        for _ in range(n_cl):
            _, pts = rng.choice(branches)
            px, py = pts[rng.choice([2, 3, 4])]
            draw_berry_cluster(d, px, py, rng.randint(2, 4), berry_col[0], berry_col[1], rng)

    # 7. Optional dry seed stalks / spiky thistle burrs poking irregularly above
    if species in (1, 3, 5):
        for _ in range(rng.randint(2, 4)):
            _, pts = rng.choice(branches)
            px, py = pts[rng.choice([3, 4])]
            sa = -math.pi * 0.5 + lean * 0.7 + rng.uniform(-0.42, 0.42)
            draw_seed_stalk(d, px, py, sa, S * rng.uniform(3.2, 5.8),
                            bark[1], PAL_TUMBLE[0], rng, thistle=(species == 3))

    # 8. Fine tactile dust/grain + crisp outer silhouette ink pass
    arr = np.array(im, dtype=np.float32)
    mask = arr[..., 3] > 120
    lum = arr[..., :3].mean(axis=2)
    not_ink = mask & (lum > 42)
    nrng = np.random.default_rng(7700 + idx)
    grain = nrng.normal(0.0, 4.8, (H, W)).astype(np.float32)
    arr[..., :3] = np.where(not_ink[..., None], np.clip(arr[..., :3] + grain[..., None], 0, 255), arr[..., :3])

    st = nd.generate_binary_structure(2, 2)
    dil = nd.binary_dilation(arr[..., 3] > 110, structure=st, iterations=2)
    out = np.zeros_like(arr, dtype=np.uint8)
    out[dil] = OL
    base = Image.fromarray(out)
    base.alpha_composite(Image.fromarray(arr.astype(np.uint8)))

    # Tight crop & 3x Lanczos downsample to RES=6
    bbox = base.getbbox()
    pad = int(S * 0.25)
    crop = base.crop((
        max(0, bbox[0] - pad),
        max(0, bbox[1] - pad),
        min(W, bbox[2] + pad),
        min(H, bbox[3] + pad),
    ))
    tw = max(1, int(round(crop.width / SS)))
    th = max(1, int(round(crop.height / SS)))
    return crop.resize((tw, th), Image.LANCZOS)


def make_contact(imgs, cols=6, bg=(204, 190, 168, 255)):
    mw = max(i.width for i in imgs) + 20
    mh = max(i.height for i in imgs) + 20
    rows = (len(imgs) + cols - 1) // cols
    sheet = Image.new('RGBA', (mw * cols, mh * rows), bg)
    for k, im in enumerate(imgs):
        r, c = divmod(k, cols)
        x = c * mw + (mw - im.width) // 2
        y = r * mh + (mh - im.height) // 2
        sheet.alpha_composite(im, (x, y))
    return sheet


def main():
    imgs = []
    for i in range(18):
        im = render_rugged_shrub(i)
        im.save(os.path.join(CUT, f'rm_bush_{i}.png'), optimize=True)
        imgs.append(im)
    make_contact(imgs, cols=6).save(os.path.join(HERE, 'shrubs_preview.png'))
    print(f'Rendered 18 rugged wasteland shrubs -> {CUT}/rm_bush_0..17.png')
    print('Sample sizes:', [im.size for im in imgs[:6]])


if __name__ == '__main__':
    main()
