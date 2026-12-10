"""Synthesize hand-painted back-view layers for Torso (suits & cloaks), Hands (gloves),
Feet (boots), and full Front + Back + Icon sprites for the 5 Legs (Trousers) tiers.
"""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd


def _grain(h, w, seed=1, amp=3.0, sigma=3.2):
    rng = np.random.default_rng(seed)
    n = rng.normal(0.0, 1.0, (h, w)).astype(np.float32)
    n = nd.gaussian_filter(n, sigma=sigma)
    n = n / (np.std(n) + 1e-6) * amp
    return n[..., None]


def _sample_torso_palette(arr):
    """Sample representative [dark, mid, light] fabric RGB from the clean side-torso regions of a suit/cloak."""
    H, W = arr.shape[:2]
    # Avoid center placket (x=38..62%) and sleeves (x<22% or x>78%) and collar (y<22%)
    mask = (arr[..., 3] > 200)
    yy, xx = np.mgrid[0:H, 0:W]
    roi = mask & (yy > H * 0.24) & (yy < H * 0.72) & (
        ((xx > W * 0.24) & (xx < W * 0.37)) | ((xx > W * 0.63) & (xx < W * 0.76))
    )
    pts = arr[roi, :3].astype(np.float32)
    if len(pts) < 40:
        pts = arr[mask, :3].astype(np.float32)
    if len(pts) < 10:
        return np.array([50., 46., 42.]), np.array([92., 86., 78.]), np.array([138., 130., 120.])
    # Filter out very dark ink outlines & pure highlights
    lum = pts.mean(axis=1)
    keep = (lum > 28) & (lum < 235)
    if keep.sum() > 20:
        pts = pts[keep]
        lum = lum[keep]
    order = np.argsort(lum)
    n = len(order)
    c_dark = np.median(pts[order[int(n * 0.12):max(1, int(n * 0.30))]], axis=0)
    c_mid = np.median(pts[order[int(n * 0.40):max(2, int(n * 0.65))]], axis=0)
    c_hi = np.median(pts[order[int(n * 0.72):max(3, int(n * 0.92))]], axis=0)
    return c_dark, c_mid, c_hi


def _shade_panel(H, W, c_dark, c_mid, c_hi, seed=10, fold_amp=0.06):
    cx = W * 0.5
    yy, xx = np.mgrid[0:H, 0:W]
    nx = (xx - cx) / (W * 0.34)
    ny = (yy - H * 0.36) / (H * 0.55)
    # Soft convex back/shoulder-blade shading
    base = 0.68 - 0.26 * (nx ** 2) - 0.16 * np.clip(ny, -0.4, 1.0)
    # Subtle shoulder-blade highlights + gentle spine valley
    blades = 0.08 * (np.exp(-((xx - (cx - W * 0.10)) / (W * 0.09)) ** 2) +
                     np.exp(-((xx - (cx + W * 0.10)) / (W * 0.09)) ** 2)) * np.exp(-((yy - H * 0.28) / (H * 0.16)) ** 2)
    spine = -0.07 * np.exp(-((xx - cx) / (W * 0.035)) ** 2) * np.clip((yy - H * 0.15) / (H * 0.3), 0, 1)
    folds = fold_amp * np.sin((xx - cx) * 0.12) * np.exp(-((yy - H * 0.68) / (H * 0.25)) ** 2)
    lum = np.clip(base + blades + spine + folds, 0.05, 1.0)
    t1 = np.clip(lum / 0.55, 0.0, 1.0)[..., None]
    t2 = np.clip((lum - 0.55) / 0.45, 0.0, 1.0)[..., None]
    col = c_dark * (1 - t1) + c_mid * t1
    col = col * (1 - t2) + c_hi * t2
    return np.clip(col + _grain(H, W, seed=seed, amp=3.0, sigma=3.0), 0, 255)


