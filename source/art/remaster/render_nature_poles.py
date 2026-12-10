"""Render AAA hand-inked post-apocalyptic wasteland trees (realistic dead/dying pines,
blast-snapped snags, hardy desert scrub oaks — ZERO spooky curls!), lush sculpted
hand-inked desert shrubs & yuccas, and richly detailed wooden electrical utility poles.

Uses true two-pass ink-artist rendering at 3x supersampling (18 px / logical px -> RES=6):
  1. Paint seamless organic wood/foliage shapes onto layer buffers (zero ugly joint dots!).
  2. Extract exact morphological outer ink contour (#17110c) around unified masses.
  3. Paint directional sunlit shading, bark grooves, interior ink scallops, rust mottling & highlights.
"""
import os, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
CUT = os.path.join(HERE, 'cut')
os.makedirs(CUT, exist_ok=True)

RES = 6
SS = 3
S = RES * SS  # 18 px per logical px
OL = (23, 17, 12, 255)


def rgba(hex_s, a=255):
    h = hex_s.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def lerp_col(c1, c2, t):
    t = max(0.0, min(1.0, t))
    return tuple(int(round(c1[i] + (c2[i] - c1[i]) * t)) for i in range(4))


def add_ink_outline(layer_im, thickness=3, ol_col=OL):
    """Wrap an RGBA layer with a crisp, seamless outer ink contour using morphological dilation."""
    arr = np.array(layer_im)
    mask = arr[..., 3] > 90
    if not mask.any():
        return layer_im
    struct = nd.generate_binary_structure(2, 2)
    dil = nd.binary_dilation(mask, structure=struct, iterations=thickness)
    out = np.zeros_like(arr)
    out[dil] = ol_col
    # Composite original layer cleanly on top of the ink silhouette
    base = Image.fromarray(out)
    base.alpha_composite(layer_im)
    return base


def paint_limb_seamless(draw, pts, w0, w1, c_lit, c_mid, c_shd, grain_rng=None, flat_base=False):
    """Paint a smooth, shaded tapered limb WITHOUT outer black outline (outlined cleanly as a unified pass!)."""
    n = len(pts) - 1
    if n < 1:
        return
    left, right = [], []
    for i, (x, y) in enumerate(pts):
        t = i / n
        w = (w0 * (1 - t) + w1 * t) * 0.5
        if i == 0:
            dx, dy = pts[1][0] - x, pts[1][1] - y
        elif i == n:
            dx, dy = x - pts[i - 1][0], y - pts[i - 1][1]
        else:
            dx, dy = pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1]
        L = math.hypot(dx, dy) or 1.0
        nx, ny = -dy / L, dx / L
        # Sun from top-left: left side is (-x, -y)
        if abs(dy) >= abs(dx) * 0.7:
            if nx > 0:
                nx, ny = -nx, -ny
        else:
            if ny > 0:
                nx, ny = -nx, -ny
        left.append((x + nx * w, y + ny * w))
        right.append((x - nx * w, y - ny * w))

    # Shaded body
    draw.polygon(left + list(reversed(right)), fill=c_shd)
    # Smooth round joint fill at start/end (in wood color, NOT black!)
    if not flat_base:
        r0 = w0 * 0.48
        draw.ellipse([pts[0][0] - r0, pts[0][1] - r0, pts[0][0] + r0, pts[0][1] + r0], fill=c_mid)
    r1 = w1 * 0.46
    draw.ellipse([pts[-1][0] - r1, pts[-1][1] - r1, pts[-1][0] + r1, pts[-1][1] + r1], fill=c_mid)

    # Midtone 74% from lit side
    mid_r = [((left[i][0] * 0.26 + right[i][0] * 0.74), (left[i][1] * 0.26 + right[i][1] * 0.74)) for i in range(len(pts))]
    draw.polygon(left + list(reversed(mid_r)), fill=c_mid)
    # Sunlit edge 32% on lit side
    lit_r = [((left[i][0] * 0.68 + right[i][0] * 0.32), (left[i][1] * 0.68 + right[i][1] * 0.32)) for i in range(len(pts))]
    draw.polygon(left + list(reversed(lit_r)), fill=c_lit)

    # Organic furrowed bark texture lines
    if grain_rng is not None and w0 > 12:
        ng = max(3, int(w0 / 13))
        for g_i in range(ng):
            frac = 0.14 + 0.72 * (g_i / max(1, ng - 1)) + (grain_rng.random() - 0.5) * 0.08
            gpts = []
            for i in range(len(pts)):
                px = left[i][0] * (1 - frac) + right[i][0] * frac + (grain_rng.random() - 0.5) * 2.2
                py = left[i][1] * (1 - frac) + right[i][1] * frac
                gpts.append((px, py))
            for i in range(len(gpts) - 1):
                if grain_rng.random() < 0.75:
                    col = (28, 20, 13, 170) if frac > 0.32 else (238, 224, 198, 55)
                    draw.line([gpts[i], gpts[i + 1]], fill=col, width=max(1, int(w0 * 0.045)))


