"""Render high-resolution (RES=6, 2x supersampled) hand-inked isometric landmark assets
for Dustbound v10.100, matching the exact #17110c ink-line weathered art style of props.webp & bld.webp.

Generates:
  - v10.100/assets/landmarks.webp  (packed RGBA atlas)
  - source/src/2xa_landmarks.js    (LM_META + high-res drawLandmark/drawLandmarkCart/etc.)
  - source/art/remaster/landmarks_preview.png (contact sheet for visual QA)
"""
import os, math, random, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
RES = 6
SS = 2
S = RES * SS  # 12 px per logical px -> Lanczos downsampled to RES=6
OL = (23, 17, 12, 255)


def rgba(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def lerp_c(c1, c2, t):
    t = max(0.0, min(1.0, t))
    return tuple(int(round(c1[i] + (c2[i] - c1[i]) * t)) for i in range(4))


def add_ink_outline(im, thickness=3, col=OL):
    arr = np.array(im)
    mask = arr[..., 3] > 90
    if not mask.any():
        return im
    st = nd.generate_binary_structure(2, 2)
    dil = nd.binary_dilation(mask, structure=st, iterations=thickness)
    out = np.zeros_like(arr)
    out[dil] = col
    base = Image.fromarray(out)
    base.alpha_composite(im)
    return base


def add_weather_grain(im, seed=1, grain=14, rust_n=18, soot_n=0):
    """Apply subtle fine surface texture, rust mottling, and optional soot inside opaque pixels."""
    arr = np.array(im, dtype=np.float32)
    alpha = arr[..., 3]
    mask = alpha > 120
    if not mask.any():
        return im
    H, W = alpha.shape
    rng = np.random.default_rng(seed)
    # Multi-scale tactile grain (fine + medium)
    n1 = rng.normal(0, grain * 0.55, (H, W))
    h2, w2 = max(2, H // 4), max(2, W // 4)
    n2 = np.array(Image.fromarray((rng.normal(128, 36, (h2, w2))).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BILINEAR), dtype=np.float32) - 128.0
    delta = (n1 + n2 * (grain / 42.0))[..., None]
    # Don't wash out dark ink lines
    lum = arr[..., :3].mean(axis=2)
    not_ink = mask & (lum > 46)
    arr[..., :3] = np.where(not_ink[..., None], np.clip(arr[..., :3] + delta, 0, 255), arr[..., :3])

    # Organic rust blotches & streaks
    out_im = Image.fromarray(arr.astype(np.uint8))
    if rust_n > 0 or soot_n > 0:
        ys, xs = np.nonzero(not_ink)
        if len(xs) > 40:
            ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            od = ImageDraw.Draw(ov)
            r = random.Random(seed * 37 + 11)
            for _ in range(rust_n):
                idx = r.randrange(len(xs))
                rx, ry = int(xs[idx]), int(ys[idx])
                rw, rh = r.randint(S // 2, S * 2), r.randint(S // 2, int(S * 1.6))
                rc = r.choice([(138, 66, 30, 88), (110, 50, 24, 78), (156, 82, 38, 64)])
                od.ellipse([rx - rw, ry - rh, rx + rw, ry + rh], fill=rc)
                if r.random() < 0.45:
                    # vertical rust drip streak
                    od.rectangle([rx - 2, ry, rx + 2, ry + r.randint(S, S * 3)], fill=(116, 52, 24, 62))
            for _ in range(soot_n):
                idx = r.randrange(len(xs))
                rx, ry = int(xs[idx]), int(ys[idx])
                rw, rh = r.randint(S, S * 3), r.randint(S // 2, S * 2)
                od.ellipse([rx - rw, ry - rh, rx + rw, ry + rh], fill=(24, 20, 18, 86))
            ov = ov.filter(ImageFilter.GaussianBlur(radius=2.2))
            # Clip overlay to original mask
            ov_a = np.array(ov)
            ov_a[..., 3] = np.where(not_ink, ov_a[..., 3], 0)
            out_im.alpha_composite(Image.fromarray(ov_a))
    return out_im


def iso_fn(cx, cy):
    """2:1 isometric projection in supersampled pixel coords."""
    def P(x, y, z=0.0):
        return (cx + (x - y) * S, cy + (x + y) * 0.5 * S - z * S)
    return P


def draw_iso_box(d, P, x, y, z, dx, dy, dz, c_top, c_left, c_right, ol_w=2, rivets=False, ribs=0):
    """Draw a clean 2:1 isometric box with top, left (+y), and right (+x) faces."""
    hx, hy = dx * 0.5, dy * 0.5
    p000 = P(x - hx, y - hy, z)
    p100 = P(x + hx, y - hy, z)
    p110 = P(x + hx, y + hy, z)
    p010 = P(x - hx, y + hy, z)
    p001 = P(x - hx, y - hy, z + dz)
    p101 = P(x + hx, y - hy, z + dz)
    p111 = P(x + hx, y + hy, z + dz)
    p011 = P(x - hx, y + hy, z + dz)

    # Left face (+y): p010, p110, p111, p011
    d.polygon([p010, p110, p111, p011], fill=c_left)
    # Right face (+x): p100, p110, p111, p101
    d.polygon([p100, p110, p111, p101], fill=c_right)
    # Top face: p001, p101, p111, p011
    d.polygon([p001, p101, p111, p011], fill=c_top)

    if ribs > 0:
        for i in range(1, ribs):
            u = i / ribs
            a = P(x - hx + dx * u, y + hy, z + 0.15)
            b = P(x - hx + dx * u, y + hy, z + dz - 0.15)
            d.line([a, b], fill=(22, 18, 14, 110), width=max(1, ol_w))
            d.line([(a[0] + 2, a[1]), (b[0] + 2, b[1])], fill=(255, 240, 215, 36), width=1)

    if rivets:
        for u in (0.12, 0.35, 0.65, 0.88):
            for v in (0.18, 0.82):
                rp = P(x - hx + dx * u, y + hy, z + dz * v)
                d.ellipse([rp[0] - 2, rp[1] - 2, rp[0] + 2, rp[1] + 2], fill=(32, 26, 22, 160))
                d.point((rp[0] - 1, rp[1] - 1), fill=(240, 226, 200, 120))

    # Crisp bevel highlights & interior edge lines
    d.line([p011, p111, p101], fill=(255, 244, 224, 72), width=max(1, ol_w))
    if ol_w > 0:
        for a, b in [(p001, p101), (p101, p111), (p111, p011), (p011, p001),
                     (p010, p110), (p110, p100), (p010, p011), (p110, p111), (p100, p101)]:
            d.line([a, b], fill=OL, width=ol_w)


def draw_iso_cyl(d, P, x, y, z, rad, h, c_lit, c_mid, c_shd, ol_w=2):
    """Draw a vertical cylinder in isometric view with curved shading & elliptical cap."""
    rx, ry = rad * S * 1.35, rad * S * 0.72
    bx, by = P(x, y, z)
    tx, ty = P(x, y, z + h)
    # Body gradient via vertical strips
    N = 14
    for i in range(N):
        t0, t1 = i / N, (i + 1) / N
        x0 = bx - rx + t0 * rx * 2
        x1 = bx - rx + t1 * rx * 2
        # Lit from left-front
        col = lerp_c(c_lit, c_mid, t0 * 1.4) if t0 < 0.5 else lerp_c(c_mid, c_shd, (t0 - 0.5) * 2.0)
        dy0 = math.sin(math.acos(max(-1, min(1, t0 * 2 - 1)))) * ry
        dy1 = math.sin(math.acos(max(-1, min(1, t1 * 2 - 1)))) * ry
        d.polygon([(x0, ty), (x1, ty), (x1, by + dy1), (x0, by + dy0)], fill=col)
    # Bottom arc & side outlines
    d.arc([bx - rx, by - ry, bx + rx, by + ry], 0, 180, fill=OL, width=ol_w + 1)
    d.line([(bx - rx, ty), (bx - rx, by)], fill=OL, width=ol_w + 1)
    d.line([(bx + rx, ty), (bx + rx, by)], fill=OL, width=ol_w + 1)
    # Top ellipse
    d.ellipse([tx - rx, ty - ry, tx + rx, ty + ry], fill=c_lit, outline=OL, width=ol_w + 1)
    d.arc([tx - rx + 3, ty - ry + 2, tx + rx - 3, ty + ry - 2], 190, 340, fill=(255, 245, 224, 95), width=2)


def draw_strut(d, a, b, w_px, col, hl=None):
    d.line([a, b], fill=OL, width=w_px + 4)
    d.line([a, b], fill=col, width=w_px)
    if hl:
        d.line([(a[0] - 1, a[1] - 1), (b[0] - 1, b[1] - 1)], fill=hl, width=max(1, w_px // 3))


def finalize(im, lw, lh, seed=1, grain=13, rust=18, soot=0, outline=3):
    im = add_weather_grain(im, seed=seed, grain=grain, rust_n=rust, soot_n=soot)
    im = add_ink_outline(im, thickness=outline, col=OL)
    return im.resize((lw * RES, lh * RES), Image.LANCZOS)


def draw_iso_tube(d, P, x0, x1, y, z, r0, r1, c_lit, c_mid, c_shd, steps=28, stripe=None):
    """Draw a smooth tapered cylindrical tube along the X axis (for true aircraft fuselages & jet engines)."""
    # Draw from back (x0) to front (x1) with smoothly shaded elliptical rings
    for i in range(steps + 1):
        u = i / steps
        x = x0 + (x1 - x0) * u
        rad = r0 + (r1 - r0) * u
        cx_, cy_ = P(x, y, z)
        rx, ry = rad * S * 0.92, rad * S * 1.05
        # Paint shaded rim slices around the ring (top lit -> middle -> dark belly)
        N = 18
        for k in range(N):
            a0 = -math.pi * 0.5 + (k / N) * math.pi * 2
            a1 = -math.pi * 0.5 + ((k + 1) / N) * math.pi * 2
            # Light from top-left (-0.7, -0.7)
            nx, ny = math.cos((a0 + a1) * 0.5), math.sin((a0 + a1) * 0.5)
            lit = max(0.0, min(1.0, 0.52 - ny * 0.48 - nx * 0.18))
            col = lerp_c(c_shd, c_mid, lit * 2) if lit < 0.5 else lerp_c(c_mid, c_lit, (lit - 0.5) * 2)
            if stripe and abs(ny - 0.08) < 0.18 and nx > -0.1:
                col = stripe
            p0 = (cx_ + math.cos(a0) * rx, cy_ + math.sin(a0) * ry)
            p1 = (cx_ + math.cos(a1) * rx, cy_ + math.sin(a1) * ry)
            d.polygon([(cx_, cy_), p0, p1], fill=col)
        # Subtle panel ring seam every 7 steps
        if i > 0 and i < steps and i % 7 == 0:
            d.arc([cx_ - rx, cy_ - ry, cx_ + rx, cy_ + ry], -75, 115, fill=(23, 17, 12, 130), width=2)


# ==================== 1. CRASHED CARGO PLANE NOSE ====================
def mk_plane_nose():
    lw, lh = 84, 62
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.48, lh * S * 0.78)
    c_lit = rgba('#c4bfb2')
    c_mid = rgba('#8d897e')
    c_shd = rgba('#4e4b44')

    # Torn jagged rear cabin stringers & hollow dark bulkhead
    for rz, ry in [(1.5, 4.0), (4.2, 4.6), (7.2, 3.8), (9.6, 1.4), (8.6, -2.2), (4.8, -4.0)]:
        draw_strut(d, P(-12.2, ry, rz), P(-16.2, ry * 0.88, rz + 0.3), 4, rgba('#6e6a62'), rgba('#bab4a6'))
    rcx, rcy = P(-12.2, 0, 5.4)
    d.ellipse([rcx - 5.2 * S * 0.92, rcy - 5.2 * S * 1.05, rcx + 5.2 * S * 0.92, rcy + 5.2 * S * 1.05], fill=rgba('#1c1816'), outline=OL, width=4)

    # Smooth cylindrical main fuselage barrel
    draw_iso_tube(d, P, -12.0, 6.5, 0, 5.4, 5.2, 5.2, c_lit, c_mid, c_shd, steps=30, stripe=rgba('#b26a32'))
    # Smoothly tapered nose cone & dark weather-radar tip
    draw_iso_tube(d, P, 6.5, 13.5, 0, 5.0, 5.2, 2.2, c_lit, c_mid, c_shd, steps=16, stripe=rgba('#b26a32'))
    draw_iso_tube(d, P, 13.5, 16.0, 0, 4.7, 2.2, 0.7, rgba('#6a6258'), rgba('#4a443d'), rgba('#2a2622'), steps=8)

    # Multi-pane wrap-around cracked cockpit windshield
    for px0, px1, py0, py1 in [(6.4, 10.6, 3.2, 0.5), (6.4, 10.6, 0.1, -2.5), (5.8, 9.4, 4.4, 3.5)]:
        wpts = [P(px0, py0, 8.6), P(px1, py0 * 0.75, 6.9), P(px1, py1 * 0.75, 6.9), P(px0, py1, 8.6)]
        d.polygon(wpts, fill=rgba('#202a30'), outline=OL)
        d.line(wpts + [wpts[0]], fill=OL, width=3)
        g0 = (wpts[0][0] * 0.7 + wpts[2][0] * 0.3, wpts[0][1] * 0.7 + wpts[2][1] * 0.3)
        g1 = (wpts[1][0] * 0.7 + wpts[3][0] * 0.3, wpts[1][1] * 0.7 + wpts[3][1] * 0.3)
        d.line([g0, g1], fill=(186, 212, 220, 105), width=2)

    # Round riveted side porthole windows
    for wx in (-9.0, -5.6, -2.2, 1.2):
        wp = P(wx, 4.4, 6.6)
        d.ellipse([wp[0] - 8, wp[1] - 9, wp[0] + 8, wp[1] + 9], fill=rgba('#1e262b'), outline=OL, width=3)
        d.arc([wp[0] - 5, wp[1] - 6, wp[0] + 5, wp[1] + 6], 200, 320, fill=(185, 210, 218, 95), width=2)

    return finalize(im, lw, lh, seed=101, grain=15, rust=24, soot=14)


# ==================== 2. CRASHED CARGO PLANE TAIL ====================
def mk_plane_tail():
    lw, lh = 76, 68
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.52, lh * S * 0.80)
    c_lit = rgba('#c4bfb2')
    c_mid = rgba('#8d897e')
    c_shd = rgba('#4e4b44')

    # Far horizontal stabilizer
    hfar = [P(-6.5, -2.2, 5.2), P(-12.0, -7.8, 5.0), P(-14.6, -7.4, 5.0), P(-10.8, -1.8, 5.2)]
    d.polygon(hfar, fill=rgba('#8a867c'), outline=OL)
    d.line(hfar + [hfar[0]], fill=OL, width=3)

    # Smooth tapered rear fuselage cone
    draw_iso_tube(d, P, -12.0, 9.5, 0, 4.8, 2.2, 4.8, c_lit, c_mid, c_shd, steps=28, stripe=rgba('#b26a32'))

    # Near horizontal stabilizer winglet
    hnear = [P(-5.5, 2.0, 5.2), P(-10.5, 9.8, 4.6), P(-13.8, 9.2, 4.4), P(-10.5, 1.8, 5.0)]
    d.polygon(hnear, fill=rgba('#b4afa2'), outline=OL)
    d.line(hnear + [hnear[0]], fill=OL, width=4)

    # Tall swept vertical tail fin with rudder & faded military stripe
    fin = [P(-1.0, 0, 8.6), P(-10.8, 0, 6.2), P(-16.4, 0, 28.8), P(-9.8, 0, 29.5)]
    d.polygon(fin, fill=rgba('#9c978c'), outline=OL)
    d.polygon([P(-1.0, 0, 8.6), P(-3.8, 0, 8.0), P(-11.4, 0, 29.2), P(-9.8, 0, 29.5)], fill=rgba('#c6c1b4'))
    d.line([P(-7.2, 0, 7.2), P(-13.8, 0, 28.9)], fill=OL, width=3)
    st = [P(-5.4, 0, 17.5), P(-13.2, 0, 16.5), P(-14.6, 0, 21.8), P(-7.2, 0, 22.6)]
    d.polygon(st, fill=rgba('#9e4832'))
    st2 = [P(-6.4, 0, 22.6), P(-14.6, 0, 21.8), P(-15.0, 0, 23.4), P(-7.0, 0, 24.2)]
    d.polygon(st2, fill=rgba('#c29446'))
    d.line(fin + [fin[0]], fill=OL, width=4)

    # Torn front ribs
    for rz, ry in [(2.5, 3.2), (5.5, 3.6), (7.6, 1.2), (4.5, -2.8)]:
        draw_strut(d, P(9.4, ry, rz), P(12.8, ry, rz + 0.4), 4, rgba('#6e6a62'), rgba('#bab4a6'))

    return finalize(im, lw, lh, seed=102, grain=15, rust=22, soot=14)


# ==================== 3. BROKEN AIRPLANE WING ====================
def mk_plane_wing():
    lw, lh = 66, 40
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.50, lh * S * 0.72)

    # Cylindrical underslung jet turbine nacelle
    draw_iso_tube(d, P, -3.5, 5.5, 3.4, 2.2, 2.2, 2.4, rgba('#787c80'), rgba('#54585c'), rgba('#303438'), steps=14)
    ip = P(5.6, 3.4, 2.2)
    d.ellipse([ip[0] - 22, ip[1] - 25, ip[0] + 22, ip[1] + 25], fill=rgba('#1c1e20'), outline=OL, width=4)
    for a in range(0, 360, 40):
        rad = math.radians(a)
        d.line([ip, (ip[0] + math.cos(rad) * 18, ip[1] + math.sin(rad) * 20)], fill=rgba('#5c6066'), width=2)
    d.ellipse([ip[0] - 6, ip[1] - 7, ip[0] + 6, ip[1] + 7], fill=rgba('#6e7276'), outline=OL, width=2)

    # Tapered swept aluminum wing slab
    top = [P(-13.5, -3.6, 3.6), P(14.5, -3.4, 1.4), P(15.2, 1.4, 1.2), P(-11.5, 4.8, 4.0)]
    edge = [P(-11.5, 4.8, 4.0), P(15.2, 1.4, 1.2), P(15.2, 1.4, 0.2), P(-11.5, 4.8, 2.0)]
    d.polygon(edge, fill=rgba('#58544c'), outline=OL)
    d.polygon(top, fill=rgba('#b2ada0'), outline=OL)
    for u in (0.2, 0.4, 0.6, 0.8):
        a = (top[0][0] * (1 - u) + top[1][0] * u, top[0][1] * (1 - u) + top[1][1] * u)
        b = (top[3][0] * (1 - u) + top[2][0] * u, top[3][1] * (1 - u) + top[2][1] * u)
        d.line([a, b], fill=(23, 17, 12, 145), width=2)
    rp = P(2.0, -0.2, 2.6)
    d.ellipse([rp[0] - 20, rp[1] - 11, rp[0] + 20, rp[1] + 11], fill=rgba('#9e4832'), outline=rgba('#d2c8b0'), width=3)
    d.line(top + [top[0]], fill=OL, width=4)

    return finalize(im, lw, lh, seed=103, grain=14, rust=18, soot=10)


# ==================== 4. ABANDONED RADIO BROADCAST MAST ====================
def mk_radiomast():
    lw, lh = 48, 104
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.50, lh * S * 0.90)

    # Heavy concrete foundation footing & anchor bolts
    draw_iso_box(d, P, 0, 0, 0, 9.6, 9.6, 2.6, rgba('#9a958b'), rgba('#7a756c'), rgba('#58544c'), ol_w=2)

    # 4 tapered steel lattice legs + alternating signal-red / off-white cross-bracing
    H_TOP = 78.0
    def w_at(z):
        u = z / H_TOP
        return 3.6 * (1.0 - u) + 0.95 * u

    # Back braces first
    for z in range(4, 74, 8):
        w0, w1 = w_at(z), w_at(z + 8)
        col = rgba('#9e4636') if (z // 16) % 2 else rgba('#c2bab0')
        draw_strut(d, P(-w0, -w0, z), P(w0, -w0, z), 5, col)
        draw_strut(d, P(-w0, -w0, z), P(w1, -w1, z + 8), 3, rgba('#5c5650'))
        draw_strut(d, P(w0, -w0, z), P(-w1, -w1, z + 8), 3, rgba('#5c5650'))

    # 4 corner legs
    for sx, sy in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
        col = rgba('#78726a') if sx < 0 else rgba('#58544e')
        draw_strut(d, P(sx * 3.6, sy * 3.6, 2.4), P(sx * 0.95, sy * 0.95, H_TOP), 6, col, rgba('#b4aea2'))

    # Front & side cross-bracing
    for z in range(4, 74, 8):
        w0, w1 = w_at(z), w_at(z + 8)
        col = rgba('#a44a38') if (z // 16) % 2 else rgba('#cac2b6')
        hl = rgba('#c8705a') if (z // 16) % 2 else rgba('#e4dcd0')
        draw_strut(d, P(-w0, w0, z), P(w0, w0, z), 5, col, hl)
        draw_strut(d, P(w0, -w0, z), P(w0, w0, z), 5, col)
        draw_strut(d, P(-w0, w0, z), P(w1, w1, z + 8), 3, col)
        draw_strut(d, P(w0, w0, z), P(-w1, w1, z + 8), 3, col)
        draw_strut(d, P(w0, -w0, z), P(w1, w1, z + 8), 3, rgba('#5c5650'))

    # Side maintenance ladder rungs
    draw_strut(d, P(-2.2, 2.4, 2.6), P(-0.8, 1.0, 64), 3, rgba('#484440'))
    for z in range(6, 64, 4):
        u = z / 64.0
        lx = -2.2 * (1 - u) - 0.8 * u
        ly = 2.4 * (1 - u) + 1.0 * u
        d.line([P(lx - 0.6, ly, z), P(lx + 0.6, ly, z)], fill=OL, width=3)

    # Mounted circular microwave dish near top
    dp = P(3.0, 0.5, 61)
    draw_strut(d, P(1.2, 0.5, 61), dp, 4, rgba('#58544e'))
    d.ellipse([dp[0] - 28, dp[1] - 32, dp[0] + 28, dp[1] + 32], fill=rgba('#bfb8ac'), outline=OL, width=4)
    d.ellipse([dp[0] - 18, dp[1] - 21, dp[0] + 20, dp[1] + 21], fill=rgba('#8c857a'), outline=rgba('#58524a'), width=2)
    d.line([dp, (dp[0] + 18, dp[1] - 2)], fill=OL, width=4)
    d.ellipse([dp[0] + 14, dp[1] - 6, dp[0] + 22, dp[1] + 2], fill=rgba('#484440'), outline=OL, width=2)

    # Top lightning spike & red glass obstruction beacon
    draw_strut(d, P(0, 0, H_TOP), P(0, 0, H_TOP + 10), 4, rgba('#9a968e'))
    tp = P(0, 0, H_TOP + 10.5)
    d.ellipse([tp[0] - 11, tp[1] - 11, tp[0] + 11, tp[1] + 11], fill=rgba('#c84434'), outline=OL, width=4)
    d.ellipse([tp[0] - 5, tp[1] - 6, tp[0] + 1, tp[1] - 1], fill=rgba('#ff9a7e'))

    return finalize(im, lw, lh, seed=104, grain=12, rust=16, outline=3)


# ==================== 5. RADIO RELAY TERMINAL (OFF / ON) ====================
def mk_relay(active=False):
    lw, lh = 34, 38
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.50, lh * S * 0.84)

    # Concrete plinth
    draw_iso_box(d, P, 0, 0, 0, 10.0, 8.2, 1.8, rgba('#969186'), rgba('#767268'), rgba('#56524a'), ol_w=2)
    # Main steel cabinet housing
    draw_iso_box(d, P, 0, 0, 1.8, 8.4, 6.6, 13.5, rgba('#788286'), rgba('#5c6468'), rgba('#3e4448'), ol_w=2, rivets=True)
    # Weather hood overhanging top
    draw_iso_box(d, P, 0, 0.3, 15.2, 9.0, 7.4, 1.2, rgba('#8a9296'), rgba('#646c70'), rgba('#444a4e'), ol_w=2)

    # Louvered side vents on +x face
    for vz in (4.0, 5.2, 6.4, 7.6):
        d.line([P(4.25, -2.0, vz), P(4.25, 2.0, vz)], fill=OL, width=4)

    # Recessed front instrument console on +y face
    scr = [P(-3.1, 3.35, 8.4), P(3.1, 3.35, 8.4), P(3.1, 3.35, 13.6), P(-3.1, 3.35, 13.6)]
    d.polygon(scr, fill=rgba('#1c2624') if active else rgba('#1b1d1f'), outline=OL)
    # Oscilloscope wave or static screen
    sc2 = [P(-2.4, 3.4, 9.6), P(0.6, 3.4, 9.6), P(0.6, 3.4, 12.6), P(-2.4, 3.4, 12.6)]
    d.polygon(sc2, fill=rgba('#284c3c') if active else rgba('#242628'), outline=OL)
    if active:
        wpts = [P(-2.2 + i * 0.45, 3.45, 11.1 + math.sin(i * 1.3) * 0.75) for i in range(7)]
        d.line(wpts, fill=rgba('#8be8b8'), width=3)
    # Status LEDs & rotary dials
    led = P(2.0, 3.45, 12.0)
    d.ellipse([led[0] - 6, led[1] - 6, led[0] + 6, led[1] + 6], fill=rgba('#78e8a8') if active else rgba('#e08a38'), outline=OL, width=2)
    for dx_ in (-1.8, 0.2, 2.0):
        kp = P(dx_, 3.45, 6.2)
        d.ellipse([kp[0] - 5, kp[1] - 5, kp[0] + 5, kp[1] + 5], fill=rgba('#484c50'), outline=OL, width=2)

    # Telescoping whip antenna & beacon tip
    draw_strut(d, P(-2.6, -2.0, 16.4), P(-2.6, -2.0, 27.5), 4, rgba('#a2a6a8'))
    tip = P(-2.6, -2.0, 28.0)
    d.ellipse([tip[0] - 7, tip[1] - 7, tip[0] + 7, tip[1] + 7], fill=rgba('#78e8d8') if active else rgba('#c84434'), outline=OL, width=3)

    return finalize(im, lw, lh, seed=105 + (1 if active else 0), grain=12, rust=12)


# ==================== 6. WATER TREATMENT PUMP MANIFOLD ====================
def mk_pumpbank():
    lw, lh = 46, 42
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.50, lh * S * 0.82)

    # Concrete mounting skid
    draw_iso_box(d, P, 0, 0, 0, 13.5, 8.5, 2.4, rgba('#989389'), rgba('#7a756c'), rgba('#58544c'), ol_w=2)

    # Twin cylindrical pressure filter tanks
    draw_iso_cyl(d, P, -3.5, 0, 2.4, 2.8, 12.5, rgba('#788e9a'), rgba('#586d78'), rgba('#3a4a52'), ol_w=2)
    draw_iso_cyl(d, P, 3.5, 0, 2.4, 2.8, 11.2, rgba('#9c6a4a'), rgba('#7a5036'), rgba('#4e3220'), ol_w=2)

    # Horizontal overhead steel pipe manifold & bolted flanges
    draw_strut(d, P(-3.5, 0, 15.2), P(-3.5, 0, 17.5), 8, rgba('#72787c'), rgba('#a6acb0'))
    draw_strut(d, P(3.5, 0, 13.8), P(3.5, 0, 17.5), 8, rgba('#72787c'), rgba('#a6acb0'))
    draw_strut(d, P(-3.5, 0, 17.5), P(3.5, 0, 17.5), 8, rgba('#7c8286'), rgba('#b0b6ba'))
    draw_strut(d, P(0, 0, 17.5), P(0, 4.4, 17.5), 7, rgba('#72787c'), rgba('#a6acb0'))

    # Analog pressure gauge
    gp = P(-3.5, 2.8, 11.0)
    d.ellipse([gp[0] - 11, gp[1] - 11, gp[0] + 11, gp[1] + 11], fill=rgba('#ded6c2'), outline=OL, width=3)
    d.line([gp, (gp[0] + 6, gp[1] - 5)], fill=rgba('#a83226'), width=3)

    # Spoked red cast-iron handwheel valve
    vp = P(0, 4.8, 17.5)
    d.ellipse([vp[0] - 16, vp[1] - 16, vp[0] + 16, vp[1] + 16], outline=OL, width=9)
    d.ellipse([vp[0] - 16, vp[1] - 16, vp[0] + 16, vp[1] + 16], outline=rgba('#b24634'), width=5)
    for a in range(0, 180, 45):
        rad = math.radians(a)
        d.line([(vp[0] - math.cos(rad) * 14, vp[1] - math.sin(rad) * 14),
                (vp[0] + math.cos(rad) * 14, vp[1] + math.sin(rad) * 14)], fill=rgba('#9c3c2c'), width=4)
    d.ellipse([vp[0] - 5, vp[1] - 5, vp[0] + 5, vp[1] + 5], fill=rgba('#484c50'), outline=OL, width=2)

    return finalize(im, lw, lh, seed=107, grain=14, rust=22)


# ==================== 7. MILITARY SANDBAG BARRICADE ====================
def mk_sandbag():
    lw, lh = 36, 26
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.50, lh * S * 0.78)
    cols = [(rgba('#b0a080'), rgba('#8e7f62'), rgba('#645944')),
            (rgba('#a49678'), rgba('#82745a'), rgba('#5a503e')),
            (rgba('#b8a888'), rgba('#948668'), rgba('#6c604a'))]

    # 3 staggered courses of plump burlap sandbags
    for row in range(3):
        n = 4 - (row // 2)
        z = row * 2.3
        for i in range(n):
            ox = (i - (n - 1) * 0.5) * 3.9 + (0.6 if row % 2 else 0.0)
            cx_, cy_ = P(ox, 0, z + 1.2)
            c_hi, c_mid, c_sh = cols[(row + i) % 3]
            rx, ry = int(S * 2.4), int(S * 1.45)
            # Plump rounded bag silhouette
            d.ellipse([cx_ - rx, cy_ - ry, cx_ + rx, cy_ + ry], fill=c_mid, outline=OL, width=4)
            # Sunlit top bulge
            d.ellipse([cx_ - rx + 6, cy_ - ry + 3, cx_ + rx - 8, cy_ + 2], fill=c_hi)
            # Bottom crease shadow
            d.arc([cx_ - rx + 4, cy_ - ry + 4, cx_ + rx - 4, cy_ + ry - 3], 15, 165, fill=c_sh, width=5)
            # Stitched burlap seam across middle
            d.line([(cx_ - rx + 8, cy_), (cx_ + rx - 8, cy_ + 2)], fill=(54, 44, 32, 130), width=2)

    return finalize(im, lw, lh, seed=108, grain=18, rust=4)


# ==================== 8. MILITARY CHECKPOINT WATCHTOWER ====================
def mk_watchtower():
    lw, lh = 60, 88
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.50, lh * S * 0.86)
    c_wood = rgba('#785c3e')
    c_wdk = rgba('#523d28')
    c_whl = rgba('#9a7a56')

    # Back stilts & diagonal timber X-bracing
    draw_strut(d, P(-5.2, -5.2, 0), P(-5.2, -5.2, 32), 7, c_wdk)
    draw_strut(d, P(5.2, -5.2, 0), P(5.2, -5.2, 32), 7, c_wdk)
    draw_strut(d, P(-5.2, -5.2, 2), P(5.2, -5.2, 30), 4, c_wdk)
    draw_strut(d, P(5.2, -5.2, 2), P(-5.2, -5.2, 30), 4, c_wdk)

    # Front & side stilts + cross braces
    draw_strut(d, P(-5.2, 5.2, 0), P(-5.2, 5.2, 32), 8, c_wood, c_whl)
    draw_strut(d, P(5.2, 5.2, 0), P(5.2, 5.2, 32), 8, c_wood, c_whl)
    draw_strut(d, P(-5.2, 5.2, 2), P(5.2, 5.2, 30), 5, c_wood, c_whl)
    draw_strut(d, P(5.2, 5.2, 2), P(-5.2, 5.2, 30), 5, c_wood)
    draw_strut(d, P(5.2, -5.2, 2), P(5.2, 5.2, 30), 5, c_wdk)
    draw_strut(d, P(5.2, 5.2, 2), P(5.2, -5.2, 30), 5, c_wdk)

    # Wooden access ladder leaning up front-left
    draw_strut(d, P(-1.8, 7.0, 0), P(-1.8, 5.4, 32), 4, c_wood, c_whl)
    draw_strut(d, P(0.8, 7.0, 0), P(0.8, 5.4, 32), 4, c_wood, c_whl)
    for z in range(3, 31, 3):
        u = z / 32.0
        ly = 7.0 * (1 - u) + 5.4 * u
        d.line([P(-1.8, ly, z), P(0.8, ly, z)], fill=OL, width=5)
        d.line([P(-1.8, ly, z), P(0.8, ly, z)], fill=c_whl, width=2)

    # Overhanging timber deck platform
    draw_iso_box(d, P, 0, 0, 31.5, 15.2, 15.2, 2.2, rgba('#8a6c48'), c_wood, c_wdk, ol_w=2)
    # Armored olive-steel guard booth with corrugated ribs
    draw_iso_box(d, P, 0, 0, 33.7, 11.6, 11.6, 10.5, rgba('#747a5e'), rgba('#5a6048'), rgba('#3e4232'), ol_w=2, ribs=6)

    # Sandbag parapet stacked along front railing
    for ox in (-4.4, -1.6, 1.4, 4.2):
        cx_, cy_ = P(ox, 6.4, 34.8)
        d.ellipse([cx_ - 18, cy_ - 11, cx_ + 18, cy_ + 11], fill=rgba('#9c8e70'), outline=OL, width=3)
        d.ellipse([cx_ - 13, cy_ - 8, cx_ + 12, cy_ - 1], fill=rgba('#b6a686'))

    # Dark armored lookout slit windows on both visible faces
    w1 = [P(-4.4, 5.85, 39.2), P(4.4, 5.85, 39.2), P(4.4, 5.85, 42.2), P(-4.4, 5.85, 42.2)]
    d.polygon(w1, fill=rgba('#1c2224'), outline=OL)
    w2 = [P(5.85, -4.4, 39.2), P(5.85, 4.4, 39.2), P(5.85, 4.4, 42.2), P(5.85, -4.4, 42.2)]
    d.polygon(w2, fill=rgba('#161b1d'), outline=OL)

    # Overhanging rusted corrugated tin roof
    draw_iso_box(d, P, 0, 0, 44.2, 15.6, 15.6, 1.8, rgba('#986240'), rgba('#784c30'), rgba('#52321e'), ol_w=2)
    for rx in range(-6, 7, 2):
        d.line([P(rx, -7.6, 46.0), P(rx, 7.6, 46.0)], fill=(38, 22, 14, 130), width=2)

    return finalize(im, lw, lh, seed=109, grain=14, rust=22)


# ==================== 9. SUBSTATION HIGH-VOLTAGE TRANSFORMER ====================
def mk_transformer():
    lw, lh = 48, 50
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.50, lh * S * 0.84)

    # Concrete pad
    draw_iso_box(d, P, 0, 0, 0, 14.5, 11.5, 2.0, rgba('#969186'), rgba('#767268'), rgba('#56524a'), ol_w=2)
    # Main steel transformer tank with vertical cooling radiator fins
    draw_iso_box(d, P, 0, 0, 2.0, 11.6, 9.0, 13.0, rgba('#747e82'), rgba('#586266'), rgba('#3c4448'), ol_w=2, ribs=7, rivets=True)
    # Top steel oil conservator drum on back edge
    draw_iso_box(d, P, -1.5, -2.5, 15.0, 7.2, 3.2, 3.0, rgba('#869094'), rgba('#626c70'), rgba('#444c50'), ol_w=2)

    # Yellow high-voltage warning diamond on front face
    vp = P(2.8, 4.55, 8.8)
    d.polygon([(vp[0], vp[1] - 16), (vp[0] + 15, vp[1]), (vp[0], vp[1] + 16), (vp[0] - 15, vp[1])], fill=rgba('#cca43c'), outline=OL)
    d.line([(vp[0] + 2, vp[1] - 8), (vp[0] - 3, vp[1] + 1), (vp[0] + 3, vp[1] + 1), (vp[0] - 2, vp[1] + 9)], fill=OL, width=3)

    # 3 tall ribbed brown-porcelain ceramic high-voltage insulator bushings
    for bx in (-3.6, 0.0, 3.6):
        draw_strut(d, P(bx, 1.0, 15.0), P(bx, 1.0, 26.5), 8, rgba('#8c7058'), rgba('#b89a7e'))
        for rz in (17.0, 19.2, 21.4, 23.6):
            cp = P(bx, 1.0, rz)
            d.ellipse([cp[0] - 14, cp[1] - 6, cp[0] + 14, cp[1] + 6], fill=rgba('#a88c72'), outline=OL, width=3)
        # Copper terminal cap on top
        tp = P(bx, 1.0, 26.8)
        d.ellipse([tp[0] - 8, tp[1] - 5, tp[0] + 8, tp[1] + 5], fill=rgba('#b87642'), outline=OL, width=3)

    return finalize(im, lw, lh, seed=110, grain=13, rust=20)


# ==================== 10. INDUSTRIAL CABLE SPOOL ====================
def mk_spool():
    lw, lh = 30, 28
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.50, lh * S * 0.80)

    # Bottom wooden flange
    draw_iso_cyl(d, P, 0, 0, 0, 4.2, 1.6, rgba('#a68b66'), rgba('#846c4c'), rgba('#5a4832'), ol_w=2)
    # Wound oxidized copper wire core with horizontal coil grooves
    draw_iso_cyl(d, P, 0, 0, 1.6, 3.1, 6.8, rgba('#b87846'), rgba('#925c34'), rgba('#623c20'), ol_w=2)
    for cz in (2.8, 4.0, 5.2, 6.4, 7.6):
        cp = P(0, 0, cz)
        d.arc([cp[0] - 48, cp[1] - 24, cp[0] + 48, cp[1] + 24], 12, 168, fill=(48, 28, 16, 150), width=3)
    # Top wooden plank flange + iron hub ring
    draw_iso_cyl(d, P, 0, 0, 8.4, 4.2, 1.6, rgba('#b29670'), rgba('#8c7252'), rgba('#604d36'), ol_w=2)
    hp = P(0, 0, 10.0)
    d.ellipse([hp[0] - 18, hp[1] - 10, hp[0] + 18, hp[1] + 10], fill=rgba('#585c60'), outline=OL, width=3)
    d.ellipse([hp[0] - 8, hp[1] - 4, hp[0] + 8, hp[1] + 4], fill=rgba('#221c18'))

    return finalize(im, lw, lh, seed=111, grain=15, rust=10)


