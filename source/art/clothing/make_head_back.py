"""Synthesize hand-painted back-view headgear sprites from the front-view cutouts.

Generates:
  - upg_head_1_back: Canvas Cap (back view with semicircular cutout, strap & brass buckle, no front brim)
  - upg_head_2_back: Miner's Hardhat (back view with continuous yellow ribbed dome & black elastic strap, no headlamp)
  - upg_head_3_back: Scrap Riot Helmet (back view with solid dark gunmetal shell & riveted rear band, no front visor)
  - upg_head_4_back: Insulated Hood (back view with closed slate-blue padded hood, vertical seams & continuous gold-trimmed capelet)
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd


def _add_ink_outline(im, thickness=3, col=(14, 12, 10)):
    """Add a crisp dark painterly ink outline around an RGBA image's silhouette."""
    arr = np.array(im)
    alpha = arr[..., 3] > 60
    dil = nd.binary_dilation(alpha, iterations=thickness)
    ring = dil & (~alpha)
    out = arr.copy()
    out[ring, 0] = col[0]
    out[ring, 1] = col[1]
    out[ring, 2] = col[2]
    out[ring, 3] = 255
    # Soft outer 1px anti-alias
    dil2 = nd.binary_dilation(dil, iterations=1) & (~dil)
    out[dil2, 0] = col[0]
    out[dil2, 1] = col[1]
    out[dil2, 2] = col[2]
    out[dil2, 3] = 110
    return Image.fromarray(out)


def _painterly_grain(h, w, seed=1, amp=4.0, sigma=2.8):
    rng = np.random.default_rng(seed)
    n = rng.normal(0.0, 1.0, (h, w)).astype(np.float32)
    n = nd.gaussian_filter(n, sigma=sigma)
    n = n / (np.std(n) + 1e-6) * amp
    return n[..., None]


def make_cap_back(front_im):
    """Canvas Cap back view: keep upper stitched crown, remove front brim, add rear cutout + strap + brass buckle."""
    arr = np.array(front_im).copy()
    H, W = arr.shape[:2]
    cx = W * 0.5
    yy, xx = np.mgrid[0:H, 0:W]

    # Cut off the curved front brim cleanly just below the lower crown band (~y=124)
    # Slightly arched bottom edge matching the back of a baseball cap
    bot_y = 114.0 + 10.0 * ((xx - cx) / (W * 0.48)) ** 2
    # Semicircular back cutout arch in the center
    cut_cx, cut_cy = cx, 118.0
    cut_rx, cut_ry = W * 0.19, 24.0
    in_cut = ((xx - cut_cx) / cut_rx) ** 2 + ((yy - cut_cy) / cut_ry) ** 2 < 1.0

    # Erase everything below bottom rim or inside the semicircular cutout
    erase = (yy > bot_y) | (in_cut & (yy > 92))
    arr[erase, 3] = 0

    # Darken slightly along the newly formed bottom rim and cutout edge for ink border
    im = Image.fromarray(arr)
    d = ImageDraw.Draw(im)

    # Outline the bottom hem of the cap (left and right of cutout)
    rim_pts_l = [(x, 114.0 + 10.0 * ((x - cx) / (W * 0.48)) ** 2) for x in range(8, int(cx - cut_rx) + 2)]
    rim_pts_r = [(x, 114.0 + 10.0 * ((x - cx) / (W * 0.48)) ** 2) for x in range(int(cx + cut_rx) - 2, W - 8)]
    if len(rim_pts_l) > 1:
        d.line(rim_pts_l, fill=(16, 14, 11, 255), width=4)
    if len(rim_pts_r) > 1:
        d.line(rim_pts_r, fill=(16, 14, 11, 255), width=4)

    # Semicircular cutout ink outline
    bbox_cut = [cut_cx - cut_rx, cut_cy - cut_ry, cut_cx + cut_rx, cut_cy + cut_ry]
    d.arc(bbox_cut, start=180, end=360, fill=(16, 14, 11, 255), width=4)

    # Adjustable fabric strap spanning across the cutout (y ~ 106..120)
    sy0, sy1 = 107, 119
    sx0, sx1 = int(cx - cut_rx - 4), int(cx + cut_rx + 4)
    d.rounded_rectangle([sx0, sy0, sx1, sy1], radius=3, fill=(116, 105, 76, 255), outline=(18, 15, 11, 255), width=3)
    # Subtle highlight & shadow on strap
    d.line([(sx0 + 4, sy0 + 3), (sx1 - 4, sy0 + 3)], fill=(148, 136, 102, 220), width=2)
    d.line([(sx0 + 4, sy1 - 3), (sx1 - 4, sy1 - 3)], fill=(76, 68, 48, 220), width=2)

    # Small brass/metal adjustment buckle on the strap
    bx0, bx1 = int(cx - 12), int(cx + 12)
    d.rounded_rectangle([bx0, sy0 - 2, bx1, sy1 + 2], radius=3, fill=(154, 134, 86, 255), outline=(18, 15, 11, 255), width=3)
    d.rectangle([bx0 + 5, sy0 + 2, bx1 - 5, sy1 - 2], fill=(86, 75, 50, 255), outline=(22, 18, 12, 255), width=2)
    d.line([(int(cx), sy0 + 1), (int(cx), sy1 - 1)], fill=(182, 162, 112, 255), width=2)

    # Tight crop vertically so it frames nicely on the back of the head
    a2 = np.array(im)
    ys, xs = np.nonzero(a2[..., 3] > 24)
    return Image.fromarray(a2[max(0, ys.min() - 2):min(H, ys.max() + 3), max(0, xs.min() - 2):min(W, xs.max() + 3)])


