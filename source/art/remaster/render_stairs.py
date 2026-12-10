"""Render a high-detail, 3x-supersampled hand-inked isometric descending stairwell sprite
(`source/art/remaster/cut/stairs_down.png`) for Dustbound, matching the exact wood palette,
turned balusters, carved newel posts, and #17110c ink-line aesthetic of `stairs_rm`
(`world_machinery_fixtures_9.png`).
"""
import math
import os
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_CUT = os.path.join(HERE, 'cut', 'stairs_down.png')

RES = 6       # atlas pixels per logical pixel
SS = 3        # 3x supersampling -> 18 px per logical px
S = RES * SS  # 18.0
OL = (23, 17, 12, 255)  # #17110c warm dark ink outline

# Palette sampled directly from world_machinery_fixtures_9.png (stairs_rm)
WOOD_HI   = (188, 156, 121, 255)
WOOD_LT   = (170, 138, 104, 255)
WOOD_MID  = (134, 105,  76, 255)
WOOD_SH   = (102,  77,  54, 255)
WOOD_DK   = ( 74,  55,  39, 255)
WOOD_VDK  = ( 48,  35,  25, 255)
PIT_DARK  = ( 18,  14,  11, 255)
WALL_LT   = ( 86,  72,  58, 255)
WALL_DK   = ( 38,  30,  24, 255)


def lerp_c(c1, c2, t):
    t = max(0.0, min(1.0, float(t)))
    return tuple(int(round(c1[i] + (c2[i] - c1[i]) * t)) for i in range(4))


def shade_c(c, mul):
    return (
        max(0, min(255, int(round(c[0] * mul)))),
        max(0, min(255, int(round(c[1] * mul)))),
        max(0, min(255, int(round(c[2] * mul)))),
        c[3],
    )


# Isometric projection matching 2z_upper.js:
# P(x, y, z) = (CX + (x - y), CY + (x + y)/2 - z)
# Canvas in logical pixels: 56 x 48 -> supersampled 1008 x 864
LW, LH = 56, 48
W, H = int(LW * S), int(LH * S)
CX, CY = LW * 0.50, LH * 0.62


def P(x, y, z=0.0):
    return ((CX + (x - y)) * S, (CY + (x + y) * 0.5 - z) * S)