def make_suit_back(sid, front_im):
    """Create back-view suit from fitted front-view suit:
    - Closes the open front V-neck/collar up to a clean high back nape collar.
    - Replaces front zippers, buttons, chest pockets, badges & open flaps with a continuous back panel.
    - Adds suit-specific rear details (reflective stripes, dorsal armor plates, crossed overall straps, yoke seams).
    """
    arr = np.array(front_im).copy()
    H, W = arr.shape[:2]
    cx = W * 0.5
    yy, xx = np.mgrid[0:H, 0:W]

    c_dark, c_mid, c_hi = _sample_torso_palette(arr)
    seed = sum(ord(ch) for ch in sid) % 997
    panel = _shade_panel(H, W, c_dark, c_mid, c_hi, seed=seed)

    # 1) Close the open front collar cavity so the back neckline sits high and clean at the nape!
    orig_alpha = arr[..., 3] > 30
    filled = nd.binary_fill_holes(orig_alpha)
    neck_top_y = H * (0.075 if sid != 'upg_armor_0' else 0.085)
    neck_curve = neck_top_y + 3.5 * np.cos((xx - cx) / (W * 0.16) * (np.pi * 0.5))
    neck_bridge = (np.abs(xx - cx) < W * 0.17) & (yy >= neck_curve) & (yy < H * 0.34)
    # Trim any front-collar lapel flaps sticking above the clean back nape curve
    front_collar_flap = (np.abs(xx - cx) < W * 0.16) & (yy < neck_curve)
    back_mask = (filled | neck_bridge) & (~front_collar_flap)

    # 2) Compute central back replacement mask (covers front zipper/buttons/pockets/lapels/V-neck)
    #    Width: ~x in [31%..69%] of garment width (leaves outer shoulders, sleeves, cuffs, side hems intact!)
    half_w = W * (0.22 if sid in ('riot_pads', 'carapace_rig', 'upg_armor_4', 'flak_vest') else 0.19)
    # Taper slightly at very bottom hem so we preserve the original bottom hem ink outline
    in_center = (np.abs(xx - cx) < half_w) & (yy >= neck_curve) & (yy < H * 0.92) & back_mask
    # Smoothly feather horizontally into the original left/right torso fabric
    dx_edge = np.clip((half_w - np.abs(xx - cx)) / (W * 0.045), 0.0, 1.0)
    dy_bot = np.clip((H * 0.92 - yy) / (H * 0.06), 0.0, 1.0)
    # Force 100% opaque replacement inside the collar hole / V-neck area
    was_hole = back_mask & (~orig_alpha)
    blend = np.where(was_hole, 1.0, dx_edge * dy_bot * in_center.astype(np.float32))
    # Also include collar/upper chest area (y < 32%, x in 32..68%) at full blend to remove lapels/collars
    upper_clean = (np.abs(xx - cx) < W * 0.18) & (yy >= neck_curve) & (yy < H * 0.32) & back_mask
    blend = np.maximum(blend, np.where(upper_clean, np.clip((W * 0.18 - np.abs(xx - cx)) / (W * 0.03), 0.0, 1.0), 0.0))

    out = arr.copy()
    for c in range(3):
        out[..., c] = np.where(back_mask, (out[..., c] * (1 - blend) + panel[..., c] * blend).astype(np.uint8), out[..., c])
    out[..., 3] = np.where(was_hole, 255, out[..., 3])

    im = Image.fromarray(out)
    d = ImageDraw.Draw(im)
    seam_dark = (int(c_dark[0] * 0.55), int(c_dark[1] * 0.55), int(c_dark[2] * 0.55), 210)
    seam_hi = (min(255, int(c_hi[0] * 1.06)), min(255, int(c_hi[1] * 1.06)), min(255, int(c_hi[2] * 1.06)), 135)

    # 3) Clean back collar hem along neck_curve
    nc_pts = [(x, neck_top_y + 4.5 * np.cos((x - cx) / (W * 0.16) * (np.pi * 0.5)))
              for x in range(int(cx - W * 0.16), int(cx + W * 0.16) + 1)]
    if len(nc_pts) > 2:
        d.line(nc_pts, fill=(18, 16, 14, 240), width=3)
        d.line([(x, y + 3) for x, y in nc_pts], fill=seam_hi, width=2)

    # 4) Suit-specific back details!
    if sid in ('firefighter_coat', 'lineman_suit'):
        # Continuous hi-vis reflective safety stripes wrapping straight across the back
        for sy_f in (0.48, 0.78):
            sy = int(H * sy_f)
            x0, x1 = int(cx - W * 0.23), int(cx + W * 0.23)
            d.rectangle([x0, sy - 6, x1, sy + 6], fill=(196, 208, 72, 255), outline=(36, 38, 22, 220), width=1)
            d.rectangle([x0, sy - 2, x1, sy + 2], fill=(228, 232, 218, 235))
    elif sid in ('upg_armor_3', 'upg_armor_4', 'carapace_rig', 'riot_pads', 'flak_vest'):
        # Dorsal back-armor plate & shoulder-blade yoke seams
        y0, y1 = int(H * 0.20), int(H * 0.68)
        x0, x1 = int(cx - W * 0.16), int(cx + W * 0.16)
        d.rounded_rectangle([x0, y0, x1, y1], radius=8, outline=seam_dark, width=2)
        d.line([(x0 + 4, int(H * 0.42)), (x1 - 4, int(H * 0.42))], fill=seam_dark, width=2)
        d.line([(x0 + 4, int(H * 0.42) + 2), (x1 - 4, int(H * 0.42) + 2)], fill=seam_hi, width=1)
        d.line([(int(cx), y0 + 2), (int(cx), y1 - 2)], fill=seam_dark, width=2)
    elif sid == 'scav_overalls':
        # Crossed heavy canvas suspender straps on the back
        d.line([(int(cx - W * 0.14), int(H * 0.14)), (int(cx + W * 0.14), int(H * 0.56))], fill=(112, 92, 64, 240), width=10)
        d.line([(int(cx + W * 0.14), int(H * 0.14)), (int(cx - W * 0.14), int(H * 0.56))], fill=(112, 92, 64, 240), width=10)
        d.line([(int(cx - W * 0.14), int(H * 0.14)), (int(cx + W * 0.14), int(H * 0.56))], fill=(38, 30, 20, 200), width=2)
        d.line([(int(cx + W * 0.14), int(H * 0.14)), (int(cx - W * 0.14), int(H * 0.56))], fill=(38, 30, 20, 200), width=2)
    else:
        # Clean shoulder-blade yoke seam + subtle vertical center-back seam
        yoke_y = int(H * 0.26)
        d.line([(int(cx - W * 0.19), yoke_y), (int(cx + W * 0.19), yoke_y)], fill=seam_dark, width=2)
        d.line([(int(cx - W * 0.19), yoke_y + 2), (int(cx + W * 0.19), yoke_y + 2)], fill=seam_hi, width=1)
        d.line([(int(cx), yoke_y), (int(cx), int(H * 0.88))], fill=seam_dark, width=2)
        d.line([(int(cx) + 2, yoke_y + 2), (int(cx) + 2, int(H * 0.88))], fill=seam_hi, width=1)

    res = np.array(im)
    res[~back_mask, 3] = 0
    return Image.fromarray(res)