def paint_foliage_mass(im_size, pillows, pal, rng, needle=False, ol_px=3):
    """Paint a cohesive, sculpted hand-inked botanical foliage mass (zero floating confetti!).
    pillows: list of (cx, cy, rx, ry) defining overlapping domes.
    pal: (deep_shd, dark_mid, mid, lit, bright_hi)
    """
    layer = Image.new('RGBA', im_size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    # Sort pillows top-to-bottom (back-to-front)
    pillows = sorted(pillows, key=lambda p: p[1])

    if needle:
        # Organic horizontal pine-needle bough sprays (layered irregular clumps, never circular fans!)
        for cx, cy, rx, ry in pillows:
            for k in range(22):
                ox = cx + rng.uniform(-0.75, 0.75) * rx
                oy = cy + rng.uniform(-0.45, 0.45) * ry
                ang = rng.uniform(-0.35, 0.35) + (0.0 if ox >= cx else math.pi)
                llen = rng.uniform(0.32, 0.58) * rx
                x1 = ox + math.cos(ang) * llen
                y1 = oy + math.sin(ang) * llen * 0.65 - ry * 0.08
                lit = -(oy - cy) / max(1, ry) * 0.65 - (ox - cx) / max(1, rx) * 0.35
                col = pal[0] if lit < -0.15 else pal[1] if lit < 0.22 else pal[2] if lit < 0.55 else pal[3]
                d.line([(ox, oy), (x1, y1)], fill=col, width=max(5, int(ry * 0.36)))
            # Irregular shaded pine cluster puffs along top
            for k in range(8):
                ox = cx + rng.uniform(-0.62, 0.62) * rx
                oy = cy + rng.uniform(-0.42, 0.20) * ry
                lr = rng.uniform(0.18, 0.30) * rx
                d.ellipse([ox - lr, oy - lr * 0.55, ox + lr, oy + lr * 0.55], fill=pal[3 if k % 2 else 4])
                d.arc([ox - lr, oy - lr * 0.55, ox + lr, oy + lr * 0.55], 20, 170, fill=(23, 17, 12, 150), width=2)
        return add_ink_outline(layer, thickness=ol_px)

    # Broadleaf / sagebrush sculpted scalloped pillows:
    # 1. Build a dense, cohesive shaded dome of overlapping scalloped leaf lobes
    for cx, cy, rx, ry in pillows:
        # Deep underside lobe cluster
        for k in range(16):
            a = rng.uniform(0, math.tau)
            dist = rng.uniform(0.15, 0.82)
            lx = cx + math.cos(a) * rx * dist
            ly = cy + math.sin(a) * ry * dist + ry * 0.12
            lr = rng.uniform(0.28, 0.46) * rx
            d.ellipse([lx - lr, ly - lr * 0.78, lx + lr, ly + lr * 0.78], fill=pal[0])
        # Midtone body lobes
        for k in range(20):
            a = rng.uniform(0, math.tau)
            dist = rng.uniform(0.0, 0.78)
            lx = cx + math.cos(a) * rx * dist - rx * 0.04
            ly = cy + math.sin(a) * ry * dist - ry * 0.04
            lr = rng.uniform(0.24, 0.42) * rx
            col = pal[1] if ly > cy + ry * 0.05 else pal[2]
            d.ellipse([lx - lr, ly - lr * 0.78, lx + lr, ly + lr * 0.78], fill=col)
        # Sunlit top-left leaf scallops
        for k in range(14):
            a = rng.uniform(-math.pi * 0.95, 0.15)
            dist = rng.uniform(0.1, 0.72)
            lx = cx + math.cos(a) * rx * dist - rx * 0.1
            ly = cy + math.sin(a) * ry * dist - ry * 0.14
            lr = rng.uniform(0.20, 0.34) * rx
            col = pal[3] if k % 3 else pal[4]
            d.ellipse([lx - lr, ly - lr * 0.76, lx + lr, ly + lr * 0.76], fill=col)
        # Hand-inked scalloped leaf crease arcs inside the foliage pillow (signature comic look!)
        for k in range(11):
            lx = cx + rng.uniform(-0.68, 0.62) * rx
            ly = cy + rng.uniform(-0.55, 0.52) * ry
            lr = rng.uniform(0.18, 0.30) * rx
            d.arc([lx - lr, ly - lr * 0.75, lx + lr, ly + lr * 0.75],
                  start=rng.randint(15, 65), end=rng.randint(135, 195),
                  fill=(23, 17, 12, 165), width=max(2, int(ol_px * 0.8)))

    return add_ink_outline(layer, thickness=ol_px)


# ==============================================================================
# 1. REALISTIC POST-APOCALYPTIC WASTELAND TREES (8 variants — authentic Fallout/Long Dark!)
# ==============================================================================
TREE_BARK = [
    (rgba('#a29078'), rgba('#766650'), rgba('#483c2c')),  # sun-bleached pine grey-brown
    (rgba('#aba498'), rgba('#807a70'), rgba('#4e4a44')),  # weathered silver-ash deadwood
    (rgba('#927658'), rgba('#66503a'), rgba('#3c2c1e')),  # dry ponderosa brown
    (rgba('#8c8070'), rgba('#62584c'), rgba('#3a342c')),  # scorched charcoal-grey timber
]

NEEDLE_PALS = [
    (rgba('#3a2e18'), rgba('#584626'), rgba('#786036'), rgba('#9a7e4a'), rgba('#b89a60')),  # dry rust-brown pine needles
    (rgba('#2e381c'), rgba('#44522a'), rgba('#60703a'), rgba('#7e8e4e'), rgba('#9cac66')),  # hardy dusty olive pine needles
]
LEAF_PALS = [
    (rgba('#3c361e'), rgba('#58502c'), rgba('#766c3c'), rgba('#948850'), rgba('#b0a468')),  # parched dry golden-olive scrub
    (rgba('#323a22'), rgba('#485430'), rgba('#627042'), rgba('#7c8a56'), rgba('#96a26c')),  # dusty sun-bleached sage-olive
    (rgba('#46301c'), rgba('#664628'), rgba('#865e38'), rgba('#a2784a'), rgba('#ba9262')),  # scorched dry ochre-rust foliage
]


def bezier_pts(p0, p1, p2, steps=8):
    out = []
    for i in range(steps + 1):
        t = i / steps
        u = 1 - t
        out.append((u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
                    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]))
    return out