def make_hardhat_back(front_im):
    """Miner's Hardhat back view: continuous yellow ribbed dome, continuous black elastic strap + rear clip, no headlamp or front chinstrap."""
    arr = np.array(front_im).copy()
    H, W = arr.shape[:2]
    cx = W * 0.5
    yy, xx = np.mgrid[0:H, 0:W]

    # 1) Remove the lower front chinstrap (below y ~ 156)
    arr[yy > 156, 3] = 0
    # Clean bottom rim edge around y=148..156
    rim_cut = yy > (150.0 + 4.0 * np.cos((xx - cx) / (W * 0.5) * np.pi))
    arr[rim_cut, 3] = 0

    # 2) Paint over the central headlamp region (x in [cx-58..cx+58], y in [48..138])
    #    with the continuous yellow ribbed dome sampled smoothly from above/sides!
    hl_mask = (((xx - cx) / 56.0) ** 2 + ((yy - 92.0) / 48.0) ** 2) <= 1.0
    # Compute smooth dome shading in the hardhat's exact yellow palette
    nx = (xx - cx) / (W * 0.46)
    ny = (yy - 72.0) / 78.0
    # Center ridge + two side ribs matching the top of upg_head_2
    rib_center = np.exp(-((xx - cx) / 14.0) ** 2) * 0.22
    rib_side = (np.exp(-((xx - (cx - 32)) / 7.0) ** 2) + np.exp(-((xx - (cx + 32)) / 7.0) ** 2)) * 0.14
    # Groove shadows beside center ridge
    groove = (np.exp(-((xx - (cx - 19)) / 4.5) ** 2) + np.exp(-((xx - (cx + 19)) / 4.5) ** 2)) * (-0.28)
    light = np.clip(0.76 - 0.34 * (nx ** 2) - 0.18 * np.maximum(0, ny) + rib_center + rib_side + groove, 0.25, 1.08)

    # Exact hardhat golden-yellow palette from upg_head_2.png
    base_dark = np.array([118.0, 88.0, 26.0])
    base_mid = np.array([196.0, 158.0, 56.0])
    base_hi = np.array([242.0, 218.0, 128.0])
    t1 = np.clip((light - 0.30) / 0.45, 0.0, 1.0)[..., None]
    t2 = np.clip((light - 0.72) / 0.34, 0.0, 1.0)[..., None]
    col = base_dark * (1 - t1) + base_mid * t1
    col = col * (1 - t2) + base_hi * t2
    col = np.clip(col + _painterly_grain(H, W, seed=2, amp=3.5, sigma=2.6), 0, 255)

    # Soft blend into the headlamp area
    blend = nd.gaussian_filter(hl_mask.astype(np.float32), sigma=2.2)
    blend = np.clip(blend * 1.25, 0.0, 1.0)
    valid = (arr[..., 3] > 20) & (blend > 0.01)
    for c in range(3):
        arr[..., c] = np.where(valid, (arr[..., c] * (1 - blend) + col[..., c] * blend).astype(np.uint8), arr[..., c])

    im = Image.fromarray(arr)
    d = ImageDraw.Draw(im)

    # 3) Continue the subtle vertical ridge outline lines down through the center
    for side in (-1, 1):
        d.line([(cx + side * 20, 52), (cx + side * 24, 128)], fill=(96, 72, 24, 175), width=2)

    # 4) Paint the continuous black elastic headlamp strap wrapping around the back!
    # Matches the exact side strap y-band on upg_head_2 (y ~ 86..110)
    strap_pts_top = []
    strap_pts_bot = []
    for x in range(14, W - 14):
        curve = 4.0 * np.cos((x - cx) / (W * 0.45) * (np.pi * 0.5))
        strap_pts_top.append((x, 86 + curve))
        strap_pts_bot.append((x, 108 + curve))
    poly = strap_pts_top + strap_pts_bot[::-1]
    d.polygon(poly, fill=(44, 46, 48, 255), outline=(14, 14, 14, 255))
    # Top highlight & center weave line on elastic strap
    d.line([(x, y + 4) for x, y in strap_pts_top[6:-6]], fill=(78, 82, 86, 200), width=3)
    d.line([(x, y - 4) for x, y in strap_pts_bot[6:-6]], fill=(24, 25, 26, 220), width=3)
    d.line(strap_pts_top, fill=(14, 14, 14, 255), width=3)
    d.line(strap_pts_bot, fill=(14, 14, 14, 255), width=3)

    # Small rear plastic strap adjuster clip at center back
    d.rounded_rectangle([cx - 14, 86, cx + 14, 114], radius=3, fill=(32, 34, 36, 255), outline=(12, 12, 12, 255), width=3)
    d.rectangle([cx - 7, 91, cx + 7, 109], fill=(54, 58, 62, 255), outline=(16, 16, 16, 255), width=2)

    # Crisp bottom rim outline
    rim_pts = [(x, 149.0 + 4.0 * np.cos((x - cx) / (W * 0.5) * np.pi)) for x in range(6, W - 6)]
    d.line(rim_pts, fill=(16, 14, 10, 255), width=4)

    # Clip to original silhouette so nothing bleeds outside the helmet edges
    orig_a = np.array(front_im)[..., 3]
    out = np.array(im)
    out[..., 3] = np.minimum(out[..., 3], orig_a)
    ys, xs = np.nonzero(out[..., 3] > 24)
    return Image.fromarray(out[max(0, ys.min() - 2):min(H, ys.max() + 3), max(0, xs.min() - 2):min(W, xs.max() + 3)])