def make_cloak_back(cid, front_im):
    """Create back-view outerwear/cloak: closes front collar/open coat split into a continuous back cape/duster."""
    arr = np.array(front_im).copy()
    H, W = arr.shape[:2]
    cx = W * 0.5
    yy, xx = np.mgrid[0:H, 0:W]

    c_dark, c_mid, c_hi = _sample_torso_palette(arr)
    seed = sum(ord(ch) for ch in cid) % 997
    panel = _shade_panel(H, W, c_dark, c_mid, c_hi, seed=seed, fold_amp=0.09)

    orig_alpha = arr[..., 3] > 30
    filled = nd.binary_fill_holes(orig_alpha)
    neck_top_y = H * 0.08
    neck_curve = neck_top_y + 4.0 * np.cos((xx - cx) / (W * 0.16) * (np.pi * 0.5))
    neck_bridge = (np.abs(xx - cx) < W * 0.16) & (yy >= neck_curve) & (yy < H * 0.32)

    if cid == 'upg_cloak_2':
        # Waxed Duster: close the entire open front coat split down to the bottom hem!
        coat_fill = (np.abs(xx - cx) < W * 0.24) & (yy >= neck_curve) & (yy < H * 0.94)
        back_mask = filled | neck_bridge | coat_fill
        half_w = W * 0.24
    else:
        back_mask = filled | neck_bridge
        half_w = W * 0.19

    in_center = (np.abs(xx - cx) < half_w) & (yy >= neck_curve) & (yy < H * 0.94) & back_mask
    was_hole = back_mask & (~orig_alpha)
    dx_edge = np.clip((half_w - np.abs(xx - cx)) / (W * 0.045), 0.0, 1.0)
    dy_bot = np.clip((H * 0.95 - yy) / (H * 0.05), 0.0, 1.0)
    blend = np.where(was_hole, 1.0, dx_edge * dy_bot * in_center.astype(np.float32))

    out = arr.copy()
    for c in range(3):
        out[..., c] = np.where(back_mask, (out[..., c] * (1 - blend) + panel[..., c] * blend).astype(np.uint8), out[..., c])
    out[..., 3] = np.where(was_hole, 255, out[..., 3])

    im = Image.fromarray(out)
    d = ImageDraw.Draw(im)
    seam_dark = (int(c_dark[0] * 0.52), int(c_dark[1] * 0.52), int(c_dark[2] * 0.52), 220)
    seam_hi = (min(255, int(c_hi[0] * 1.05)), min(255, int(c_hi[1] * 1.05)), min(255, int(c_hi[2] * 1.05)), 140)

    # Clean back collar line
    nc_pts = [(x, neck_top_y + 4.0 * np.cos((x - cx) / (W * 0.16) * (np.pi * 0.5)))
              for x in range(int(cx - W * 0.16), int(cx + W * 0.16) + 1)]
    if len(nc_pts) > 2:
        d.line(nc_pts, fill=(18, 15, 12, 240), width=3)

    if cid == 'upg_cloak_2':
        # Duster back storm-cape mantle hem + waist belt tab + lower riding vent
        cape_pts = [(x, H * 0.34 + 6.0 * np.cos((x - cx) / (W * 0.26) * (np.pi * 0.5)))
                    for x in range(int(cx - W * 0.25), int(cx + W * 0.25) + 1)]
        d.line(cape_pts, fill=seam_dark, width=3)
        d.line([(x, y - 2) for x, y in cape_pts], fill=seam_hi, width=1)
        # Back waist tab
        wy = int(H * 0.62)
        d.rounded_rectangle([int(cx - W * 0.14), wy - 4, int(cx + W * 0.14), wy + 5], radius=2,
                            fill=(int(c_dark[0]), int(c_dark[1]), int(c_dark[2]), 255), outline=(18, 14, 10, 230), width=2)
        # Lower riding vent seam
        d.line([(int(cx), wy + 6), (int(cx), int(H * 0.94))], fill=seam_dark, width=2)
        # Bottom hem ink border across filled split
        d.line([(int(cx - W * 0.23), int(H * 0.94)), (int(cx + W * 0.23), int(H * 0.94))], fill=(18, 15, 12, 240), width=3)
    else:
        # Soft vertical drapery fold seams on poncho / ghillie back
        d.line([(int(cx), int(H * 0.14)), (int(cx), int(H * 0.88))], fill=seam_dark, width=2)
        d.line([(int(cx - W * 0.11), int(H * 0.20)), (int(cx - W * 0.14), int(H * 0.85))], fill=seam_dark, width=1)
        d.line([(int(cx + W * 0.11), int(H * 0.20)), (int(cx + W * 0.14), int(H * 0.85))], fill=seam_dark, width=1)

    res = np.array(im)
    res[~back_mask, 3] = 0
    return Image.fromarray(res)