def render_wasteland_tree(variant):
    rng = random.Random(4200 + variant * 139)
    LW, LH = 50, 64
    im_sz = (LW * S, LH * S)
    cx = LW * S * 0.5
    by = (LH - 4.2) * S
    bark = TREE_BARK[variant % len(TREE_BARK)]

    wood = Image.new('RGBA', im_sz, (0, 0, 0, 0))
    dw = ImageDraw.Draw(wood)
    foliage_pillows = []
    foliage_pal = None
    is_needle = False

    if variant in (0, 1, 2):
        # --- REALISTIC DEAD / DYING WASTELAND PINE ---
        lean = rng.uniform(-0.055, 0.055)
        H = rng.uniform(44, 52) * S
        w0 = rng.uniform(3.8, 4.5) * S
        w1 = 0.55 * S
        trunk = []
        steps = 12
        for i in range(steps + 1):
            t = i / steps
            x = cx + lean * H * t + math.sin(t * 2.8 + variant * 1.3) * 0.7 * S
            y = by - H * t
            trunk.append((x, y))

        # Flared grounded roots seamlessly blending into trunk
        for side, rlen in [(-1.0, 6.2), (-0.45, 4.4), (0.45, 4.6), (1.0, 6.0)]:
            rx = cx + side * rlen * S * rng.uniform(0.85, 1.15)
            ry = by + rng.uniform(0.2, 1.2) * S
            pts_r = bezier_pts((cx + side * 0.5 * S, by - 4.5 * S),
                               (cx + side * rlen * 0.45 * S, by - 0.8 * S), (rx, ry), 6)
            paint_limb_seamless(dw, pts_r, w0 * 0.48, 0.42 * S, *bark)

        paint_limb_seamless(dw, trunk, w0, w1, *bark, grain_rng=rng, flat_base=True)

        # Natural asymmetric pine boughs (gentle downward sag near trunk, slightly upturned dry tips!)
        is_needle = True
        foliage_pal = NEEDLE_PALS[variant % len(NEEDLE_PALS)]
        n_tiers = 8
        for ti in range(n_tiers):
            t = 0.26 + 0.68 * (ti / (n_tiers - 1))
            idx_f = t * steps
            i0 = min(steps - 1, int(idx_f))
            fr = idx_f - i0
            bx = trunk[i0][0] * (1 - fr) + trunk[i0 + 1][0] * fr
            by_ = trunk[i0][1] * (1 - fr) + trunk[i0 + 1][1] * fr
            # Asymmetric staggered heights for left & right boughs so it NEVER looks like a ladder!
            for side in (-1, 1):
                if rng.random() < 0.22:
                    continue
                y_jit = rng.uniform(-1.8, 1.8) * S
                by2 = by_ + y_jit
                max_l = (15.5 * (1.0 - t * 0.74) + 2.6) * S
                blen = max_l * rng.uniform(0.58, 1.12)
                sag = blen * rng.uniform(0.18, 0.34) if t < 0.75 else blen * rng.uniform(-0.08, 0.14)
                tip_up = -blen * rng.uniform(0.06, 0.18)
                p0 = (bx, by2)
                p1 = (bx + side * blen * 0.55, by2 + sag)
                p2 = (bx + side * blen, by2 + sag * 0.65 + tip_up)
                bw = w0 * (1 - t * 0.68) * 0.34
                bpts = bezier_pts(p0, p1, p2, 6)
                paint_limb_seamless(dw, bpts, bw, max(0.32 * S, bw * 0.24), *bark)
                # Natural fine broken pine branchlets
                for sub_i in range(2):
                    sp = bpts[rng.choice((2, 3, 4))]
                    slen = rng.uniform(2.5, 5.0) * S * (1 - t * 0.35)
                    sang = (-0.55 if sub_i == 0 else 0.42) if side > 0 else (math.pi + (0.55 if sub_i == 0 else -0.42))
                    spts = bezier_pts(sp, (sp[0] + math.cos(sang) * slen * 0.5, sp[1] + math.sin(sang) * slen * 0.5 + 0.5 * S),
                                      (sp[0] + math.cos(sang) * slen, sp[1] + math.sin(sang) * slen), 4)
                    paint_limb_seamless(dw, spts, bw * 0.48, 0.22 * S, *bark)
                # Sparse surviving pine needle fans on variants 0 and 1 (variant 2 is a sun-bleached bare dead pine)
                if variant != 2 and rng.random() < 0.68:
                    foliage_pillows.append((p2[0] - side * blen * 0.22, p2[1] - 0.5 * S,
                                            rng.uniform(3.4, 5.4) * S, rng.uniform(1.8, 2.7) * S))
        if variant == 1:
            foliage_pillows.append((trunk[-1][0], trunk[-1][1] + 2.0 * S, 4.2 * S, 2.8 * S))

    elif variant in (3, 4):
        # --- BLAST-SNAPPED / STORM-BROKEN WASTELAND TIMBER SNAG ---
        lean = rng.uniform(-0.08, 0.08)
        H = rng.uniform(30, 38) * S
        w0 = rng.uniform(5.0, 5.8) * S
        w1 = rng.uniform(2.9, 3.5) * S
        trunk = [(cx + lean * H * (i / 8) + math.sin(i * 0.5) * 0.4 * S, by - H * (i / 8)) for i in range(9)]

        for side, rlen in [(-1.0, 7.2), (-0.45, 5.0), (0.45, 5.2), (1.0, 6.8)]:
            pts_r = bezier_pts((cx + side * 0.6 * S, by - 5.0 * S),
                               (cx + side * rlen * 0.45 * S, by - 0.7 * S),
                               (cx + side * rlen * S, by + rng.uniform(0.2, 1.3) * S), 6)
            paint_limb_seamless(dw, pts_r, w0 * 0.48, 0.45 * S, *bark)

        paint_limb_seamless(dw, trunk, w0, w1, *bark, grain_rng=rng, flat_base=True)

        # Jagged splintered pale wood break at sheared top
        tx, ty = trunk[-1]
        hw = w1 * 0.50
        splint = [
            (tx - hw, ty + 1.2 * S), (tx - hw * 0.9, ty - 3.8 * S),
            (tx - hw * 0.35, ty - 1.4 * S), (tx + hw * 0.08, ty - 5.8 * S),
            (tx + hw * 0.52, ty - 1.8 * S), (tx + hw * 0.88, ty - 3.2 * S),
            (tx + hw, ty + 1.2 * S),
        ]
        dw.polygon(splint, fill=rgba('#cbb694'))
        dw.polygon(splint[3:] + [(tx, ty + 1.2 * S)], fill=rgba('#9c8666'))
        dw.line([splint[1], (tx - hw * 0.5, ty + 2.5 * S)], fill=(35, 25, 16, 175), width=3)
        dw.line([splint[3], (tx + hw * 0.1, ty + 3.2 * S)], fill=(35, 25, 16, 175), width=3)

        # Sturdy angular broken stub limbs (natural deadwood — zero spooky curls)
        stubs = [(-1, 0.44, 11.0, -0.45), (1, 0.60, 12.5, -0.32), (-1, 0.76, 8.8, -0.58)]
        if variant == 4:
            stubs.append((1, 0.36, 7.8, -0.22))
        for side, t, l_log, ang_y in stubs:
            bx = cx + lean * H * t
            by_ = by - H * t
            blen = l_log * S
            p0 = (bx, by_)
            p1 = (bx + side * blen * 0.52, by_ + blen * ang_y * 0.40)
            p2 = (bx + side * blen, by_ + blen * ang_y)
            paint_limb_seamless(dw, bezier_pts(p0, p1, p2, 6), w0 * 0.34, 0.72 * S, *bark)
            paint_limb_seamless(dw, bezier_pts(p1, (p1[0] + side * 2.2 * S, p1[1] - 1.8 * S),
                                               (p1[0] + side * 4.5 * S, p1[1] - 4.0 * S), 4),
                                w0 * 0.18, 0.34 * S, *bark)

    else:
        # --- HARDY WASTELAND SCRUB OAK / DESERT COTTONWOOD (dense sculpted dry canopy!) ---
        lean = rng.uniform(-0.06, 0.06)
        H = rng.uniform(21, 25) * S
        w0 = rng.uniform(4.6, 5.3) * S
        w1 = rng.uniform(2.8, 3.4) * S
        trunk = [(cx + lean * H * (i / 8) + math.sin(i * 0.45 + variant) * 0.5 * S, by - H * (i / 8)) for i in range(9)]

        for side, rlen in [(-1.0, 6.8), (-0.45, 4.8), (0.45, 5.0), (1.0, 6.6)]:
            pts_r = bezier_pts((cx + side * 0.6 * S, by - 4.5 * S),
                               (cx + side * rlen * 0.45 * S, by - 0.7 * S),
                               (cx + side * rlen * S, by + rng.uniform(0.2, 1.2) * S), 6)
            paint_limb_seamless(dw, pts_r, w0 * 0.46, 0.42 * S, *bark)

        paint_limb_seamless(dw, trunk, w0, w1, *bark, grain_rng=rng, flat_base=True)

        top_x, top_y = trunk[-1]
        foliage_pal = LEAF_PALS[(variant - 5) % len(LEAF_PALS)]
        arms = [(-0.96, 15.5), (-0.42, 18.0), (0.20, 17.5), (0.86, 15.0)]
        for a_off, l_log in arms:
            ang = -math.pi * 0.5 + a_off + rng.uniform(-0.08, 0.08)
            blen = l_log * S
            p0 = (top_x, top_y + 1.5 * S)
            p1 = (top_x + math.cos(ang) * blen * 0.52, top_y + math.sin(ang) * blen * 0.52)
            p2 = (top_x + math.cos(ang + rng.uniform(-0.1, 0.1)) * blen,
                  top_y + math.sin(ang + rng.uniform(-0.1, 0.1)) * blen)
            paint_limb_seamless(dw, bezier_pts(p0, p1, p2, 6), w1 * 0.65, 0.55 * S, *bark)
            foliage_pillows.append((p2[0], p2[1], rng.uniform(6.4, 8.6) * S, rng.uniform(4.4, 5.8) * S))
            for sgn in (-1, 1):
                if rng.random() < 0.25:
                    continue
                ang2 = ang + sgn * rng.uniform(0.35, 0.55)
                l2 = blen * rng.uniform(0.42, 0.58)
                f2 = (p1[0] + math.cos(ang2) * l2, p1[1] + math.sin(ang2) * l2)
                paint_limb_seamless(dw, bezier_pts(p1, ((p1[0] + f2[0]) * 0.5, (p1[1] + f2[1]) * 0.5), f2, 4),
                                    w1 * 0.34, 0.35 * S, *bark)
                foliage_pillows.append((f2[0], f2[1], rng.uniform(5.2, 7.2) * S, rng.uniform(3.6, 4.8) * S))
        # Add central connecting crown dome so canopy reads as a lush, cohesive desert tree
        foliage_pillows.append((top_x, top_y - 13.5 * S, 8.2 * S, 5.4 * S))

    # Unified seamless ink contour around the entire tree skeleton!
    out = add_ink_outline(wood, thickness=3)

    # Composite cohesive hand-inked foliage mass over the branches!
    if foliage_pillows and foliage_pal is not None:
        fol = paint_foliage_mass(im_sz, foliage_pillows, foliage_pal, rng, needle=is_needle, ol_px=3)
        out.alpha_composite(fol)

    # Small dry grass blades anchored neatly around the root flare
    grass = Image.new('RGBA', im_sz, (0, 0, 0, 0))
    dg = ImageDraw.Draw(grass)
    for k in range(11):
        gx = cx + rng.uniform(-7.0, 7.0) * S
        gy = by + rng.uniform(0.0, 1.4) * S
        gh = rng.uniform(2.0, 4.2) * S
        gl = rng.uniform(-1.8, 1.8) * S
        dg.line([(gx, gy), (gx + gl * 0.5, gy - gh * 0.6), (gx + gl, gy - gh)],
                fill=rgba('#a29456' if k % 2 else '#7e763e'), width=max(4, int(0.38 * S)))
    out.alpha_composite(add_ink_outline(grass, thickness=2))

    bb = out.getbbox()
    out = out.crop(bb)
    return out.resize((max(1, round(out.width / SS)), max(1, round(out.height / SS))), Image.LANCZOS)