def poly_fill_with_grain(canvas, pts, base_col, grain_dir=(1.0, 0.5), grain_amp=14,
                         streak_count=8, seed=1, outline=True, ink_w=3,
                         grad_top=None, grad_bot=None):
    """Fill a convex/concave polygon with directional wood grain, optional gradient, and crisp ink outline."""
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    x0 = max(0, int(math.floor(min(xs))) - 4)
    y0 = max(0, int(math.floor(min(ys))) - 4)
    x1 = min(W, int(math.ceil(max(xs))) + 5)
    y1 = min(H, int(math.ceil(max(ys))) + 5)
    bw, bh = x1 - x0, y1 - y0
    if bw <= 1 or bh <= 1:
        return

    local_pts = [(p[0] - x0, p[1] - y0) for p in pts]
    mask_im = Image.new('L', (bw, bh), 0)
    ImageDraw.Draw(mask_im).polygon(local_pts, fill=255)
    mask = np.array(mask_im, dtype=np.float32) / 255.0

    yy, xx = np.mgrid[0:bh, 0:bw].astype(np.float32)
    # Optional vertical/directional gradient
    if grad_top is not None and grad_bot is not None:
        t = np.clip(yy / max(1.0, bh - 1.0), 0.0, 1.0)[..., None]
        c_top = np.array(grad_top[:3], dtype=np.float32)
        c_bot = np.array(grad_bot[:3], dtype=np.float32)
        rgb = c_top * (1.0 - t) + c_bot * t
    else:
        rgb = np.broadcast_to(np.array(base_col[:3], dtype=np.float32), (bh, bw, 3)).copy()

    # Directional wood grain (aligned with grain_dir)
    gd = np.array(grain_dir, dtype=np.float32)
    gl = float(np.hypot(gd[0], gd[1])) or 1.0
    ux, uy = gd[0] / gl, gd[1] / gl
    vx, vy = -uy, ux  # perpendicular to grain
    along = xx * ux + yy * uy
    across = xx * vx + yy * vy

    rng = np.random.default_rng(seed)
    ph1 = float(rng.uniform(0, 6.28))
    ph2 = float(rng.uniform(0, 6.28))
    ph3 = float(rng.uniform(0, 6.28))
    wave = (
        np.sin(across * 0.28 + np.sin(along * 0.035 + ph1) * 1.4 + ph2) * 0.55
        + np.sin(across * 0.62 + np.sin(along * 0.07 + ph3) * 0.9) * 0.30
        + np.sin(across * 1.35 + along * 0.02) * 0.15
    )
    # Fine tactile noise
    noise = rng.normal(0.0, 3.2, (bh, bw)).astype(np.float32)
    delta = (wave * grain_amp + noise)[..., None]
    rgb = np.clip(rgb + delta, 0, 255)

    patch = np.zeros((bh, bw, 4), dtype=np.uint8)
    patch[..., :3] = rgb.astype(np.uint8)
    patch[..., 3] = np.clip(mask * base_col[3], 0, 255).astype(np.uint8)
    patch_im = Image.fromarray(patch)

    # Fine hand-inked grain lines & knots inside the polygon
    if streak_count > 0:
        ov = Image.new('RGBA', (bw, bh), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        rr = random.Random(seed * 97 + 13)
        for _ in range(streak_count):
            sx = rr.uniform(0, bw)
            sy = rr.uniform(0, bh)
            ln = rr.uniform(S * 0.6, S * 2.4)
            col = (34, 22, 14, rr.randint(45, 95)) if rr.random() < 0.72 else (210, 180, 142, rr.randint(28, 58))
            od.line([(sx - ux * ln * 0.5, sy - uy * ln * 0.5),
                     (sx + ux * ln * 0.5, sy + uy * ln * 0.5)], fill=col, width=max(1, int(S * 0.08)))
        ov_a = np.array(ov)
        ov_a[..., 3] = (ov_a[..., 3].astype(np.float32) * mask).astype(np.uint8)
        patch_im.alpha_composite(Image.fromarray(ov_a))

    canvas.alpha_composite(patch_im, (x0, y0))

    if outline:
        d = ImageDraw.Draw(canvas)
        n = len(pts)
        for i in range(n):
            d.line([pts[i], pts[(i + 1) % n]], fill=OL, width=ink_w)
            # Round vertex joins
            r = ink_w * 0.45
            px, py = pts[i]
            d.ellipse([px - r, py - r, px + r, py + r], fill=OL)


def draw_iso_box(canvas, x0, x1, y0, y1, z0, z1, top_c, left_c, right_c,
                 seed=1, ink_w=3, draw_top=True, draw_left=True, draw_right=True,
                 grain_top=(1, -0.5), grain_left=(0, 1), grain_right=(0, 1),
                 streaks=5, bevel_hi=True):
    """Draw an isometric axis-aligned box with wood grain & hand-inked edges.
    Visible faces in our projection:
      - Top (z = z1)
      - Left-front (y = y1, facing down-left)
      - Right-front (x = x1, facing down-right)
    """
    if draw_left:
        pts_l = [P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0)]
        poly_fill_with_grain(canvas, pts_l, left_c, grain_dir=grain_left, grain_amp=10,
                             streak_count=streaks, seed=seed + 11, ink_w=ink_w,
                             grad_top=shade_c(left_c, 1.06), grad_bot=shade_c(left_c, 0.84))
    if draw_right:
        pts_r = [P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0), P(x1, y0, z0)]
        poly_fill_with_grain(canvas, pts_r, right_c, grain_dir=grain_right, grain_amp=10,
                             streak_count=streaks, seed=seed + 23, ink_w=ink_w,
                             grad_top=shade_c(right_c, 1.05), grad_bot=shade_c(right_c, 0.80))
    if draw_top:
        pts_t = [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)]
        poly_fill_with_grain(canvas, pts_t, top_c, grain_dir=grain_top, grain_amp=12,
                             streak_count=streaks, seed=seed + 37, ink_w=ink_w,
                             grad_top=shade_c(top_c, 1.06), grad_bot=shade_c(top_c, 0.92))
        if bevel_hi:
            d = ImageDraw.Draw(canvas)
            # Subtle warm highlight along upper-left lit edge of top face
            a, b = P(x0, y0, z1), P(x0, y1, z1)
            c_pt = P(x1, y0, z1)
            d.line([a, b], fill=(214, 184, 146, 130), width=max(1, ink_w - 1))
            d.line([a, c_pt], fill=(214, 184, 146, 110), width=max(1, ink_w - 1))