def make_gloves_back(gid, gl_l, gl_r):
    """Create back-of-hand glove sprites for back view:
    On base_back, left & right hands are seen from behind (knuckles facing viewer, thumbs inward).
    We mirror L/R cleanly so thumbs align with base_back's hands, and add subtle dorsal knuckle & cuff shading.
    """
    def _dorsal(im, is_left):
        # Flip horizontally so left/right hand orientation matches back view
        f = im.transpose(Image.FLIP_LEFT_RIGHT)
        arr = np.array(f).copy()
        H, W = arr.shape[:2]
        mask = arr[..., 3] > 60
        yy, xx = np.mgrid[0:H, 0:W]
        # Slightly cooler/shaded dorsal back-of-hand lighting + subtle knuckle highlight band around y=58..66%
        knuckle = np.exp(-((yy - H * 0.62) / (H * 0.06)) ** 2) * (np.abs(xx - W * 0.5) < W * 0.35)
        shade = 0.92 + 0.16 * knuckle
        for c in range(3):
            arr[..., c] = np.where(mask, np.clip(arr[..., c].astype(np.float32) * shade, 0, 255).astype(np.uint8), arr[..., c])
        out_im = Image.fromarray(arr)
        d = ImageDraw.Draw(out_im)
        # Wrist cuff back-seam
        wy = int(H * 0.36)
        d.line([(int(W * 0.22), wy), (int(W * 0.78), wy)], fill=(20, 18, 16, 150), width=2)
        return out_im

    # Swap L <-> R after flipping so thumbs point inward on base_back
    return _dorsal(gl_r, True), _dorsal(gl_l, False)