# ==============================================================================
# 2. SCULPTED, ULTRA-CRISP HAND-INKED DESERT SHRUBS & YUCCAS (12 shrubs + 4 yuccas!)
# ==============================================================================
SHRUB_PALS = {
    'sage':    (rgba('#2e3824'), rgba('#4c5c3e'), rgba('#6c7e58'), rgba('#8fa076'), rgba('#b4c29a')),
    'scrub':   (rgba('#3c361c'), rgba('#5c542c'), rgba('#7c723e'), rgba('#9e9254'), rgba('#bfb270')),
    'bramble': (rgba('#2a321a'), rgba('#425028'), rgba('#5e6e38'), rgba('#7c8c4c'), rgba('#9aa864')),
    'salt':    (rgba('#4c3c20'), rgba('#705a32'), rgba('#947a46'), rgba('#b69a5e'), rgba('#d2b87a')),
}


def render_shrub(variant):
    """Render one crisp, sculpted hand-inked wasteland shrub (ZERO blur, ZERO floating leaves!)."""
    rng = random.Random(6200 + variant * 97)
    kind = variant // 3
    LW, LH = 28, 24
    im_sz = (LW * S, LH * S)
    cx = LW * S * 0.5
    by = (LH - 2.6) * S
    stem_c = (rgba('#8e7658'), rgba('#64503a'), rgba('#3c2e1e'))

    # 1. Sturdy woody base stems (seamless unified silhouette!)
    wood = Image.new('RGBA', im_sz, (0, 0, 0, 0))
    dw = ImageDraw.Draw(wood)
    n_stems = 5 if kind != 3 else 7
    for i in range(n_stems):
        a = -math.pi * (0.16 + 0.68 * i / max(1, n_stems - 1)) + rng.uniform(-0.1, 0.1)
        l = rng.uniform(5.2, 8.2) * S
        p0 = (cx + (i - (n_stems - 1) * 0.5) * 0.6 * S, by)
        p1 = (cx + math.cos(a) * l * 0.5, by + math.sin(a) * l * 0.55)
        p2 = (cx + math.cos(a) * l, by + math.sin(a) * l * 0.9)
        paint_limb_seamless(dw, bezier_pts(p0, p1, p2, 5), 1.3 * S, 0.35 * S, *stem_c, flat_base=True)
    out = add_ink_outline(wood, thickness=2)

    if kind == 0:
        # --- DESERT SAGEBRUSH (lush silver-sage scalloped foliage pillows + dry golden flower spikes!) ---
        pillows = [
            (cx - 5.2 * S, by - 5.2 * S, 4.8 * S, 3.6 * S),
            (cx + 5.2 * S, by - 5.0 * S, 4.8 * S, 3.6 * S),
            (cx - 2.8 * S, by - 8.2 * S, 5.2 * S, 4.0 * S),
            (cx + 2.8 * S, by - 7.8 * S, 5.0 * S, 3.8 * S),
            (cx, by - 6.0 * S, 5.6 * S, 4.0 * S),
        ]
        out.alpha_composite(paint_foliage_mass(im_sz, pillows, SHRUB_PALS['sage'], rng, needle=False, ol_px=3))
        # Crisp dry sage flower spikes emerging from the crown
        sp = Image.new('RGBA', im_sz, (0, 0, 0, 0))
        ds = ImageDraw.Draw(sp)
        for k in range(3):
            sx = cx + (k - 1) * 3.2 * S + rng.uniform(-1.0, 1.0) * S
            sy = by - 9.0 * S
            top_y = sy - rng.uniform(3.2, 4.8) * S
            ds.line([(sx, sy + 1.5 * S), (sx + 0.4 * S, top_y)], fill=rgba('#8a7846'), width=5)
            for q in range(4):
                py = top_y + q * 0.85 * S
                px = sx + 0.3 * S + (0.55 * S if q % 2 else -0.55 * S)
                r = 0.55 * S
                ds.ellipse([px - r, py - r, px + r, py + r], fill=rgba('#d8b856' if q % 2 else '#b2923c'))
        out.alpha_composite(add_ink_outline(sp, thickness=2))

    elif kind == 1:
        # --- DRY WASTELAND SCRUB / CREOSOTE BUSH ---
        pillows = [
            (cx - 5.4 * S, by - 4.8 * S, 4.6 * S, 3.2 * S),
            (cx + 5.4 * S, by - 4.6 * S, 4.6 * S, 3.2 * S),
            (cx - 2.2 * S, by - 7.6 * S, 4.8 * S, 3.5 * S),
            (cx + 2.4 * S, by - 7.2 * S, 4.6 * S, 3.4 * S),
            (cx, by - 5.2 * S, 5.2 * S, 3.4 * S),
        ]
        out.alpha_composite(paint_foliage_mass(im_sz, pillows, SHRUB_PALS['scrub'], rng, needle=False, ol_px=3))

    elif kind == 2:
        # --- WASTELAND BRAMBLE / THORN BUSH WITH DRIED BERRIES ---
        pillows = [
            (cx - 5.0 * S, by - 5.0 * S, 4.8 * S, 3.6 * S),
            (cx + 5.0 * S, by - 4.8 * S, 4.8 * S, 3.6 * S),
            (cx - 2.4 * S, by - 8.0 * S, 5.0 * S, 3.8 * S),
            (cx + 2.6 * S, by - 7.6 * S, 4.8 * S, 3.6 * S),
            (cx, by - 5.8 * S, 5.4 * S, 3.8 * S),
        ]
        out.alpha_composite(paint_foliage_mass(im_sz, pillows, SHRUB_PALS['bramble'], rng, needle=False, ol_px=3))
        # Crisp crimson wasteland berries tucked INSIDE the foliage crown (never floating outside!)
        db = ImageDraw.Draw(out)
        for bx_o, by_o in [(-4.2, -5.6), (-1.4, -7.8), (1.8, -6.2), (4.2, -5.0), (0.2, -4.6), (2.8, -8.2)]:
            bx = cx + (bx_o + rng.uniform(-0.6, 0.6)) * S
            by_ = by + (by_o + rng.uniform(-0.5, 0.5)) * S
            r = 0.68 * S
            db.ellipse([bx - r - 2, by_ - r - 2, bx + r + 2, by_ + r + 2], fill=OL)
            db.ellipse([bx - r, by_ - r, bx + r, by_ + r], fill=rgba('#a23624'))
            db.ellipse([bx - r * 0.45, by_ - r * 0.5, bx, by_ - r * 0.05], fill=rgba('#e89878'))

    else:
        # --- GOLDEN DESERT SALTBUSH / DRY STEPPE SHRUB (crisp, cohesive, zero blurry smudge!) ---
        pillows = [
            (cx - 5.0 * S, by - 5.0 * S, 4.8 * S, 3.6 * S),
            (cx + 5.0 * S, by - 4.8 * S, 4.8 * S, 3.6 * S),
            (cx - 2.2 * S, by - 8.2 * S, 5.2 * S, 4.0 * S),
            (cx + 2.4 * S, by - 7.8 * S, 5.0 * S, 3.8 * S),
            (cx, by - 5.6 * S, 5.6 * S, 4.0 * S),
        ]
        out.alpha_composite(paint_foliage_mass(im_sz, pillows, SHRUB_PALS['salt'], rng, needle=False, ol_px=3))

    bb = out.getbbox()
    out = out.crop(bb)
    return out.resize((max(1, round(out.width / SS)), max(1, round(out.height / SS))), Image.LANCZOS)