def draw_turned_baluster(canvas, x, y, z0, z1, r_base=0.68, seed=1):
    """Draw a lathe-turned wooden spindle baluster matching world_machinery_fixtures_9.png:
    square base block -> narrow neck -> graceful swelled belly -> collar -> upper taper -> top block.
    """
    h = z1 - z0
    # 1. Square plinth base block
    draw_iso_box(canvas, x - r_base, x + r_base, y - r_base, y + r_base,
                 z0, z0 + h * 0.16, WOOD_LT, WOOD_MID, WOOD_DK,
                 seed=seed, ink_w=2, streaks=1, bevel_hi=False)

    # 2. Turned cylindrical shaft with organic lathe profile
    # Profile samples (t from 0.15 to 0.88, radius multiplier of r_base)
    profile = [
        (0.15, 0.72),
        (0.22, 0.50),
        (0.30, 0.56),
        (0.42, 0.88),
        (0.54, 0.96),
        (0.64, 0.78),
        (0.72, 0.46),
        (0.77, 0.62),  # small turned collar ring
        (0.82, 0.48),
        (0.89, 0.66),
    ]
    base_px = P(x, y, z0)
    top_px = P(x, y, z1)
    cx_px = base_px[0]
    y_bot = base_px[1]
    y_top = top_px[1]
    span_y = y_bot - y_top

    left_pts = []
    right_pts = []
    for t, rm in profile:
        py = y_bot - span_y * t
        rx = r_base * rm * S * 1.15
        left_pts.append((cx_px - rx, py))
        right_pts.append((cx_px + rx, py))

    # Build cylindrical shaded body
    body_pts = left_pts + list(reversed(right_pts))
    xs = [p[0] for p in body_pts]
    ys = [p[1] for p in body_pts]
    x0 = max(0, int(math.floor(min(xs))) - 3)
    y0 = max(0, int(math.floor(min(ys))) - 3)
    x1 = min(W, int(math.ceil(max(xs))) + 4)
    y1 = min(H, int(math.ceil(max(ys))) + 4)
    bw, bh = x1 - x0, y1 - y0
    if bw > 2 and bh > 2:
        lpts = [(p[0] - x0, p[1] - y0) for p in body_pts]
        m_im = Image.new('L', (bw, bh), 0)
        ImageDraw.Draw(m_im).polygon(lpts, fill=255)
        m = np.array(m_im, dtype=np.float32) / 255.0

        # Cylindrical lighting from upper-left across horizontal span
        yy, xx = np.mgrid[0:bh, 0:bw].astype(np.float32)
        u = np.clip((xx - (cx_px - x0)) / max(1.0, r_base * S * 1.15), -1.0, 1.0)
        # Highlight at u ~ -0.35, mid at 0.1, deep shadow at +0.85
        lit = np.clip(1.0 - np.abs(u + 0.35) * 0.72, 0.0, 1.0)
        shd = np.clip((u + 0.1) * 0.75, 0.0, 1.0)

        c_hi = np.array(WOOD_HI[:3], dtype=np.float32)
        c_mid = np.array(WOOD_MID[:3], dtype=np.float32)
        c_dk = np.array(WOOD_DK[:3], dtype=np.float32)

        rgb = c_mid * (1.0 - shd[..., None]) + c_dk * shd[..., None]
        rgb = rgb * (1.0 - lit[..., None] * 0.55) + c_hi * (lit[..., None] * 0.55)
        # Subtle vertical wood grain
        rng = np.random.default_rng(seed * 19 + 5)
        grain = np.sin(xx * 0.9 + rng.uniform(0, 6)) * 6.5 + rng.normal(0, 2.5, (bh, bw))
        rgb = np.clip(rgb + grain[..., None], 0, 255)

        patch = np.zeros((bh, bw, 4), dtype=np.uint8)
        patch[..., :3] = rgb.astype(np.uint8)
        patch[..., 3] = (m * 255).astype(np.uint8)
        canvas.alpha_composite(Image.fromarray(patch), (x0, y0))

        # Crisp ink outline on left & right contours + turned ring grooves
        d = ImageDraw.Draw(canvas)
        d.line(left_pts, fill=OL, width=3)
        d.line(right_pts, fill=OL, width=3)
        # Subtle lathe groove lines at collar
        for idx in (1, 6, 7):
            d.line([left_pts[idx], right_pts[idx]], fill=(38, 25, 16, 170), width=2)

    # 3. Small square top neck block under handrail
    draw_iso_box(canvas, x - r_base * 0.85, x + r_base * 0.85, y - r_base * 0.85, y + r_base * 0.85,
                 z0 + h * 0.87, z1, WOOD_MID, WOOD_SH, WOOD_DK,
                 seed=seed + 5, ink_w=2, draw_top=False, streaks=1, bevel_hi=False)