def make_boots_back(bid, bt_l, bt_r):
    """Create true back-view boots (rear shaft, vertical back-seam, reinforced heel counter, rear pull-tab, flat heel sole).
    Eliminates front toes, laces, and tongue!
    """
    def _rear_boot(im, seed):
        arr = np.array(im).copy()
        H, W = arr.shape[:2]
        cx = W * 0.5
        yy, xx = np.mgrid[0:H, 0:W]

        # Sample boot leather/rubber palette from upper shaft (y=12..55%)
        mask = arr[..., 3] > 120
        roi = mask & (yy > H * 0.12) & (yy < H * 0.58)
        pts = arr[roi, :3].astype(np.float32)
        if len(pts) < 20:
            pts = arr[mask, :3].astype(np.float32)
        lum = pts.mean(axis=1)
        keep = (lum > 22) & (lum < 235)
        if keep.sum() > 12:
            pts = pts[keep]
            lum = lum[keep]
        order = np.argsort(lum)
        n = len(order)
        c_dark = np.median(pts[order[int(n * 0.12):max(1, int(n * 0.32))]], axis=0)
        c_mid = np.median(pts[order[int(n * 0.42):max(2, int(n * 0.68))]], axis=0)
        c_hi = np.median(pts[order[int(n * 0.74):max(3, int(n * 0.94))]], axis=0)

        # Build clean symmetric rear-boot silhouette (shaft + tapered ankle + rounded heel + gently curved sole)
        t = np.clip((yy - H * 0.06) / (H * 0.88), 0.0, 1.0)
        half_w = W * (0.35 - 0.04 * np.sin(t * np.pi) + 0.03 * np.clip((t - 0.65) / 0.35, 0, 1))
        bot_y = H * 0.96 - H * 0.03 * ((xx - cx) / np.maximum(1.0, half_w)) ** 2
        boot_mask = (yy >= H * 0.06) & (yy <= bot_y) & (np.abs(xx - cx) <= half_w)

        # Cylindrical shaft shading (lit softly from left/top, darker on sides)
        nx = (xx - cx) / np.maximum(1.0, half_w)
        ny = (yy - H * 0.45) / (H * 0.55)
        cyl = np.sqrt(np.clip(1.0 - 0.72 * nx * nx, 0.08, 1.0))
        shade = np.clip(0.24 + 0.62 * cyl - 0.12 * np.clip(ny, -0.5, 1.0), 0.12, 1.0)
        t1 = np.clip((shade - 0.14) / 0.46, 0.0, 1.0)[..., None]
        t2 = np.clip((shade - 0.58) / 0.40, 0.0, 1.0)[..., None]
        col = c_dark * (1 - t1) + c_mid * t1
        col = col * (1 - t2) + c_hi * t2
        col = np.clip(col + _grain(H, W, seed=seed, amp=2.8, sigma=2.5), 0, 255)

        out = np.zeros((H, W, 4), dtype=np.uint8)
        out[boot_mask, :3] = col[boot_mask].astype(np.uint8)
        out[boot_mask, 3] = 255

        # Keep authentic top collar/cuff rim from front sprite (y < 22%, e.g. yellow trim on marsh_waders!)
        if bid == 'marsh_waders':
            top_trim = boot_mask & (yy < H * 0.20)
            out[top_trim, 0] = np.clip(208 * cyl[top_trim] + 30, 0, 255).astype(np.uint8)
            out[top_trim, 1] = np.clip(182 * cyl[top_trim] + 24, 0, 255).astype(np.uint8)
            out[top_trim, 2] = np.clip(48 * cyl[top_trim] + 10, 0, 255).astype(np.uint8)

        # Dark rubber heel sole at bottom (y = 85..96%)
        sole = boot_mask & (yy >= H * 0.85)
        out[sole, 0] = (34 * (0.6 + 0.4 * cyl[sole])).astype(np.uint8)
        out[sole, 1] = (30 * (0.6 + 0.4 * cyl[sole])).astype(np.uint8)
        out[sole, 2] = (26 * (0.6 + 0.4 * cyl[sole])).astype(np.uint8)

        im_out = Image.fromarray(out)
        d = ImageDraw.Draw(im_out)
        sd = (int(c_dark[0] * 0.45), int(c_dark[1] * 0.45), int(c_dark[2] * 0.45), 235)
        sh = (min(255, int(c_hi[0] * 1.08)), min(255, int(c_hi[1] * 1.08)), min(255, int(c_hi[2] * 1.08)), 160)

        # Vertical rear back-seam running down center of calf to heel counter
        d.line([(int(cx), int(H * 0.08)), (int(cx), int(H * 0.85))], fill=sd, width=2)
        d.line([(int(cx) + 2, int(H * 0.10)), (int(cx) + 2, int(H * 0.84))], fill=sh, width=1)

        # Reinforced curved heel counter patch at back of heel (y = 66..85%)
        hc_y0, hc_y1 = int(H * 0.67), int(H * 0.85)
        d.arc([int(cx - W * 0.34), hc_y0, int(cx + W * 0.34), hc_y1 + int(H * 0.18)],
              start=185, end=355, fill=sd, width=2)

        # Rear pull-tab loop sticking slightly up at the top back cuff
        d.rounded_rectangle([int(cx - 5), max(1, int(H * 0.02)), int(cx + 5), int(H * 0.14)],
                            radius=2, fill=(int(c_dark[0]), int(c_dark[1]), int(c_dark[2]), 255),
                            outline=(14, 12, 10, 255), width=2)

        # Sole welt line
        d.line([(int(cx - W * 0.37), int(H * 0.85)), (int(cx + W * 0.37), int(H * 0.85))], fill=(16, 14, 12, 240), width=2)

        # Crisp dark ink outline around boot silhouette
        a2 = np.array(im_out)
        m2 = a2[..., 3] > 60
        dil = nd.binary_dilation(m2, iterations=2)
        ring = dil & (~m2)
        a2[ring] = [14, 12, 10, 255]
        return Image.fromarray(a2)

    s = sum(ord(ch) for ch in bid) % 997
    return _rear_boot(bt_l, s), _rear_boot(bt_r, s + 17)