# ==================== 11. HAND-PULLED SALVAGE CART ====================
def mk_cart():
    lw, lh = 38, 30
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.46, lh * S * 0.80)

    # Far wheel (behind bed)
    w_far = P(0, -4.4, 3.4)
    d.ellipse([w_far[0] - 28, w_far[1] - 28, w_far[0] + 28, w_far[1] + 28], outline=OL, width=10)
    d.ellipse([w_far[0] - 28, w_far[1] - 28, w_far[0] + 28, w_far[1] + 28], outline=rgba('#58524c'), width=5)

    # Wooden slat cargo bed + iron corner brackets
    draw_iso_box(d, P, 0, 0, 3.0, 11.2, 7.6, 4.6, rgba('#96744e'), rgba('#7a5c3c'), rgba('#543e26'), ol_w=2, ribs=4)
    # Strapped olive canvas tarp bundle & crate inside bed
    draw_iso_box(d, P, -1.2, -0.3, 7.6, 7.4, 5.4, 3.0, rgba('#747c5a'), rgba('#5a6246'), rgba('#3e4430'), ol_w=2)
    # Tie-down rope straps over bundle
    for rx in (-3.2, 0.8):
        d.line([P(rx, -3.0, 7.6), P(rx, -3.0, 10.6), P(rx, 2.4, 10.6), P(rx, 2.4, 7.6)], fill=rgba('#c4a468'), width=4)

    # Twin curved wooden pull handles extending forward (+x)
    draw_strut(d, P(5.2, -2.6, 4.8), P(11.4, -2.6, 5.6), 6, rgba('#7a5a38'), rgba('#a88258'))
    draw_strut(d, P(5.2, 2.6, 4.8), P(11.4, 2.6, 5.6), 6, rgba('#7a5a38'), rgba('#a88258'))
    draw_strut(d, P(10.8, -2.6, 5.5), P(10.8, 2.6, 5.5), 5, rgba('#6e4e2e'))

    # Near spoked iron wheel
    w_near = P(0, 4.4, 3.6)
    d.ellipse([w_near[0] - 30, w_near[1] - 30, w_near[0] + 30, w_near[1] + 30], fill=(0, 0, 0, 0), outline=OL, width=12)
    d.ellipse([w_near[0] - 30, w_near[1] - 30, w_near[0] + 30, w_near[1] + 30], outline=rgba('#6e6860'), width=6)
    for a in range(0, 180, 30):
        rad = math.radians(a)
        d.line([(w_near[0] - math.cos(rad) * 26, w_near[1] - math.sin(rad) * 26),
                (w_near[0] + math.cos(rad) * 26, w_near[1] + math.sin(rad) * 26)], fill=rgba('#48443e'), width=4)
    d.ellipse([w_near[0] - 9, w_near[1] - 9, w_near[0] + 9, w_near[1] + 9], fill=rgba('#8a6844'), outline=OL, width=3)

    return finalize(im, lw, lh, seed=112, grain=14, rust=12)