def make_riot_back(front_im):
    """Scrap Riot Helmet back view: solid dark gunmetal helmet shell covering back of head & nape + riveted horizontal band, no visor."""
    arr = np.array(front_im).copy()
    H, W = arr.shape[:2]
    cx = W * 0.5
    yy, xx = np.mgrid[0:H, 0:W]

    # Build a clean rounded tactical riot helmet back silhouette:
    ny_dome = (yy - 98.0) / 92.0
    nx_dome = (xx - cx) / 92.0
    in_dome = (nx_dome ** 2 + ny_dome ** 2) <= 1.0

    # Lower back shell down to nape (y = 96..202), curving smoothly inward like a real PASGT/riot shell
    t_low = np.clip((yy - 96.0) / 106.0, 0.0, 1.0)
    half_w = 92.0 - 24.0 * (t_low ** 1.8)
    bot_curve = 200.0 - 18.0 * ((xx - cx) / 84.0) ** 2
    in_lower = (yy >= 90) & (yy <= bot_curve) & (np.abs(xx - cx) <= half_w)

    shell_mask = in_dome | in_lower

    # Paint solid scratched dark charcoal/gunmetal shell with smooth painterly sheen matching upg_head_3
    nx = (xx - cx) / 94.0
    ny = (yy - 96.0) / 108.0
    nz = np.sqrt(np.clip(1.0 - 0.68 * nx * nx - 0.52 * ny * ny, 0.06, 1.0))
    lx, ly, lz = -0.32, -0.52, 0.79
    diff = np.clip(nx * lx + ny * ly + nz * lz, 0.0, 1.0)
    spec = np.clip(diff ** 8, 0.0, 1.0) * 0.42
    rim = np.clip((1.0 - nz) ** 2.4, 0.0, 1.0) * 0.16
    lum = np.clip(0.18 + 0.58 * diff + spec + rim, 0.12, 1.0)

    c_dark = np.array([26.0, 30.0, 34.0])
    c_mid = np.array([68.0, 76.0, 84.0])
    c_hi = np.array([152.0, 160.0, 168.0])
    t1 = np.clip((lum - 0.15) / 0.48, 0.0, 1.0)[..., None]
    t2 = np.clip((lum - 0.62) / 0.36, 0.0, 1.0)[..., None]
    col = c_dark * (1 - t1) + c_mid * t1
    col = col * (1 - t2) + c_hi * t2
    col = np.clip(col + _painterly_grain(H, W, seed=3, amp=2.8, sigma=3.8), 0, 255)

    out = np.zeros((H, W, 4), dtype=np.uint8)
    out[shell_mask, :3] = col[shell_mask].astype(np.uint8)
    out[shell_mask, 3] = 255

    # Keep the authentic painted top dome from front_im (y < 76) blended seamlessly!
    top_keep = (yy < 76) & (arr[..., 3] > 100) & shell_mask
    blend_top = np.clip((76.0 - yy) / 14.0, 0.0, 1.0) * top_keep.astype(np.float32)
    for c in range(3):
        out[..., c] = np.where(top_keep, (out[..., c] * (1 - blend_top) + arr[..., c] * blend_top).astype(np.uint8), out[..., c])

    im = Image.fromarray(out)
    d = ImageDraw.Draw(im)

    # Gently curved riveted horizontal rear band wrapping around the helmet (y ~ 74..92)
    band_top = [(x, 76.0 - 5.0 * np.cos((x - cx) / 92.0 * np.pi * 0.5)) for x in range(14, W - 14)]
    band_bot = [(x, 93.0 - 5.0 * np.cos((x - cx) / 92.0 * np.pi * 0.5)) for x in range(14, W - 14)]
    d.polygon(band_top + band_bot[::-1], fill=(54, 60, 68, 255), outline=(14, 15, 18, 255))
    d.line([(x, y + 3) for x, y in band_top[4:-4]], fill=(116, 124, 134, 185), width=2)
    d.line(band_top, fill=(14, 15, 18, 255), width=3)
    d.line(band_bot, fill=(14, 15, 18, 255), width=3)
    for rx in [34, 68, 107, 146, 180]:
        ry = 84.5 - 5.0 * np.cos((rx - cx) / 92.0 * np.pi * 0.5)
        d.ellipse([rx - 4, ry - 4, rx + 4, ry + 4], fill=(108, 114, 122, 255), outline=(16, 18, 22, 255), width=2)

    # Lower protective rubber nape trim along bottom edge
    nape_top = [(x, 182.0 - 16.0 * ((x - cx) / 84.0) ** 2) for x in range(28, W - 28)]
    d.line(nape_top, fill=(20, 22, 26, 230), width=4)
    d.line([(x, y + 3) for x, y in nape_top], fill=(86, 92, 102, 145), width=2)

    # Subtle weathered metallic scratches on the back shell
    d.line([(62, 118), (94, 142)], fill=(124, 132, 140, 115), width=2)
    d.line([(138, 124), (160, 108)], fill=(112, 120, 128, 105), width=2)
    d.line([(84, 154), (118, 162)], fill=(28, 32, 38, 140), width=2)

    # Re-mask to clean shell silhouette and add crisp dark ink outline
    a2 = np.array(im)
    a2[~shell_mask, 3] = 0
    im = _add_ink_outline(Image.fromarray(a2), thickness=4, col=(14, 15, 18))

    a3 = np.array(im)
    ys, xs = np.nonzero(a3[..., 3] > 24)
    return Image.fromarray(a3[max(0, ys.min() - 2):min(H, ys.max() + 3), max(0, xs.min() - 2):min(W, xs.max() + 3)])