def render_yucca(variant):
    """Render crisp, organically curved desert yucca / agave rosette with fibrous sword blades."""
    rng = random.Random(7400 + variant * 67)
    LW, LH = 24, 30
    im_sz = (LW * S, LH * S)
    cx = LW * S * 0.5
    by = (LH - 2.4) * S
    pal = (rgba('#465430'), rgba('#6e804c'), rgba('#98aa74')) if variant % 2 == 0 else (rgba('#525434'), rgba('#7a7e52'), rgba('#a4a87a'))

    layer = Image.new('RGBA', im_sz, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)

    # Tall dry woody flower stalk with tight cluster of dried pods (on half of variants)
    if variant % 2 == 0:
        st_top = 3.6 * S
        paint_limb_seamless(d, [(cx, by - 3 * S), (cx + 0.4 * S, st_top)], 0.95 * S, 0.36 * S,
                            rgba('#b4986a'), rgba('#866e46'), rgba('#524024'), flat_base=True)
        for k in range(7):
            py = st_top + (k * 1.45 + 0.5) * S
            sgn = 1 if k % 2 else -1
            px = cx + 0.35 * S + sgn * rng.uniform(0.9, 1.5) * S
            d.line([(cx + 0.35 * S, py + 0.5 * S), (px, py)], fill=rgba('#6a5432'), width=4)
            d.ellipse([px - 0.68 * S, py - 0.9 * S, px + 0.68 * S, py + 0.5 * S], fill=rgba('#cab282' if k % 2 else '#a68e5e'))

    # Drooping dry golden lower blades
    for side in (-1, 1):
        for k in range(2):
            bx = cx + side * (0.8 + k * 0.9) * S
            ex = cx + side * rng.uniform(6.5, 9.2) * S
            ey = by + rng.uniform(-0.4, 1.2) * S
            paint_limb_seamless(d, bezier_pts((bx, by - 1.2 * S), ((bx + ex) * 0.5, by - 2.8 * S), (ex, ey), 6),
                                1.45 * S, 0.18 * S, rgba('#bca46e'), rgba('#90784a'), rgba('#5a4828'), flat_base=True)

    # Curved sword blades radiating cleanly from center
    blades = []
    n = 15
    for k in range(n):
        a = -math.pi * (0.05 + 0.90 * k / (n - 1)) + rng.uniform(-0.06, 0.06)
        l = rng.uniform(7.5, 11.8) * S
        blades.append((abs(a + math.pi * 0.5), a, l))
    blades.sort(reverse=True)
    for _, a, l in blades:
        bend = (1 if math.cos(a) >= 0 else -1) * 1.4 * S
        p0 = (cx, by - 0.8 * S)
        p1 = (cx + math.cos(a) * l * 0.55 - bend * 0.25, by - 0.8 * S + math.sin(a) * l * 0.58)
        p2 = (cx + math.cos(a) * l + bend * 0.55, by - 0.8 * S + math.sin(a) * l * 0.92)
        paint_limb_seamless(d, bezier_pts(p0, p1, p2, 6), 2.0 * S, 0.18 * S, pal[2], pal[1], pal[0], flat_base=True)

    out = add_ink_outline(layer, thickness=2)
    bb = out.getbbox()
    out = out.crop(bb)
    return out.resize((max(1, round(out.width / SS)), max(1, round(out.height / SS))), Image.LANCZOS)