# ==================== 12. SUPPLY DROP BEACON & HIDDEN STASH ====================
def mk_beacon(active=True):
    lw, lh = 32, 36
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.50, lh * S * 0.84)

    # Olive military airdrop footlocker
    draw_iso_box(d, P, 0, 0, 0, 10.2, 6.8, 6.0, rgba('#747c5c'), rgba('#5a6246'), rgba('#3e4430'), ol_w=2, rivets=True)
    # Amber tie-down webbing straps
    for sx in (-2.6, 2.6):
        d.line([P(sx, -3.4, 6.0), P(sx, 3.4, 6.0), P(sx, 3.4, 0.2)], fill=rgba('#d4983e'), width=8)
        d.line([P(sx, -3.4, 6.0), P(sx, 3.4, 6.0), P(sx, 3.4, 0.2)], fill=OL, width=2)
    # Telescoping radio strobe antenna
    draw_strut(d, P(-3.6, -2.0, 6.0), P(-3.6, -2.0, 21.0), 4, rgba('#9ea4a8'))
    tp = P(-3.6, -2.0, 21.6)
    col = rgba('#78e8e0') if active else rgba('#d88a38')
    d.ellipse([tp[0] - 9, tp[1] - 9, tp[0] + 9, tp[1] + 9], fill=col, outline=OL, width=3)
    d.ellipse([tp[0] - 4, tp[1] - 5, tp[0] + 1, tp[1] - 1], fill=(255, 255, 255, 210))

    return finalize(im, lw, lh, seed=113 + (1 if active else 0), grain=12, rust=8)