def _extract_base_trousers(doll_im):
    """Extract the exact painted trousers region (y=252..526, x=90..230) from doll_front or doll_back."""
    arr = np.array(doll_im).copy()
    H, W = arr.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    # Legs sit cleanly inside x=[92..228], y=[252..524] (below belt, above boots)
    keep = (arr[..., 3] > 30) & (yy >= 252) & (yy <= 524) & (xx >= 92) & (xx <= 228)
    out = np.zeros_like(arr)
    out[keep] = arr[keep]
    return out, keep


def _recolor_trousers(base_arr, mask, c_dark, c_mid, c_hi, tier, is_back=False):
    """Recolor the survivor's exact hand-painted khaki cargo trousers into a new tier's palette + armor details."""
    arr = base_arr.copy()
    H, W = arr.shape[:2]
    if tier == 0:
        return Image.fromarray(arr)

    # Preserve exact painted cloth folds, shadows, pockets, and ink outlines via luminance mapping!
    rgb = arr[..., :3].astype(np.float32)
    lum = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]) / 255.0
    # Keep dark ink outlines dark (< 0.14)
    is_ink = lum < 0.14
    t = np.clip((lum - 0.12) / 0.56, 0.0, 1.0)
    t1 = np.clip(t / 0.55, 0.0, 1.0)[..., None]
    t2 = np.clip((t - 0.55) / 0.45, 0.0, 1.0)[..., None]
    recol = c_dark * (1 - t1) + c_mid * t1
    recol = recol * (1 - t2) + c_hi * t2
    recol = np.where(is_ink[..., None], rgb * 0.85, recol)

    out = arr.copy()
    out[mask, :3] = np.clip(recol[mask], 0, 255).astype(np.uint8)
    im = Image.fromarray(out)
    d = ImageDraw.Draw(im)

    # Left leg center x ~ 125, Right leg center x ~ 192; knees y ~ 396..436; thighs y ~ 310..375; shins y ~ 442..498
    legs_x = (126, 192)
    if tier == 1:
        # Patched Work Pants: stitched canvas knee patches (front) or reinforced seat/back-thigh patches (back)
        for lx in legs_x:
            if not is_back:
                d.rounded_rectangle([lx - 17, 392, lx + 17, 434], radius=5,
                                    fill=(112, 92, 68, 225), outline=(24, 20, 16, 235), width=2)
                # Stitch ticks around patch
                for sy in range(397, 430, 7):
                    d.line([(lx - 15, sy), (lx - 12, sy)], fill=(182, 166, 134, 190), width=1)
                    d.line([(lx + 12, sy), (lx + 15, sy)], fill=(182, 166, 134, 190), width=1)
            else:
                # Reinforced back pockets / calf patches
                d.rounded_rectangle([lx - 16, 278, lx + 16, 314], radius=4,
                                    fill=(96, 82, 62, 215), outline=(22, 18, 14, 220), width=2)
    elif tier == 2:
        # Reinforced Cargo Pants: olive tactical trousers + molded charcoal knee pads (front) & rear straps (back)
        for lx in legs_x:
            if not is_back:
                # Straps behind knee pad
                d.rectangle([lx - 22, 400, lx + 22, 408], fill=(38, 40, 36, 235), outline=(14, 14, 12, 220), width=1)
                d.rectangle([lx - 22, 422, lx + 22, 430], fill=(38, 40, 36, 235), outline=(14, 14, 12, 220), width=1)
                # Molded knee cap
                d.rounded_rectangle([lx - 16, 394, lx + 16, 434], radius=8,
                                    fill=(56, 60, 54, 250), outline=(16, 18, 16, 250), width=2)
                d.rounded_rectangle([lx - 11, 399, lx + 11, 412], radius=4, fill=(84, 90, 82, 190))
            else:
                # Rear elastic knee-pad straps wrapping behind the knees!
                d.rectangle([lx - 21, 400, lx + 21, 409], fill=(40, 42, 38, 240), outline=(14, 14, 12, 230), width=2)
                d.rectangle([lx - 21, 421, lx + 21, 430], fill=(40, 42, 38, 240), outline=(14, 14, 12, 230), width=2)
    elif tier == 3:
        # Chitin Greaves: segmented olive-bone mutant chitin thigh & shin plates (front) + leather straps (back)
        for lx in legs_x:
            if not is_back:
                # Thigh chitin plate
                d.rounded_rectangle([lx - 18, 318, lx + 18, 376], radius=7,
                                    fill=(128, 136, 86, 245), outline=(22, 24, 16, 250), width=2)
                d.line([(lx - 14, 340), (lx + 14, 340)], fill=(48, 52, 30, 210), width=2)
                d.line([(lx - 14, 358), (lx + 14, 358)], fill=(48, 52, 30, 210), width=2)
                # Knee + shin chitin greave
                d.rounded_rectangle([lx - 17, 392, lx + 17, 474], radius=8,
                                    fill=(136, 144, 92, 250), outline=(22, 24, 16, 250), width=2)
                d.line([(lx - 13, 420), (lx + 13, 420)], fill=(48, 52, 30, 220), width=2)
                d.line([(lx - 13, 446), (lx + 13, 446)], fill=(48, 52, 30, 220), width=2)
                d.line([(lx - 8, 400), (lx - 8, 464)], fill=(176, 184, 128, 150), width=3)
            else:
                # Heavy brown leather straps securing the chitin plates around the back of thighs & calves
                for sy in (334, 362, 404, 434, 460):
                    d.rectangle([lx - 21, sy, lx + 21, sy + 8], fill=(78, 56, 36, 245), outline=(18, 14, 10, 235), width=2)
                    d.rectangle([lx - 5, sy + 1, lx + 5, sy + 7], fill=(138, 122, 74, 240))
    elif tier == 4:
        # Riot Armored Trousers: riveted dark gunmetal tactical thigh & knee/shin plates (front) + rear straps & calf guard (back)
        for lx in legs_x:
            if not is_back:
                # Tactical thigh armor plate
                d.rounded_rectangle([lx - 19, 314, lx + 19, 378], radius=6,
                                    fill=(66, 74, 84, 250), outline=(14, 16, 20, 255), width=2)
                d.line([(lx - 13, 322), (lx + 13, 322)], fill=(124, 134, 146, 180), width=2)
                for rx in (lx - 13, lx + 13):
                    for ry in (322, 370):
                        d.ellipse([rx - 2, ry - 2, rx + 2, ry + 2], fill=(154, 162, 172, 255))
                # Articulated riot knee + shin guard
                d.rounded_rectangle([lx - 18, 390, lx + 18, 478], radius=7,
                                    fill=(74, 82, 92, 252), outline=(14, 16, 20, 255), width=2)
                d.rounded_rectangle([lx - 14, 396, lx + 14, 428], radius=5,
                                    fill=(90, 98, 110, 245), outline=(22, 24, 28, 230), width=2)
                d.line([(lx - 12, 446), (lx + 12, 446)], fill=(24, 26, 32, 220), width=2)
                d.line([(lx - 12, 449), (lx + 12, 449)], fill=(136, 146, 158, 160), width=1)
            else:
                # Rear tactical harness straps + reinforced dark gunmetal calf guards
                for sy in (330, 360, 404, 428):
                    d.rectangle([lx - 21, sy, lx + 21, sy + 8], fill=(34, 38, 44, 248), outline=(12, 14, 16, 240), width=2)
                    d.rectangle([lx - 6, sy + 1, lx + 6, sy + 7], fill=(82, 90, 100, 245))
                d.rounded_rectangle([lx - 16, 444, lx + 16, 478], radius=5,
                                    fill=(58, 64, 72, 245), outline=(14, 16, 20, 250), width=2)

    res = np.array(im)
    res[~mask, 3] = 0
    return Image.fromarray(res)


