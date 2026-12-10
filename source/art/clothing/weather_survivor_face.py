"""Re-image the Clothing Paper-Doll survivor's face & hair (`doll_front`) from a clean
studio-modelled look into a gritty, scarred, sun-baked, dust-caked wasteland survivor,
while preserving exact 320x580 pixel alignment for all headgear, masks, and collars.
"""
import math
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd


def _soft_blob(arr, cx, cy, rx, ry, col_rgb, strength, angle=0.0):
    """Blend a soft elliptical painterly shading/grime/blush stroke into an RGBA float array."""
    H, W = arr.shape[:2]
    x0 = max(0, int(cx - max(rx, ry) * 2.2))
    x1 = min(W, int(cx + max(rx, ry) * 2.2) + 1)
    y0 = max(0, int(cy - max(rx, ry) * 2.2))
    y1 = min(H, int(cy + max(rx, ry) * 2.2) + 1)
    if x1 <= x0 or y1 <= y0:
        return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    dx = xx - cx
    dy = yy - cy
    if angle != 0.0:
        ca, sa = math.cos(angle), math.sin(angle)
        dx, dy = dx * ca + dy * sa, -dx * sa + dy * ca
    r2 = (dx / max(0.5, rx)) ** 2 + (dy / max(0.5, ry)) ** 2
    w = np.exp(-r2 * 1.45) * strength
    alpha_mask = (arr[y0:y1, x0:x1, 3] > 60).astype(np.float32)
    w = np.clip(w * alpha_mask, 0.0, 0.92)[..., None]
    c = np.array(col_rgb, dtype=np.float32)
    arr[y0:y1, x0:x1, :3] = arr[y0:y1, x0:x1, :3] * (1.0 - w) + c * w


def _paint_line_stroke(arr, pts, width, col_rgb, strength):
    """Paint a soft anti-aliased crease, scar, or grime streak onto an RGBA float array."""
    H, W = arr.shape[:2]
    ov = Image.new('L', (W, H), 0)
    od = ImageDraw.Draw(ov)
    od.line(pts, fill=255, width=max(1, int(round(width))))
    if width >= 1.5:
        ov = ov.filter(ImageFilter.GaussianBlur(radius=0.65))
    m = (np.array(ov, dtype=np.float32) / 255.0) * strength
    alpha_mask = (arr[..., 3] > 80).astype(np.float32)
    w = np.clip(m * alpha_mask, 0.0, 0.92)[..., None]
    c = np.array(col_rgb, dtype=np.float32)
    arr[..., :3] = arr[..., :3] * (1.0 - w) + c * w