def make_hood_back(front_im):
    """Insulated Hood back view: solid closed slate-blue padded hood with stitched center seams & continuous gold-trimmed capelet."""
    arr = np.array(front_im).copy()
    H, W = arr.shape[:2]
    cx = W * 0.5
    yy, xx = np.mgrid[0:H, 0:W]

    # Use the exact outer silhouette of upg_head_4!
    orig_mask = arr[..., 3] > 40
    # Fill any internal holes
    orig_mask = nd.binary_fill_holes(orig_mask)

    # Compute smooth slate-blue padded fabric shading across the entire closed hood back
    nx = (xx - cx) / (W * 0.44)
    ny = (yy - 95.0) / 115.0
    # Rounded hood crown + slight pinch at neck (y ~ 182) + flaring shoulder capelet (y > 186)
    nz = np.sqrt(np.clip(1.0 - 0.58 * nx * nx - 0.35 * ny * ny, 0.12, 1.0))
    # Subtle soft vertical drapery folds in the padded fabric
    fold = (
        0.09 * np.sin((xx - cx) * 0.085) * np.exp(-((yy - 135.0) / 70.0) ** 2)
        + 0.07 * np.cos((xx - cx) * 0.13) * np.clip((yy - 165.0) / 60.0, 0.0, 1.0)
    )
    # Soft crease shadow at the nape where the hood meets the shoulder capelet
    nape_crease = -0.22 * np.exp(-((yy - 184.0) / 11.0) ** 2) * np.exp(-((xx - cx) / 75.0) ** 2)

    lx, ly, lz = -0.22, -0.45, 0.86
    diff = np.clip(nx * lx + ny * ly + nz * lz, 0.0, 1.0)
    lum = np.clip(0.24 + 0.62 * diff + fold + nape_crease, 0.14, 1.0)

    # Exact slate-blue / steel-grey palette from upg_head_4.png
    c_dark = np.array([40.0, 54.0, 70.0])
    c_mid = np.array([82.0, 102.0, 124.0])
    c_hi = np.array([138.0, 158.0, 178.0])
    t1 = np.clip((lum - 0.16) / 0.46, 0.0, 1.0)[..., None]
    t2 = np.clip((lum - 0.60) / 0.38, 0.0, 1.0)[..., None]
    col = c_dark * (1 - t1) + c_mid * t1
    col = col * (1 - t2) + c_hi * t2
    col = np.clip(col + _painterly_grain(H, W, seed=4, amp=2.6, sigma=4.0), 0, 255)

    out = np.zeros((H, W, 4), dtype=np.uint8)
    out[orig_mask, :3] = col[orig_mask].astype(np.uint8)
    out[orig_mask, 3] = 255

    # Keep the authentic painted very top crown of upg_head_4 (y < 38) blended smoothly
    top_keep = (yy < 36) & orig_mask
    bt = np.clip((36.0 - yy) / 14.0, 0.0, 1.0) * top_keep.astype(np.float32)
    for c in range(3):
        out[..., c] = np.where(top_keep, (out[..., c] * (1 - bt) + arr[..., c] * bt).astype(np.uint8), out[..., c])

    im = Image.fromarray(out)
    d = ImageDraw.Draw(im)

    # Vertical stitched center-panel seams running from crown down the back of the hood to the nape
    for side in (-1, 1):
        pts = []
        for y in range(12, 188, 6):
            # Panel tapers slightly toward the nape
            w_pan = 42.0 - 10.0 * ((y - 12.0) / 176.0) ** 1.2
            pts.append((cx + side * w_pan, y))
        d.line(pts, fill=(24, 32, 42, 220), width=3)
        # Parallel stitch highlight
        d.line([(x - side * 3, y) for x, y in pts], fill=(142, 162, 182, 140), width=2)

    # Subtle fabric gather creases at the nape
    d.arc([cx - 56, 166, cx + 56, 200], start=15, end=165, fill=(28, 38, 50, 180), width=3)
    d.arc([cx - 44, 174, cx + 44, 206], start=20, end=160, fill=(24, 34, 46, 150), width=2)

    # Muted gold trim along the lower hem of the capelet (matching the front gold trim!)
    # Find bottom-most mask pixel per column to follow the exact capelet hem contour
    hem_pts = []
    for x in range(8, W - 8):
        ys_col = np.nonzero(orig_mask[:, x])[0]
        if len(ys_col) and ys_col[-1] > 180:
            hem_pts.append((x, int(ys_col[-1]) - 6))
    if len(hem_pts) > 4:
        # Dark seam above gold trim
        d.line([(x, y - 5) for x, y in hem_pts], fill=(22, 26, 30, 230), width=3)
        # Muted gold trim band
        d.line(hem_pts, fill=(176, 152, 84, 255), width=9)
        d.line([(x, y - 2) for x, y in hem_pts], fill=(214, 192, 118, 220), width=3)
        d.line([(x, y + 3) for x, y in hem_pts], fill=(116, 98, 48, 220), width=3)

    # Small gold shoulder accent tabs matching front_im
    for side in (-1, 1):
        sx = cx + side * 62
        d.polygon([(sx - side * 12, 176), (sx + side * 10, 184), (sx + side * 6, 194), (sx - side * 14, 186)],
                  fill=(164, 142, 78, 255), outline=(22, 24, 26, 255))

    # Re-mask to exact silhouette and add crisp dark ink outline
    a2 = np.array(im)
    a2[~orig_mask, 3] = 0
    im = _add_ink_outline(Image.fromarray(a2), thickness=4, col=(14, 15, 18))

    a3 = np.array(im)
    ys, xs = np.nonzero(a3[..., 3] > 24)
    return Image.fromarray(a3[max(0, ys.min() - 2):min(H, ys.max() + 3), max(0, xs.min() - 2):min(W, xs.max() + 3)])


def build_all_head_backs(sprites):
    return {
        'upg_head_1_back': make_cap_back(sprites['upg_head_1']),
        'upg_head_2_back': make_hardhat_back(sprites['upg_head_2']),
        'upg_head_3_back': make_riot_back(sprites['upg_head_3']),
        'upg_head_4_back': make_hood_back(sprites['upg_head_4']),
    }


if __name__ == '__main__':
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    cut = os.path.join(here, 'cut')
    spr = {f'upg_head_{i}': Image.open(os.path.join(cut, f'upg_head_{i}.png')).convert('RGBA') for i in range(1, 5)}
    backs = build_all_head_backs(spr)
    sheet = Image.new('RGBA', (4 * 240, 260), (24, 22, 20, 255))
    for i, (k, im) in enumerate(backs.items()):
        im.save(os.path.join(cut, f'{k}.png'))
        sheet.alpha_composite(im, (i * 240 + (240 - im.width) // 2, (260 - im.height) // 2))
    sheet.save(os.path.join(here, 'qa_head_backs.png'))
    print('Saved qa_head_backs.png')