def build_trousers_layers(doll_front, doll_back):
    """Build all 5 Trousers icons (upg_legs_0..4) + front & back paper-doll layers (legs_0..4, legs_0..4_back)."""
    f_arr, f_mask = _extract_base_trousers(doll_front)
    b_arr, b_mask = _extract_base_trousers(doll_back)

    # Palettes for tiers 0..4: (dark, mid, hi)
    PALETTES = {
        0: (np.array([62., 50., 34.]), np.array([116., 96., 66.]), np.array([164., 140., 102.])),   # Starter Khaki Cargo
        1: (np.array([40., 48., 60.]), np.array([74., 88., 106.]), np.array([116., 132., 152.])),  # Patched Work Pants (denim)
        2: (np.array([44., 52., 38.]), np.array([82., 94., 68.]), np.array([124., 138., 104.])),   # Reinforced Cargo Pants (olive)
        3: (np.array([42., 38., 34.]), np.array([74., 68., 60.]), np.array([112., 104., 92.])),    # Chitin Greaves (dark umber + chitin)
        4: (np.array([28., 32., 38.]), np.array([54., 60., 68.]), np.array([92., 100., 112.])),    # Riot Armored Trousers (slate-black + steel)
    }

    layers = {}
    icons = {}
    for lv in range(5):
        cd, cm, ch = PALETTES[lv]
        fl = _recolor_trousers(f_arr, f_mask, cd, cm, ch, lv, is_back=False)
        bl = _recolor_trousers(b_arr, b_mask, cd, cm, ch, lv, is_back=True)
        layers[f'legs_{lv}'] = (fl, 0, 0)
        layers[f'legs_{lv}_back'] = (bl, 0, 0)
        # Tightly cropped front trouser sprite for clothing.webp 144x144 icon
        fa = np.array(fl)
        ys, xs = np.nonzero(fa[..., 3] > 24)
        crop = Image.fromarray(fa[max(0, ys.min() - 2):ys.max() + 3, max(0, xs.min() - 2):xs.max() + 3])
        icons[f'upg_legs_{lv}'] = crop

    return layers, icons