# ==============================================================================
# 3. ULTRA-DETAILED HAND-INKED WOODEN ELECTRICAL UTILITY POLES (6 variants!)
# ==============================================================================
POLE_WOODS = [
    (rgba('#aa9c86'), rgba('#7c6e5c'), rgba('#4a4034')),
    (rgba('#98846a'), rgba('#6c5a44'), rgba('#3e3224')),
    (rgba('#76624e'), rgba('#504032'), rgba('#2c2218')),
]


def rect_ol(d, x0, y0, x1, y1, fill, ol=OL, w=2.6):
    d.rectangle([x0 - w, y0 - w, x1 + w, y1 + w], fill=ol)
    d.rectangle([x0, y0, x1, y1], fill=fill)


def render_pole(variant):
    """Render richly detailed wooden utility pole at 3x SS -> RES=6 (228x408 px).
    Ground contact anchor = (19, 64) logical px; insulators sit at EXACT TP_TIPS: (-9,-49), (-0.5,-50), (+8,-49).
    """
    rng = random.Random(8400 + variant * 113)
    LW, LH = 38, 68
    GX, GY = 19.0, 64.0
    im_sz = (LW * S, LH * S)
    im = Image.new('RGBA', im_sz, (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    wood = POLE_WOODS[variant % 3]
    cx = GX * S
    yb = GY * S
    yt = (GY - 52.0) * S
    wb = 4.6 * S
    wt = 3.3 * S

    # Soft ground contact shadow
    d.ellipse([cx - 7.5 * S, yb - 1.2 * S, cx + 7.5 * S, yb + 2.4 * S], fill=(20, 15, 10, 78))

    # 1. Galvanized steel electrical conduit pipe clamped up the right side
    if variant in (0, 1, 3, 5):
        px = cx + 2.2 * S
        p_top = (GY - 42.0) * S if variant != 3 else (GY - 26.0) * S
        rect_ol(d, px - 0.55 * S, p_top, px + 0.55 * S, yb - 0.3 * S, rgba('#7e8488'), w=2.2)
        d.rectangle([px - 0.45 * S, p_top, px - 0.1 * S, yb - 0.3 * S], fill=rgba('#aeb4b8'))
        for cy_l in (12, 22, 32, 40):
            cy_ = (GY - cy_l) * S
            if cy_ > p_top:
                rect_ol(d, px - 1.0 * S, cy_ - 0.35 * S, px + 0.9 * S, cy_ + 0.35 * S, rgba('#7c4622'), w=1.8)

    # 2. Main weathered timber pole trunk (flat soil-rooted base — ZERO black semicircle!)
    trunk_layer = Image.new('RGBA', im_sz, (0, 0, 0, 0))
    dt = ImageDraw.Draw(trunk_layer)
    pts = [(cx + math.sin(i * 0.5 + variant) * 0.12 * S, yb - (yb - yt) * (i / 10)) for i in range(11)]
    paint_limb_seamless(dt, pts, wb, wt, *wood, grain_rng=rng, flat_base=True)
    # Jagged weathered cap on top of trunk
    spl = [(cx - 1.65 * S, yt + 0.4 * S), (cx - 0.9 * S, yt - 1.5 * S), (cx, yt - 0.4 * S),
           (cx + 0.8 * S, yt - 1.8 * S), (cx + 1.65 * S, yt + 0.4 * S)]
    dt.polygon(spl, fill=wood[1])
    # Deep dark vertical drying checks & knots
    for _ in range(4):
        xoff = rng.uniform(-1.1, 1.1) * S
        y0 = yt + rng.uniform(4, 34) * S
        clen = rng.uniform(5, 14) * S
        dt.line([(cx + xoff, y0), (cx + xoff + rng.uniform(-0.25, 0.25) * S, y0 + clen)], fill=(18, 12, 8, 225), width=3)
        dt.line([(cx + xoff + 2.5, y0), (cx + xoff + 2.5, y0 + clen)], fill=(230, 215, 190, 65), width=2)
    for _ in range(2):
        kx = cx + rng.uniform(-0.8, 0.8) * S
        ky = yt + rng.uniform(10, 38) * S
        dt.ellipse([kx - 0.7 * S, ky - 1.0 * S, kx + 0.7 * S, ky + 1.0 * S], fill=rgba('#2d2116'))
        dt.ellipse([kx - 0.35 * S, ky - 0.55 * S, kx + 0.25 * S, ky + 0.35 * S], fill=rgba('#16100a'))
    # Damp rot shading near base (alpha-composited cleanly inside trunk mask so alpha stays 255!)
    rot_ov = Image.new('RGBA', im_sz, (0, 0, 0, 0))
    dr = ImageDraw.Draw(rot_ov)
    for y_o in range(0, int(6.5 * S), 4):
        al = int(125 * (1.0 - y_o / (6.5 * S)))
        dr.rectangle([cx - 2.3 * S, yb - y_o - 4, cx + 2.3 * S, yb - y_o], fill=(20, 14, 9, al))
    t_arr = np.array(trunk_layer)
    r_arr = np.array(rot_ov)
    r_arr[..., 3] = np.where(t_arr[..., 3] > 200, r_arr[..., 3], 0)
    trunk_layer.alpha_composite(Image.fromarray(r_arr))
    im.alpha_composite(add_ink_outline(trunk_layer, thickness=3))

    # Iron steel reinforcement band near base
    by_b = yb - 5.5 * S
    rect_ol(d, cx - 2.4 * S, by_b - 0.55 * S, cx + 2.4 * S, by_b + 0.55 * S, rgba('#5c4636'), w=2.0)
    d.rectangle([cx - 2.2 * S, by_b - 0.4 * S, cx - 0.3 * S, by_b + 0.1 * S], fill=rgba('#8c6848'))

    # 3. Alternating rusted iron climbing step-pegs
    for i in range(6):
        if rng.random() < 0.18:
            continue
        sgn = 1 if i % 2 else -1
        py = yb - (14 + i * 5.8) * S
        x0 = cx + sgn * 1.4 * S
        x1 = cx + sgn * 3.8 * S
        d.line([(x0, py), (x1, py - 0.4 * S), (x1, py - 1.2 * S)], fill=OL, width=max(5, int(0.95 * S)))
        d.line([(x0, py), (x1, py - 0.4 * S), (x1, py - 1.2 * S)], fill=rgba('#884822' if i % 2 else '#664026'), width=max(2, int(0.45 * S)))

    # 4. Pole-mounted junction box, yellow/black danger plate & torn faded flyer
    if variant in (0, 2, 4):
        jbx = cx - 3.6 * S
        jby = yb - 24.0 * S
        rect_ol(d, jbx, jby, jbx + 2.8 * S, jby + 4.4 * S, rgba('#686c68'), w=2.4)
        d.rectangle([jbx + 0.3 * S, jby + 0.3 * S, jbx + 1.2 * S, jby + 4.0 * S], fill=rgba('#8a8e88'))
        for _ in range(18):
            rx = jbx + rng.uniform(0.2, 2.5) * S
            ry = jby + rng.uniform(2.2, 4.1) * S
            d.rectangle([rx, ry, rx + 5, ry + 4], fill=rgba('#7e4422', 160))
    wy_ = yb - 28.5 * S
    rect_ol(d, cx - 1.5 * S, wy_, cx + 1.5 * S, wy_ + 2.2 * S, rgba('#caa84a'), w=1.8)
    d.polygon([(cx, wy_ + 0.3 * S), (cx - 0.7 * S, wy_ + 1.2 * S), (cx + 0.1 * S, wy_ + 1.2 * S),
               (cx - 0.3 * S, wy_ + 1.9 * S), (cx + 0.7 * S, wy_ + 1.0 * S), (cx - 0.1 * S, wy_ + 1.0 * S)], fill=rgba('#7a2216'))
    if variant % 2 == 1:
        fy = yb - 19.0 * S
        fly = [(cx - 1.9 * S, fy), (cx + 1.9 * S, fy - 0.3 * S), (cx + 1.7 * S, fy + 3.8 * S),
               (cx + 0.4 * S, fy + 3.2 * S), (cx - 0.3 * S, fy + 4.4 * S), (cx - 1.8 * S, fy + 3.8 * S)]
        for dx, dy in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
            d.polygon([(x + dx, y + dy) for x, y in fly], fill=OL)
        d.polygon(fly, fill=rgba('#d6cbb0'))
        for li in range(3):
            d.rectangle([cx - 1.2 * S, fy + (0.8 + li * 0.85) * S, cx + 1.1 * S, fy + (1.1 + li * 0.85) * S], fill=rgba('#5a4838', 150))

    # 5. Cylindrical pole-mounted distribution transformer can (organic mottled rust & drip streaks!)
    if variant in (1, 4):
        tx0, ty0, tx1, ty1 = cx + 2.1 * S, (GY - 41.5) * S, cx + 8.6 * S, (GY - 31.0) * S
        rect_ol(d, cx - 1.2 * S, ty0 + 1.8 * S, tx0 + 0.4 * S, ty0 + 2.8 * S, rgba('#4e4a44'), w=2.0)
        rect_ol(d, cx - 1.2 * S, ty1 - 2.6 * S, tx0 + 0.4 * S, ty1 - 1.6 * S, rgba('#4e4a44'), w=2.0)
        rect_ol(d, tx0, ty0, tx1, ty1, rgba('#686c68'), w=2.8)
        d.rectangle([tx0, ty0, tx0 + 2.2 * S, ty1], fill=rgba('#8a8e88'))
        d.rectangle([tx1 - 1.8 * S, ty0, tx1, ty1], fill=rgba('#444846'))
        # Cooling ribs
        for rx_o in (1.2, 2.6, 4.0, 5.4):
            d.line([(tx0 + rx_o * S, ty0 + 1.0 * S), (tx0 + rx_o * S, ty1 - 1.0 * S)], fill=(30, 26, 22, 125), width=2)
        # Organic mottled rust blooms & vertical rust streaks (composited cleanly, no hard squares!)
        rst = Image.new('RGBA', im_sz, (0, 0, 0, 0))
        drs = ImageDraw.Draw(rst)
        for _ in range(24):
            rx = tx0 + rng.uniform(0.5, 5.7) * S
            ry = ty0 + rng.uniform(1.0, 9.2) * S
            rw = rng.uniform(0.5, 1.4) * S
            rh = rng.uniform(0.4, 1.1) * S
            rc = rgba('#7c3e1c' if rng.random() < 0.55 else '#9a5428', rng.randint(85, 155))
            drs.ellipse([rx - rw, ry - rh, rx + rw, ry + rh], fill=rc)
        for _ in range(5):
            rx = tx0 + rng.uniform(0.9, 5.4) * S
            ry = ty0 + rng.uniform(0.8, 5.2) * S
            rlen = rng.uniform(2.2, 4.8) * S
            drs.line([(rx, ry), (rx, min(ty1 - 2, ry + rlen))], fill=rgba('#6a3014', 155), width=4)
        # Clip rust strictly to transformer body
        r_a = np.array(rst)
        mask_t = np.zeros(r_a.shape[:2], dtype=bool)
        mask_t[int(ty0):int(ty1), int(tx0):int(tx1)] = True
        r_a[..., 3] = np.where(mask_t, r_a[..., 3], 0)
        im.alpha_composite(Image.fromarray(r_a))
        rect_ol(d, tx0 - 0.5 * S, ty0 - 1.2 * S, tx1 + 0.5 * S, ty0 + 0.3 * S, rgba('#525654'), w=2.2)
        for bx_o in (1.8, 4.6):
            bx_ = tx0 + bx_o * S
            rect_ol(d, bx_ - 0.6 * S, ty0 - 3.6 * S, bx_ + 0.6 * S, ty0 - 1.2 * S, rgba('#9a7a56'), w=1.8)
            d.line([(bx_, ty0 - 3.6 * S), (bx_ + 0.5 * S, (GY - 47.0) * S)], fill=OL, width=3)

    # 6. Heavy timber crossarm + bolted rusted steel V-braces
    sag = 1.2 * S if variant == 3 else 0.0
    arm_y = (GY - 46.2) * S
    arm_l = (GX - 11.2) * S
    arm_r = (GX + 10.6) * S

    for sgn in (-1, 1):
        if variant == 3 and sgn > 0:
            continue
        bx0, by0 = cx + sgn * 0.8 * S, arm_y + 7.2 * S
        bx1, by1 = cx + sgn * 6.4 * S, arm_y + 1.4 * S + (sag * 0.6 if sgn > 0 else 0)
        d.line([(bx0, by0), (bx1, by1)], fill=OL, width=max(5, int(1.0 * S)))
        d.line([(bx0, by0), (bx1, by1)], fill=rgba('#7e4420'), width=max(2, int(0.48 * S)))
        for (ux, uy) in ((bx0, by0), (bx1, by1)):
            d.ellipse([ux - 0.45 * S, uy - 0.45 * S, ux + 0.45 * S, uy + 0.45 * S], fill=OL)

    arm_pts = [(arm_l, arm_y - 1.1 * S), (arm_r, arm_y - 1.1 * S + sag),
               (arm_r, arm_y + 1.3 * S + sag), (arm_l, arm_y + 1.3 * S)]
    for dx, dy in [(-2.6, 0), (2.6, 0), (0, -2.6), (0, 2.6)]:
        d.polygon([(x + dx, y + dy) for x, y in arm_pts], fill=OL)
    d.polygon(arm_pts, fill=wood[1])
    d.polygon([arm_pts[0], arm_pts[1], (arm_r, arm_y - 0.2 * S + sag), (arm_l, arm_y - 0.2 * S)], fill=wood[0])
    d.line([(arm_l + 1 * S, arm_y + 0.3 * S), (arm_r - 1 * S, arm_y + 0.3 * S + sag)], fill=(28, 20, 12, 160), width=2)
    rect_ol(d, cx - 1.8 * S, arm_y - 1.3 * S, cx + 1.8 * S, arm_y + 1.5 * S, rgba('#4e463e'), w=2.0)
    d.ellipse([cx - 0.55 * S, arm_y - 0.45 * S, cx + 0.55 * S, arm_y + 0.65 * S], fill=rgba('#8c623c'))

    # 7. Three detailed tiered petticoat glass/porcelain insulators at EXACT TP_TIPS positions
    INS_POS = [
        (GX - 9.0, GY - 49.0, 0.0),
        (GX - 0.5, GY - 50.0, 0.0),
        (GX + 8.0, GY - 49.0, sag / S),
    ]
    INS_COLS = [
        (rgba('#5e9688'), rgba('#92cbc0'), rgba('#d4f2ea')),
        (rgba('#568ca0'), rgba('#88bed0'), rgba('#cceaf4')),
        (rgba('#6e482c'), rgba('#9c6e46'), rgba('#cfa478')),
    ]
    for idx, (ix_l, iy_l, dy_s) in enumerate(INS_POS):
        ix = ix_l * S
        iy = (iy_l + dy_s) * S
        d.line([(ix, arm_y - 1.0 * S + (sag if idx == 2 else 0)), (ix, iy + 0.4 * S)], fill=OL, width=max(4, int(0.85 * S)))
        d.line([(ix, arm_y - 1.0 * S + (sag if idx == 2 else 0)), (ix, iy + 0.4 * S)], fill=rgba('#5c5852'), width=max(2, int(0.4 * S)))
        if variant == 5 and idx == 0:
            continue
        ic = INS_COLS[(variant + idx) % 3]
        for r_w, r_h, yo in [(1.35, 0.72, 0.9), (1.15, 0.72, 0.0), (0.85, 0.68, -0.8)]:
            ew, eh = r_w * S, r_h * S
            yy = iy + yo * S
            d.ellipse([ix - ew - 2.2, yy - eh - 2.2, ix + ew + 2.2, yy + eh + 2.2], fill=OL)
            d.ellipse([ix - ew, yy - eh, ix + ew, yy + eh], fill=ic[0])
            d.ellipse([ix - ew * 0.75, yy - eh * 0.75, ix + ew * 0.35, yy + eh * 0.35], fill=ic[1])
        d.ellipse([ix - 0.65 * S, iy - 1.0 * S, ix - 0.1 * S, iy - 0.25 * S], fill=ic[2])

    # 8. Bird's nest on variant 2
    if variant == 2:
        nx, ny = (GX + 4.2) * S, arm_y - 1.3 * S
        d.ellipse([nx - 2.8 * S - 2.5, ny - 1.4 * S - 2.5, nx + 2.8 * S + 2.5, ny + 0.9 * S + 2.5], fill=OL)
        d.ellipse([nx - 2.8 * S, ny - 1.4 * S, nx + 2.8 * S, ny + 0.9 * S], fill=rgba('#5a442c'))
        for _ in range(14):
            tx0 = nx + rng.uniform(-2.6, 2.6) * S
            ty0 = ny + rng.uniform(-1.1, 0.6) * S
            d.line([(tx0, ty0), (tx0 + rng.uniform(-1.5, 1.5) * S, ty0 + rng.uniform(-0.8, 0.6) * S)],
                   fill=rgba('#9c7e54' if rng.random() < 0.6 else '#3e2e1c'), width=2)

    # 9. Dry grass tufts anchored cleanly around the pole base
    grass = Image.new('RGBA', im_sz, (0, 0, 0, 0))
    dg = ImageDraw.Draw(grass)
    for k in range(10):
        gx = cx + rng.uniform(-4.4, 4.4) * S
        gy = yb + rng.uniform(-0.2, 1.0) * S
        gh = rng.uniform(1.8, 3.8) * S
        gl = rng.uniform(-1.8, 1.8) * S
        dg.line([(gx, gy), (gx + gl, gy - gh)], fill=rgba('#8e844a' if k % 2 else '#6e6a36'), width=max(4, int(0.32 * S)))
    im.alpha_composite(add_ink_outline(grass, thickness=2))

    return im.resize((LW * RES, LH * RES), Image.LANCZOS)


def make_contact(imgs, cols, bg=(210, 196, 174, 255), pad=16):
    cw = max(i.width for i in imgs) + pad * 2
    ch = max(i.height for i in imgs) + pad * 2
    rows = (len(imgs) + cols - 1) // cols
    sheet = Image.new('RGBA', (cols * cw, rows * ch), bg)
    for idx, im in enumerate(imgs):
        r, c = idx // cols, idx % cols
        ox = c * cw + (cw - im.width) // 2
        oy = r * ch + (ch - im.height) - pad
        sheet.alpha_composite(im, (ox, oy))
    return sheet


def main():
    trees = []
    for i in range(8):
        im = render_wasteland_tree(i)
        im.save(os.path.join(CUT, f'rm_tree_{i}.png'))
        trees.append(im)
    make_contact(trees, 4).save(os.path.join(HERE, 'trees_preview.png'))
    print('Rendered 8 wasteland trees:', [i.size for i in trees])

    shrubs = []
    for i in range(12):
        im = render_shrub(i)
        im.save(os.path.join(CUT, f'rm_bush_{i}.png'))
        shrubs.append(im)
    yuccas = []
    for i in range(4):
        im = render_yucca(i)
        im.save(os.path.join(CUT, f'rm_yucca_{i}.png'))
        yuccas.append(im)
    make_contact(shrubs + yuccas, 4).save(os.path.join(HERE, 'shrubs_preview.png'))
    print('Rendered 12 shrubs + 4 yuccas:', [i.size for i in shrubs[:4]], [i.size for i in yuccas])

    poles = []
    for i in range(6):
        im = render_pole(i)
        im.save(os.path.join(CUT, f'rm_pole_{i}.png'))
        poles.append(im)
    make_contact(poles, 6).save(os.path.join(HERE, 'poles_preview.png'))
    print('Rendered 6 wooden utility poles:', [i.size for i in poles])


if __name__ == '__main__':
    main()