def defringe_hair_halo(im):
    """Eliminate pale grey/white cutout fringe around dark hair tips on both front & back dolls."""
    a = np.array(im.convert('RGBA'), dtype=np.float32)
    H, W = a.shape[:2]
    # Focus on head/hair band (y = 14..122, x = 110..210)
    sub = a[14:122, 110:210]
    alpha = sub[..., 3]
    lum = sub[..., :3].mean(axis=2)
    sat = sub[..., :3].max(axis=2) - sub[..., :3].min(axis=2)

    # Any semi-transparent or edge pixel around the hair that is pale/low-saturation is white-bg fringe
    fg = alpha > 8
    edge = fg & nd.binary_dilation(~fg, iterations=3)
    fringe = edge & (lum > 64) & (sat < 48)
    # Darken fringe RGB to dark dusty brown-charcoal and tighten weak outer alpha
    dark_hair = np.array([30, 23, 18], dtype=np.float32)
    sub[..., :3] = np.where(fringe[..., None], sub[..., :3] * 0.18 + dark_hair * 0.82, sub[..., :3])
    sub[..., 3] = np.where(fringe & (alpha < 185), alpha * 0.55, alpha)
    a[14:122, 110:210] = sub
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def weather_survivor_face(doll_front):
    """Transform the front survivor head (y=18..130, x=112..208 in 320x580 space) into a
    hardened, scarred, gaunt, dust-grimed wasteland survivor.
    """
    im = defringe_hair_halo(doll_front)
    # Work at 2x supersampling on the head/neck region for crisp scars, creases & beard texture
    X0, Y0, X1, Y1 = 112, 18, 208, 130
    SS = 2
    crop = im.crop((X0, Y0, X1, Y1))
    cw, ch = crop.size
    hi = crop.resize((cw * SS, ch * SS), Image.LANCZOS)
    arr = np.array(hi, dtype=np.float32)
    H, W = arr.shape[:2]

    def pt(x, y):
        return ((x - X0) * SS, (y - Y0) * SS)

    # Identify skin pixels vs hair pixels in head region
    r, g, b, al = arr[..., 0], arr[..., 1], arr[..., 2], arr[..., 3]
    lum = (r + g + b) / 3.0
    is_opaque = al > 120
    # Skin heuristic: warm reddish-tan, above hair darkness
    is_skin = is_opaque & (r > g + 6) & (g > b + 4) & (lum > 72)
    is_hair = is_opaque & (~is_skin) & (lum < 105)

    # 1. Sun-baked, weathered, leathery skin tone + micro-roughness (remove porcelain studio glow)
    rng = np.random.default_rng(10117)
    # Desaturate rosy studio warmth slightly & darken highlights into sun-tanned wasteland leather
    skin_rgb = arr[..., :3].copy()
    skin_lum = skin_rgb.mean(axis=2, keepdims=True)
    skin_rgb = skin_lum + (skin_rgb - skin_lum) * 0.80
    # Earthy sun-baked tint + pull down glossy forehead/cheek highlights
    hi_mask = np.clip((skin_lum - 148.0) / 70.0, 0.0, 1.0)
    skin_rgb = skin_rgb * np.array([0.94, 0.90, 0.85], dtype=np.float32) - hi_mask * 18.0
    # Organic weathered skin grain + subtle blotchy sun-damage texture
    n_fine = rng.normal(0.0, 5.2, (H, W)).astype(np.float32)
    n_med = np.array(
        Image.fromarray(np.clip(rng.normal(128, 36, (H // 6, W // 6)), 0, 255).astype(np.uint8))
        .resize((W, H), Image.BILINEAR),
        dtype=np.float32,
    ) - 128.0
    skin_rgb = np.clip(skin_rgb + (n_fine + n_med * 0.16)[..., None], 0, 255)
    arr[..., :3] = np.where(is_skin[..., None], skin_rgb, arr[..., :3])

    # 2. Matte & dust the hair (knock down blow-dried studio sheen into gritty wasteland hair)
    hair_rgb = arr[..., :3].copy()
    # Pull down bright glossy hair highlights and add dusty ash-brown grit
    h_hi = np.clip((lum - 68.0) / 55.0, 0.0, 1.0)[..., None]
    hair_rgb = hair_rgb * (1.0 - h_hi * 0.32) + np.array([58, 50, 42], dtype=np.float32) * (h_hi * 0.24)
    h_grain = rng.normal(0.0, 4.5, (H, W)).astype(np.float32)[..., None]
    hair_rgb = np.clip(hair_rgb + h_grain, 0, 255)
    arr[..., :3] = np.where(is_hair[..., None], hair_rgb, arr[..., :3])

    # 3. Exhausted, hardened eyes: deeper sunken under-eye hollows, bruised shadows & gaunt cheekbones
    # Left & right deep eye-socket shadows / dark under-eye bags
    _soft_blob(arr, *pt(149, 75.5), 5.0 * SS, 2.6 * SS, (52, 34, 28), 0.56)
    _soft_blob(arr, *pt(167, 75.5), 5.0 * SS, 2.6 * SS, (52, 34, 28), 0.56)
    # Deeper upper brow shadow for guarded, hardened squint
    _soft_blob(arr, *pt(149, 69.0), 6.0 * SS, 2.2 * SS, (44, 30, 22), 0.48)
    _soft_blob(arr, *pt(167, 69.0), 6.0 * SS, 2.2 * SS, (44, 30, 22), 0.48)
    # Gaunt, lean hollowed cheeks (removes plump male-model cheekbones)
    _soft_blob(arr, *pt(144.5, 83.5), 4.6 * SS, 6.2 * SS, (68, 48, 36), 0.46, angle=0.25)
    _soft_blob(arr, *pt(171.5, 83.5), 4.6 * SS, 6.2 * SS, (68, 48, 36), 0.46, angle=-0.25)
    # Subtle windburn redness across nose bridge & upper cheekbones
    _soft_blob(arr, *pt(158, 79.0), 6.5 * SS, 3.2 * SS, (148, 86, 68), 0.20)
    # Deeper nasolabial folds (harder, older, weathered lines)
    _paint_line_stroke(arr, [pt(153, 83), pt(149.5, 89), pt(148.5, 93)], 1.6 * SS, (58, 38, 28), 0.48)
    _paint_line_stroke(arr, [pt(163, 83), pt(166.5, 89), pt(167.5, 93)], 1.6 * SS, (58, 38, 28), 0.48)

    # 4. Deep forehead worry creases, glabella brow furrow & crow's-feet
    _paint_line_stroke(arr, [pt(146, 55.5), pt(154, 56.2), pt(163, 56.0), pt(170, 55.2)], 1.1 * SS, (68, 46, 34), 0.45)
    _paint_line_stroke(arr, [pt(148, 59.5), pt(157, 60.2), pt(168, 59.6)], 1.1 * SS, (64, 43, 31), 0.46)
    # Glabella vertical frown creases between brows
    _paint_line_stroke(arr, [pt(156.5, 65.5), pt(156.8, 70.5)], 1.1 * SS, (48, 30, 22), 0.62)
    _paint_line_stroke(arr, [pt(159.5, 65.5), pt(159.2, 70.5)], 1.0 * SS, (48, 30, 22), 0.52)
    # Crow's feet at outer eye corners
    _paint_line_stroke(arr, [pt(142.5, 72.5), pt(140.0, 71.2)], 0.9 * SS, (62, 42, 30), 0.48)
    _paint_line_stroke(arr, [pt(142.5, 73.8), pt(140.2, 74.8)], 0.9 * SS, (62, 42, 30), 0.45)
    _paint_line_stroke(arr, [pt(173.5, 72.5), pt(176.0, 71.2)], 0.9 * SS, (62, 42, 30), 0.48)
    _paint_line_stroke(arr, [pt(173.5, 73.8), pt(175.8, 74.8)], 0.9 * SS, (62, 42, 30), 0.45)

    # 5. Wasteland Scars!
    # Primary healed diagonal scar across right brow (viewer's right, x=165..174) down onto cheekbone
    scar_outer = [pt(166.5, 63.5), pt(169.5, 69.5), pt(172.0, 76.5), pt(174.0, 82.0)]
    _paint_line_stroke(arr, scar_outer, 2.2 * SS, (92, 54, 44), 0.52)   # healed reddish-brown scar margin
    _paint_line_stroke(arr, scar_outer, 1.0 * SS, (186, 158, 138), 0.68)  # pale raised scar tissue center
    # Subtle notch breaking the eyebrow line where the scar crosses
    _paint_line_stroke(arr, [pt(168.0, 67.0), pt(169.8, 70.2)], 1.2 * SS, (168, 138, 118), 0.72)

    # Secondary smaller healed nick across bridge of nose
    nose_scar = [pt(155.5, 76.0), pt(160.2, 77.8)]
    _paint_line_stroke(arr, nose_scar, 1.4 * SS, (96, 58, 46), 0.44)
    _paint_line_stroke(arr, nose_scar, 0.7 * SS, (182, 152, 132), 0.56)

    # Chapped, weathered lower lip crease
    _paint_line_stroke(arr, [pt(156.5, 92.5), pt(157.0, 94.6)], 0.8 * SS, (72, 36, 30), 0.60)

    # 6. Asymmetric Dust, Ash & Soot Smudges across face & neck (looks like he's been scavenging!)
    _soft_blob(arr, *pt(146, 53), 7.5 * SS, 4.0 * SS, (64, 54, 44), 0.34, angle=-0.3)   # left temple soot
    _soft_blob(arr, *pt(146, 80), 6.0 * SS, 3.8 * SS, (74, 62, 48), 0.38, angle=0.35)   # left cheek grime
    _soft_blob(arr, *pt(166, 82), 5.5 * SS, 3.2 * SS, (68, 56, 44), 0.28, angle=-0.2)   # right cheek dust
    _soft_blob(arr, *pt(159, 82), 3.2 * SS, 2.4 * SS, (62, 50, 38), 0.26)               # nose tip smudge
    _soft_blob(arr, *pt(151, 114), 7.5 * SS, 5.5 * SS, (66, 54, 42), 0.36, angle=0.2)   # neck grime
    _soft_blob(arr, *pt(166, 116), 6.5 * SS, 4.5 * SS, (62, 50, 38), 0.30, angle=-0.2)

    # 7. Roughen & thicken the manicured stubble into an unkempt, scraggly wasteland beard
    ov_b = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(ov_b)
    rr = random.Random(42117)
    # Darken & coarsen jaw/chin beard zone with hundreds of tiny coarse bristle strokes + stray grey/dust hairs
    for _ in range(340):
        # Distribute across jaw, cheeks, chin, upper lip
        bx = rr.gauss(158.0, 9.8)
        by = rr.uniform(86.0, 106.5)
        # Keep inside jaw oval
        dx = (bx - 158.0) / 16.5
        dy = (by - 95.5) / 12.0
        if dx * dx + dy * dy > 1.05:
            continue
        # Don't paint over mouth center
        if abs(bx - 158.0) < 6.5 and 91.5 < by < 95.0:
            continue
        p0 = pt(bx, by)
        ang = math.pi * 0.5 + (bx - 158.0) * 0.018 + rr.uniform(-0.35, 0.35)
        ln = rr.uniform(1.6, 3.8)
        p1 = (p0[0] + math.cos(ang) * ln, p0[1] + math.sin(ang) * ln)
        if rr.random() < 0.14:
            # Occasional dusty grey / weathered salt-and-pepper bristle
            col = (128, 118, 106, rr.randint(85, 135))
        else:
            col = (rr.randint(28, 52), rr.randint(21, 38), rr.randint(15, 28), rr.randint(110, 185))
        bd.line([p0, p1], fill=col, width=max(1, int(rr.uniform(1.0, 1.8))))

    # Composite beard bristles clipped strictly to opaque doll pixels
    ba = np.array(ov_b, dtype=np.float32)
    ba[..., 3] *= (arr[..., 3] > 100).astype(np.float32)
    a_b = (ba[..., 3:4] / 255.0)
    arr[..., :3] = arr[..., :3] * (1.0 - a_b) + ba[..., :3] * a_b

    # Subtle grime/shadow under jawline to ground the heavier beard
    _soft_blob(arr, *pt(158, 105.5), 11.5 * SS, 3.2 * SS, (32, 23, 17), 0.38)

    # Downsample 2x back to exact head region size and paste cleanly onto doll_front
    weathered = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).resize((cw, ch), Image.LANCZOS)
    out = im.copy()
    out.paste(weathered, (X0, Y0))
    return out


if __name__ == '__main__':
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    src = Image.open(os.path.join(here, 'cut', 'doll_front.png')).convert('RGBA')
    dst = weather_survivor_face(src)
    # Save side-by-side zoomed comparison on dark Clothing UI background (#120e0b)
    X0, Y0, X1, Y1 = 110, 15, 210, 130
    c1 = src.crop((X0, Y0, X1, Y1)).resize((300, 345), Image.NEAREST)
    c2 = dst.crop((X0, Y0, X1, Y1)).resize((300, 345), Image.NEAREST)
    comp = Image.new('RGBA', (620, 365), (18, 14, 11, 255))
    comp.alpha_composite(c1, (8, 10))
    comp.alpha_composite(c2, (312, 10))
    out_p = r'C:\Users\PC\.gemini\antigravity\brain\8c54c78d-c920-4600-a37c-a03f2bd3cd01\scratch\face_compare.png'
    comp.save(out_p)
    print('Saved comparison:', out_p)