def draw_newel_post(canvas, x, y, z0, h=11.4, seed=1):
    """Draw a sturdy carved wooden newel post matching world_machinery_fixtures_9.png:
    stepped plinth base -> chamfered tapered shaft with recessed panel -> cap molding -> turned wood ball finial.
    """
    # 1. Stepped plinth base
    r0 = 1.68
    draw_iso_box(canvas, x - r0, x + r0, y - r0, y + r0, z0, z0 + 1.9,
                 WOOD_LT, WOOD_MID, WOOD_DK, seed=seed, ink_w=3, streaks=3)
    # 2. Main carved shaft
    r1 = 1.32
    draw_iso_box(canvas, x - r1, x + r1, y - r1, y + r1, z0 + 1.9, z0 + h - 2.3,
                 WOOD_LT, WOOD_MID, WOOD_DK, seed=seed + 3, ink_w=3, streaks=5)

    # Recessed panel detail on front-left and front-right shaft faces (opaque dark walnut inset + bevel)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    pad_xy = 0.38
    pz0, pz1 = z0 + 2.2, z0 + h - 2.6
    # Left-front recessed frame
    fl_pts = [P(x - r1 + pad_xy, y + r1, pz1), P(x + r1 - pad_xy, y + r1, pz1),
              P(x + r1 - pad_xy, y + r1, pz0), P(x - r1 + pad_xy, y + r1, pz0)]
    od.polygon(fl_pts, fill=(88, 66, 46, 210), outline=(36, 25, 16, 235))
    od.line([fl_pts[2], fl_pts[3]], fill=(168, 136, 102, 160), width=2)
    od.line([fl_pts[1], fl_pts[2]], fill=(168, 136, 102, 140), width=2)
    # Right-front recessed frame
    fr_pts = [P(x + r1, y - r1 + pad_xy, pz1), P(x + r1, y + r1 - pad_xy, pz1),
              P(x + r1, y + r1 - pad_xy, pz0), P(x + r1, y - r1 + pad_xy, pz0)]
    od.polygon(fr_pts, fill=(52, 38, 26, 215), outline=(26, 18, 12, 240))
    od.line([fr_pts[2], fr_pts[3]], fill=(116, 90, 65, 145), width=2)
    canvas.alpha_composite(ov)

    # 3. Cap molding collar
    r2 = 1.62
    draw_iso_box(canvas, x - r2, x + r2, y - r2, y + r2, z0 + h - 2.3, z0 + h - 0.9,
                 WOOD_HI, WOOD_LT, WOOD_SH, seed=seed + 7, ink_w=3, streaks=2)

    # 4. Turned wooden ball/acorn finial on top (matching stairs_rm!)
    neck_r = 0.82
    draw_iso_box(canvas, x - neck_r, x + neck_r, y - neck_r, y + neck_r,
                 z0 + h - 0.9, z0 + h - 0.1, WOOD_MID, WOOD_SH, WOOD_DK,
                 seed=seed + 9, ink_w=2, draw_top=False, streaks=1, bevel_hi=False)

    fc = P(x, y, z0 + h + 1.35)
    rad = 1.62 * S
    fx0 = max(0, int(fc[0] - rad) - 5)
    fy0 = max(0, int(fc[1] - rad * 1.08) - 5)
    fx1 = min(W, int(fc[0] + rad) + 6)
    fy1 = min(H, int(fc[1] + rad * 1.08) + 6)
    bw, bh = fx1 - fx0, fy1 - fy0
    yy, xx = np.mgrid[0:bh, 0:bw].astype(np.float32)
    nx = (xx - (fc[0] - fx0)) / rad
    ny = (yy - (fc[1] - fy0)) / (rad * 1.04)
    dist2 = nx * nx + ny * ny
    inside = dist2 <= 1.0
    nz = np.sqrt(np.maximum(0.0, 1.0 - dist2))
    # Light from upper-left-front
    lx, ly, lz = -0.52, -0.58, 0.63
    ndotl = np.clip(nx * lx + ny * ly + nz * lz, 0.0, 1.0)
    spec = np.power(np.clip(ndotl, 0.0, 1.0), 5.0) * 0.45

    c_hi = np.array(WOOD_HI[:3], dtype=np.float32)
    c_mid = np.array(WOOD_MID[:3], dtype=np.float32)
    c_dk = np.array(WOOD_VDK[:3], dtype=np.float32)
    t1 = np.clip(ndotl * 1.35, 0.0, 1.0)[..., None]
    rgb = c_dk * (1.0 - t1) + c_mid * t1
    t2 = np.clip((ndotl - 0.45) * 1.8, 0.0, 1.0)[..., None]
    rgb = rgb * (1.0 - t2) + c_hi * t2
    rgb = np.clip(rgb + spec[..., None] * 65.0, 0, 255)
    # Subtle wood grain rings on finial
    grain = np.sin(ny * 10.0 + nx * 2.5) * 5.0
    rgb = np.clip(rgb + grain[..., None], 0, 255)

    patch = np.zeros((bh, bw, 4), dtype=np.uint8)
    patch[..., :3] = rgb.astype(np.uint8)
    patch[..., 3] = np.where(inside, 255, 0).astype(np.uint8)
    # Ink outline ring around finial
    rim = (dist2 > 0.78) & (dist2 <= 1.16)
    patch[rim] = OL
    canvas.alpha_composite(Image.fromarray(patch), (fx0, fy0))