def mk_stash():
    lw, lh = 30, 24
    im = Image.new('RGBA', (lw * S, lh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = iso_fn(lw * S * 0.50, lh * S * 0.80)

    # Half-buried footlocker + draped camo tarp & stones
    draw_iso_box(d, P, 0, 0, 0, 9.2, 6.4, 4.4, rgba('#8c7a5c'), rgba('#6e5e46'), rgba('#4c4030'), ol_w=2, rivets=True)
    # Draped olive tarp over corner
    tarp = [P(-5.2, -2.2, 1.0), P(-1.5, -3.6, 4.6), P(3.8, -1.8, 4.6), P(2.5, 3.6, 4.4), P(-3.8, 3.8, 0.8)]
    d.polygon(tarp, fill=rgba('#666e50'), outline=OL)
    d.line(tarp + [tarp[0]], fill=OL, width=4)
    # Anchoring stones
    for sx, sy in [(-4.8, 2.4), (4.6, 2.2)]:
        sp = P(sx, sy, 0.8)
        d.ellipse([sp[0] - 14, sp[1] - 10, sp[0] + 14, sp[1] + 10], fill=rgba('#8a847a'), outline=OL, width=3)

    return finalize(im, lw, lh, seed=114, grain=16, rust=6)


def main():
    sprites = [
        ('plane_nose', mk_plane_nose(), 84, 62, 11),
        ('plane_tail', mk_plane_tail(), 76, 68, 11),
        ('plane_wing', mk_plane_wing(), 66, 40, 8),
        ('radiomast',  mk_radiomast(),  48, 104, 8),
        ('relay_off',  mk_relay(False), 34, 38, 6),
        ('relay_on',   mk_relay(True),  34, 38, 6),
        ('pumpbank',   mk_pumpbank(),   46, 42, 7),
        ('sandbag',    mk_sandbag(),    36, 26, 6),
        ('watchtower', mk_watchtower(), 60, 88, 10),
        ('transformer',mk_transformer(),48, 50, 8),
        ('spool',      mk_spool(),      30, 28, 5),
        ('cart',       mk_cart(),       38, 30, 6),
        ('beacon_off', mk_beacon(False),32, 36, 6),
        ('beacon_on',  mk_beacon(True), 32, 36, 6),
        ('stash',      mk_stash(),      30, 24, 5),
    ]

    # Simple shelf-pack into a clean power-friendly WebP atlas
    PAD = 8
    MAX_W = 2048
    x, y, row_h = PAD, PAD, 0
    placed = {}
    for name, im, lw, lh, pad in sprites:
        w, h = im.size
        if x + w + PAD > MAX_W:
            x = PAD
            y += row_h + PAD
            row_h = 0
        placed[name] = (x, y, w, h, lw, lh, pad, im)
        x += w + PAD
        row_h = max(row_h, h)
    atlas_w = MAX_W
    atlas_h = y + row_h + PAD
    atlas = Image.new('RGBA', (atlas_w, atlas_h), (0, 0, 0, 0))
    meta = {}
    for name, (px, py, w, h, lw, lh, pad, im) in placed.items():
        atlas.paste(im, (px, py))
        meta[name] = [px, py, w, h, lw, lh, pad]

    # Save atlas to source/art/remaster/landmarks.webp (and preview contact sheet)
    atlas_path = os.path.join(HERE, 'landmarks.webp')
    atlas.save(atlas_path, 'WEBP', quality=92, method=6)
    print(f'Saved {atlas_path} ({atlas_w}x{atlas_h}, {os.path.getsize(atlas_path)//1024} KB)')

    # Build a dark-wasteland-ground preview contact sheet for visual verification (all 15 sprites)
    prev = Image.new('RGB', (1300, 1100), (112, 92, 68))
    pd = ImageDraw.Draw(prev)
    px, py, rh = 20, 20, 0
    for name, im, lw, lh, pad in sprites:
        sc = 0.48 if im.height > 420 else 0.62
        th = im.resize((int(im.width * sc), int(im.height * sc)), Image.LANCZOS)
        if px + th.width + 20 > 1280:
            px = 20
            py += rh + 26
            rh = 0
        prev.paste(th, (px, py), th)
        pd.text((px, py + th.height + 4), name, fill=(240, 228, 198))
        px += th.width + 24
        rh = max(rh, th.height + 16)
    prev_path = os.path.join(HERE, 'landmarks_preview.png')
    prev.save(prev_path)
    print(f'Saved preview {prev_path}')

    # Write source/src/2xa_landmarks.js
    js_path = os.path.join(ROOT, 'source', 'src', '2xa_landmarks.js')
    js = (
        "// ================= v10.100 HIGH-RES ILLUSTRATED LANDMARK ATLAS =================\n"
        "const LM_META=" + json.dumps(meta, separators=(',', ':')) + ";\n"
        "function drawLandmark(key,sx,sy,alpha,mir,sc){\n"
        "  const m=LM_META[key];if(!m||!IMG.landmarks)return null;\n"
        "  sc=sc||1;const lw=m[4]*sc,lh=m[5]*sc,pad=m[6]*sc;\n"
        "  const c=pre('lm_'+key+'_'+Math.round(sc*10),Math.round(lw*K),Math.round(lh*K),(g,w,h)=>{\n"
        "    g.drawImage(IMG.landmarks,m[0],m[1],m[2],m[3],0,0,w,h);\n"
        "  });\n"
        "  const x=RP(sx-lw/2),y=RP(sy+4-lh+pad);\n"
        "  if(alpha!==undefined&&alpha<1)ctx.globalAlpha=alpha;\n"
        "  if(mir){ctx.save();ctx.translate(x+lw,y);ctx.scale(-1,1);ctx.drawImage(c,0,0,lw,lh);ctx.restore();}\n"
        "  else ctx.drawImage(c,x,y,lw,lh);\n"
        "  ctx.globalAlpha=1;return{top:y,lw,lh};\n"
        "}\n"
    )
    with open(js_path, 'w', encoding='utf-8') as f:
        f.write(js)
    print(f'Wrote {js_path}')


if __name__ == '__main__':
    main()