def draw_stairwell_interior(canvas, x_in, y_min, y_max):
    """Draw the recessed stairwell opening strictly clipped to the interior floor cutout polygon!
    - Deep dark stairwell shaft pit
    - Interior aged plaster/brick back-left wall & wooden stringer descending into shadow
    - 8 detailed weathered wooden stair treads descending from the bottom-left entry (y = y_max)
      downward toward the top-right (y = y_min) into deep atmospheric darkness.
    """
    # Exact interior opening polygon at z = 0
    cutout_pts = [P(-x_in, y_min, 0), P(x_in, y_min, 0), P(x_in, y_max, 0), P(-x_in, y_max, 0)]
    cut_mask_im = Image.new('L', (W, H), 0)
    ImageDraw.Draw(cut_mask_im).polygon(cutout_pts, fill=255)
    cut_mask = np.array(cut_mask_im, dtype=np.float32) / 255.0

    pit = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pit)

    # 1. Deep shadow pit base
    pd.polygon(cutout_pts, fill=PIT_DARK)

    # 2. Interior back-left shaft wall (at x = -x_in, descending from z = 0 down to z = -22)
    wall_pts = [P(-x_in, y_min, 0), P(-x_in, y_max, 0), P(-x_in, y_max, -22), P(-x_in, y_min, -22)]
    poly_fill_with_grain(pit, wall_pts, WALL_LT, grain_dir=(0, 1), grain_amp=9,
                         streak_count=12, seed=401, outline=False,
                         grad_top=(76, 62, 48, 255), grad_bot=(16, 12, 10, 255))
    # Subtle horizontal wainscoting / masonry courses on the inner shaft wall
    for z_line in (-2.4, -5.2, -8.2, -11.4, -14.8):
        p0, p1 = P(-x_in, y_min, z_line), P(-x_in, y_max, z_line)
        pd.line([p0, p1], fill=(24, 18, 13, 145), width=3)
    # Interior back-right end wall (at y = y_min, descending into shadow)
    end_wall_pts = [P(-x_in, y_min, 0), P(x_in, y_min, 0), P(x_in, y_min, -22), P(-x_in, y_min, -22)]
    poly_fill_with_grain(pit, end_wall_pts, WALL_DK, grain_dir=(0, 1), grain_amp=7,
                         streak_count=8, seed=409, outline=False,
                         grad_top=(52, 42, 33, 255), grad_bot=(14, 10, 8, 255))
    # Inner corner vertical ink seam
    pd.line([P(-x_in, y_min, 0), P(-x_in, y_min, -22)], fill=OL, width=3)

    # 3. Sloped wooden stringer board mounted along the back-left shaft wall
    str_pts = [
        P(-x_in + 0.35, y_max, 0.2),
        P(-x_in + 0.35, y_min, -18.5),
        P(-x_in + 0.35, y_min, -21.0),
        P(-x_in + 0.35, y_max, -2.6),
    ]
    poly_fill_with_grain(pit, str_pts, WOOD_DK, grain_dir=(1.0, -0.3), grain_amp=8,
                         streak_count=6, seed=420, outline=True, ink_w=2,
                         grad_top=WOOD_SH, grad_bot=(26, 19, 14, 255))

    # 4. Descending wooden steps!
    # Draw from DEEPEST (back-right, k = N-1) to HIGHEST (front-left entry, k = 0)
    # so closer/higher treads naturally overlap deeper ones cleanly!
    N_STEPS = 8
    step_dy = (y_max - y_min - 1.2) / N_STEPS
    step_dz = 1.22
    scuff_ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scuff_ov)
    for k in range(N_STEPS - 1, -1, -1):
        # k=0 is top landing tread at y_max; k increases toward y_min (top-right) and deeper z
        ya = y_max - k * step_dy          # near edge (closer to bottom-left)
        yb = ya - step_dy - 0.35          # far edge (closer to top-right, slight overhang)
        zt = -k * step_dz - 0.25          # tread top height

        # Atmospheric depth darkening as steps descend into the pit (readable through step 6)
        depth_fade = max(0.24, 1.0 - k * 0.095)
        tread_c = shade_c(WOOD_LT if k % 2 == 0 else WOOD_MID, depth_fade)
        nose_c  = shade_c(WOOD_HI, depth_fade * 1.02)

        tread_pts = [P(-x_in + 0.25, yb, zt), P(x_in - 0.10, yb, zt),
                     P(x_in - 0.10, ya, zt), P(-x_in + 0.25, ya, zt)]
        poly_fill_with_grain(pit, tread_pts, tread_c, grain_dir=(1.0, 0.5), grain_amp=12,
                             streak_count=7, seed=500 + k * 17, outline=True, ink_w=3,
                             grad_top=shade_c(tread_c, 1.08), grad_bot=shade_c(tread_c, 0.78))

        # Crisp bullnose edge highlight along the step lip (yb)
        p_n0 = P(-x_in + 0.45, yb + 0.18, zt)
        p_n1 = P(x_in - 0.25, yb + 0.18, zt)
        sd.line([p_n0, p_n1], fill=(nose_c[0], nose_c[1], nose_c[2], int(180 * depth_fade)), width=4)

        # Deep shadow crease under the previous step (along ya)
        p_s0 = P(-x_in + 0.30, ya - 0.15, zt)
        p_s1 = P(x_in - 0.15, ya - 0.15, zt)
        sd.line([p_s0, p_s1], fill=(14, 10, 7, int(205 * depth_fade)), width=6)

        # Worn dusty scuff path down the center of each tread (alpha-composited!)
        scuff_pts = [P(-2.5, yb + 0.45, zt), P(2.5, yb + 0.45, zt),
                     P(2.1, ya - 0.45, zt), P(-2.1, ya - 0.45, zt)]
        sd.polygon(scuff_pts, fill=(198, 172, 138, int(42 * depth_fade)))

        # Step front thickness lip (at y = ya, visible on step 0 threshold)
        if k == 0:
            lip_pts = [P(-x_in + 0.25, ya, zt), P(x_in - 0.10, ya, zt),
                       P(x_in - 0.10, ya, zt - 0.85), P(-x_in + 0.25, ya, zt - 0.85)]
            poly_fill_with_grain(pit, lip_pts, WOOD_SH, grain_dir=(1.0, 0.5), grain_amp=6,
                                 streak_count=2, seed=601, outline=True, ink_w=2)

    pit.alpha_composite(scuff_ov)

    # 5. Deep pit vignette gradient toward the back-right (top-right) so steps fade convincingly into darkness
    pit_arr = np.array(pit, dtype=np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    p_front = P(0, y_max, 0)
    p_back = P(0, y_min, 0)
    vx, vy = p_back[0] - p_front[0], p_back[1] - p_front[1]
    vlen2 = vx * vx + vy * vy
    proj = np.clip(((xx - p_front[0]) * vx + (yy - p_front[1]) * vy) / vlen2, 0.0, 1.0)
    pit_shade = 1.0 - np.power(np.clip((proj - 0.35) / 0.65, 0.0, 1.0), 1.55) * 0.72
    pit_arr[..., :3] *= pit_shade[..., None]
    # Clip strictly to the interior floor cutout polygon!
    pit_arr[..., 3] = np.clip(pit_arr[..., 3] * cut_mask, 0, 255)
    canvas.alpha_composite(Image.fromarray(pit_arr.astype(np.uint8)))

    # Crisp dark bevel border around the inner pit edge
    cd = ImageDraw.Draw(canvas)
    for i in range(4):
        cd.line([cutout_pts[i], cutout_pts[(i + 1) % 4]], fill=OL, width=3)


def draw_balustrade_rail(canvas, x, y_start, y_end, z_shoe, z_top, n_balusters=7, seed=1):
    """Draw a complete balustrade run along x = const from y_start (back) to y_end (front):
    - Molded bottom shoe rail
    - Lathe-turned wooden balusters
    - Beveled molded wooden handrail on top
    """
    # 1. Bottom shoe rail resting on the floor curb
    sr = 0.76
    draw_iso_box(canvas, x - sr, x + sr, y_start, y_end, z_shoe, z_shoe + 0.95,
                 WOOD_LT, WOOD_MID, WOOD_DK, seed=seed, ink_w=2,
                 grain_top=(1.0, -0.5), grain_right=(1.0, -0.5), streaks=4)

    # 2. Turned wooden balusters (drawn back-to-front: y_start -> y_end)
    for i in range(n_balusters):
        u = (i + 0.5) / n_balusters
        by = y_start + (y_end - y_start) * u
        draw_turned_baluster(canvas, x, by, z_shoe + 0.85, z_top - 0.95, r_base=0.54, seed=seed + 50 + i * 7)

    # 3. Top beveled molded handrail (sleek so stairwell steps show clearly!)
    hr_w = 0.88
    draw_iso_box(canvas, x - hr_w * 0.82, x + hr_w * 0.82, y_start - 0.2, y_end + 0.2,
                 z_top - 1.10, z_top - 0.55, WOOD_MID, WOOD_SH, WOOD_DK,
                 seed=seed + 200, ink_w=2, draw_top=False, streaks=3, bevel_hi=False)
    draw_iso_box(canvas, x - hr_w, x + hr_w, y_start - 0.3, y_end + 0.3,
                 z_top - 0.60, z_top + 0.35, WOOD_HI, WOOD_LT, WOOD_SH,
                 seed=seed + 210, ink_w=3,
                 grain_top=(1.0, -0.5), grain_right=(1.0, -0.5), streaks=7, bevel_hi=True)


def draw_back_end_rail(canvas, x_left, x_right, y_back, z_shoe, z_top, n_balusters=3, seed=1):
    """Draw the short wooden balustrade closing off the far (top-right) end against the wall."""
    sr = 0.74
    draw_iso_box(canvas, x_left, x_right, y_back - sr, y_back + sr, z_shoe, z_shoe + 0.95,
                 WOOD_LT, WOOD_MID, WOOD_DK, seed=seed, ink_w=2,
                 grain_top=(1.0, 0.5), grain_left=(1.0, 0.5), streaks=3)
    for i in range(n_balusters):
        u = (i + 0.5) / n_balusters
        bx = x_left + (x_right - x_left) * u
        draw_turned_baluster(canvas, bx, y_back, z_shoe + 0.85, z_top - 0.95, r_base=0.54, seed=seed + 30 + i * 7)
    hr_w = 0.86
    draw_iso_box(canvas, x_left - 0.2, x_right + 0.2, y_back - hr_w, y_back + hr_w,
                 z_top - 0.60, z_top + 0.35, WOOD_HI, WOOD_LT, WOOD_SH,
                 seed=seed + 90, ink_w=3, grain_top=(1.0, 0.5), grain_left=(1.0, 0.5), streaks=4, bevel_hi=True)


def add_global_weathering(im, seed=77):
    """Apply subtle hand-inked tactile grain, grime specks, and warm ink unification."""
    arr = np.array(im, dtype=np.float32)
    alpha = arr[..., 3]
    mask = alpha > 120
    lum = arr[..., :3].mean(axis=2)
    not_ink = mask & (lum > 42)

    rng = np.random.default_rng(seed)
    H_, W_ = alpha.shape
    fine = rng.normal(0.0, 4.2, (H_, W_)).astype(np.float32)
    arr[..., :3] = np.where(not_ink[..., None], np.clip(arr[..., :3] + fine[..., None], 0, 255), arr[..., :3])

    # Crisp outer silhouette ink pass (1px at supersampled res)
    st = nd.generate_binary_structure(2, 2)
    dil = nd.binary_dilation(alpha > 110, structure=st, iterations=2)
    out = np.zeros_like(arr, dtype=np.uint8)
    out[dil] = OL
    base = Image.fromarray(out)
    base.alpha_composite(Image.fromarray(arr.astype(np.uint8)))
    return base


def render_stairs_down():
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))

    # Dimensions in logical isometric world units (fits cleanly in 1x2 tile = 16x32 footprint)
    X_RAIL = 7.3
    Y_BACK = -13.6
    Y_FRONT = 13.6
    X_IN = 6.2
    Y_IN_MIN = -12.4
    Y_IN_MAX = 12.6
    CURB_H = 1.05
    RAIL_Z = 7.6
    POST_H = 8.7

    # 1. Soft subtle contact ambient occlusion around the stairwell floor curb
    ao = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ao_pts = [P(-X_RAIL - 2.0, Y_BACK - 1.6, 0), P(X_RAIL + 2.0, Y_BACK - 1.6, 0),
              P(X_RAIL + 2.0, Y_FRONT + 1.8, 0), P(-X_RAIL - 2.0, Y_FRONT + 1.8, 0)]
    ImageDraw.Draw(ao).polygon(ao_pts, fill=(18, 13, 9, 85))
    ao = ao.filter(ImageFilter.GaussianBlur(radius=S * 0.50))
    canvas.alpha_composite(ao)

    # 2. Hardwood stairwell floor curbs (back-left, back-right, and front-right — drawn BEFORE posts!)
    draw_iso_box(canvas, -X_RAIL - 1.25, -X_IN, Y_BACK - 1.25, Y_FRONT + 1.25,
                 0.0, CURB_H, WOOD_LT, WOOD_MID, WOOD_DK, seed=10, ink_w=3,
                 grain_top=(1.0, -0.5), streaks=6)
    draw_iso_box(canvas, -X_IN, X_IN, Y_BACK - 1.25, Y_IN_MIN,
                 0.0, CURB_H, WOOD_LT, WOOD_MID, WOOD_DK, seed=20, ink_w=3,
                 grain_top=(1.0, 0.5), streaks=4)

    # 3. Recessed stairwell pit + descending wooden treads (strictly clipped to cutout!)
    draw_stairwell_interior(canvas, X_IN, Y_IN_MIN, Y_IN_MAX)

    # 4. Worn wooden threshold nosing at the open bottom-left entry (y = Y_IN_MAX..Y_FRONT)
    draw_iso_box(canvas, -X_IN - 0.1, X_IN + 0.1, Y_IN_MAX, Y_FRONT + 0.85,
                 0.0, 0.55, WOOD_HI, WOOD_MID, WOOD_DK, seed=35, ink_w=2,
                 grain_top=(1.0, 0.5), streaks=4, bevel_hi=True)

    # 5. Front-right floor curb (drawn AFTER pit so it frames the cutout, BEFORE back-right post!)
    draw_iso_box(canvas, X_IN, X_RAIL + 1.25, Y_BACK - 1.25, Y_FRONT + 1.25,
                 0.0, CURB_H, WOOD_LT, WOOD_MID, WOOD_DK, seed=30, ink_w=3,
                 grain_top=(1.0, -0.5), streaks=6)

    # 6. Back-left newel post, back end rail, and back-right newel post
    draw_newel_post(canvas, -X_RAIL, Y_BACK, 0.0, h=POST_H, seed=101)
    draw_back_end_rail(canvas, -X_RAIL + 1.4, X_RAIL - 1.4, Y_BACK, CURB_H * 0.72, RAIL_Z, n_balusters=3, seed=120)
    draw_newel_post(canvas, X_RAIL, Y_BACK, 0.0, h=POST_H, seed=105)

    # 7. Back-left balustrade run (x = -X_RAIL) + front-left newel post
    draw_balustrade_rail(canvas, -X_RAIL, Y_BACK + 1.4, Y_FRONT - 1.4, CURB_H * 0.72, RAIL_Z, n_balusters=7, seed=200)
    draw_newel_post(canvas, -X_RAIL, Y_FRONT, 0.0, h=POST_H, seed=110)

    # 8. Front-right balustrade run (x = +X_RAIL, overlaps stairwell opening cleanly!) + front-right newel post
    draw_balustrade_rail(canvas, X_RAIL, Y_BACK + 1.4, Y_FRONT - 1.4, CURB_H * 0.72, RAIL_Z, n_balusters=7, seed=300)
    draw_newel_post(canvas, X_RAIL, Y_FRONT, 0.0, h=POST_H, seed=115)

    # 8. Weathering, subtle grime & crisp outer ink pass
    canvas = add_global_weathering(canvas, seed=88)

    # 9. Tight crop + downsample 3x -> RES=6
    bbox = canvas.getbbox()
    pad = int(S * 0.3)
    crop = canvas.crop((
        max(0, bbox[0] - pad),
        max(0, bbox[1] - pad),
        min(W, bbox[2] + pad),
        min(H, bbox[3] + pad),
    ))
    tw = max(1, int(round(crop.width / SS)))
    th = max(1, int(round(crop.height / SS)))
    final = crop.resize((tw, th), Image.LANCZOS)
    final.save(OUT_CUT, optimize=True)
    print(f'Saved {OUT_CUT}: {final.size} (logical {tw/RES:.2f} x {th/RES:.2f})')


if __name__ == '__main__':
    render_stairs_down()
