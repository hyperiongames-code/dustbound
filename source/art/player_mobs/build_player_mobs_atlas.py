"""Build high-detail hand-painted Isometric Player Walk Atlas (assets/player_iso.webp)
and Isometric Mobs & Corpses Atlas (assets/mobs.webp) for Dustbound v10.107.

Outputs:
  - source/art/player_mobs/qa_player.png     (all 16 painted player frames + anchor markers + tinted outfit QA)
  - source/art/player_mobs/qa_mobs.png       (all painted mobs & corpses QA)
  - source/assets_build/player_iso.webp      (16 painted player frames + 16 torso-recolor luminance masks)
  - source/assets_build/mobs.webp            (painted mobs SE/NE + burrowed mound + carcasses)
  - source/src/2ha_player_hd.js              (PLAYER_ISO_META + live outfit-skinned HD isometric player renderer)
  - source/src/2ib_mobs_hd.js                (MOBS_HD_META + animated HD isometric mob & corpse renderer)
"""
import os, json, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageOps
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SRC_DIR = os.path.join(HERE, 'src')
ASSETS_BUILD = os.path.join(ROOT, 'source', 'assets_build')
os.makedirs(SRC_DIR, exist_ok=True)
os.makedirs(ASSETS_BUILD, exist_ok=True)

ARTIFACT_DIR = r"C:\Users\PC\.gemini\antigravity\brain\7aafd1a7-3842-4816-8b09-40dbfb75adfa"
RAW_MAP = {
    'player_iso.jpg': 'survivor_walk_sheet_iso_1796043380747.jpg',
    'player_sn.jpg': 'survivor_walk_sheet_south_north_1796043366532.jpg',
    'mobs_main.jpg': 'wasteland_monsters_sheet_1796043367920.jpg',
    'wildlife_corpses.jpg': 'wildlife_carcass_spritesheet_1796043367588.jpg',
}
for dst_name, src_name in RAW_MAP.items():
    dst = os.path.join(SRC_DIR, dst_name)
    src = os.path.join(ARTIFACT_DIR, src_name)
    if os.path.exists(src) and not os.path.exists(dst):
        shutil.copy2(src, dst)


def remove_white_bg(rgb_u8, strict_bg_lum=234, sat_thr=24, inner_lum=242, inner_sat=16, min_hole=18):
    a = rgb_u8.astype(np.float32)
    lum = a.mean(2)
    sat = a.max(2) - a.min(2)
    cand = (sat < sat_thr) & (lum > strict_bg_lum)
    lab, _ = nd.label(cand)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    pure = (sat < inner_sat) & (lum > inner_lum) & (~bg)
    pl, pn = nd.label(pure)
    if pn:
        sizes = nd.sum(np.ones_like(pl), pl, range(1, pn + 1))
        for k, sz in enumerate(sizes, 1):
            if sz >= min_hole:
                bg |= (pl == k)
    fg = ~bg
    edge = fg & nd.binary_dilation(bg, iterations=1)
    edge2 = fg & nd.binary_dilation(bg, iterations=2) & (~edge)
    alpha = fg.astype(np.float32)
    edge_w = np.clip((lum - 160.0) / 88.0, 0.0, 1.0) * np.clip(1.0 - sat / 40.0, 0.0, 1.0)
    alpha = np.where(edge, np.clip(1.0 - edge_w * 0.88, 0.04, 1.0), alpha)
    alpha = np.where(edge2 & (lum > 215) & (sat < 22), np.clip(1.0 - edge_w * 0.45, 0.3, 1.0), alpha)
    out_rgb = a.copy()
    decont = (edge | edge2) & (alpha < 0.98)
    safe_a = np.maximum(alpha, 0.14)[..., None]
    out_rgb = np.where(decont[..., None], np.clip((a - (1.0 - alpha[..., None]) * 255.0) / safe_a, 0, 255), out_rgb)
    fringe = edge & (lum > 178) & (sat < 32)
    out_rgb = np.where(fringe[..., None], out_rgb * 0.50 + np.array([22, 17, 13], dtype=np.float32) * 0.50, out_rgb)
    rgba = np.zeros((*rgb_u8.shape[:2], 4), dtype=np.uint8)
    rgba[..., :3] = np.clip(out_rgb, 0, 255).astype(np.uint8)
    rgba[..., 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    return rgba


def tight_crop(rgba, pad=2):
    ys, xs = np.nonzero(rgba[..., 3] > 24)
    if not len(ys):
        return Image.fromarray(rgba)
    H, W = rgba.shape[:2]
    return Image.fromarray(rgba[max(0, int(ys.min()) - pad):min(H, int(ys.max()) + 1 + pad),
                                max(0, int(xs.min()) - pad):min(W, int(xs.max()) + 1 + pad)])


def strip_bottom_caption(cell_rgb):
    a = cell_rgb.astype(np.float32)
    fg = ~(((a.max(2) - a.min(2)) < 24) & (a.mean(2) > 234))
    H = fg.shape[0]
    row_has = fg.sum(axis=1) > 4
    gap_y, run = None, 0
    for y in range(int(H * 0.62), H):
        if not row_has[y]:
            run += 1
            if run >= 5:
                gap_y = y
        else:
            if gap_y is not None:
                out = cell_rgb.copy()
                out[gap_y:, :] = 255
                return out
            run = 0
    out = cell_rgb.copy()
    out[int(H * 0.80):, :] = 255
    return out


def find_grid_splits(arr, n_splits, axis):
    a = arr.astype(np.float32)
    fg = ~(((a.max(2) - a.min(2)) < 24) & (a.mean(2) > 234))
    proj = fg.sum(axis=1 - axis)
    L = len(proj)
    splits = [0]
    for k in range(1, n_splits):
        est = int(k * L / n_splits)
        lo, hi = max(0, est - int(L * 0.08)), min(L, est + int(L * 0.08))
        splits.append(lo + int(np.argmin(proj[lo:hi])))
    splits.append(L)
    return splits


def cut_cell(arr, row_sp, col_sp, r, c, has_captions=False):
    cell = arr[row_sp[r]:row_sp[r + 1], col_sp[c]:col_sp[c + 1]].copy()
    if has_captions:
        cell = strip_bottom_caption(cell)
    rgba = remove_white_bg(cell)
    # Remove tiny specks/caption debris
    H, W = rgba.shape[:2]
    lab, n = nd.label(rgba[..., 3] > 24)
    if n > 1:
        sizes = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
        mx = sizes.max()
        slices = nd.find_objects(lab)
        for k, (sz, sl) in enumerate(zip(sizes, slices), 1):
            if sl is None:
                continue
            y0, y1 = sl[0].start, sl[0].stop
            if (has_captions and (y1 - y0) < H * 0.14 and sz < mx * 0.12 and (y0 < H * 0.14 or y1 > H * 0.76)):
                rgba[lab == k, 3] = 0
            elif sz < mx * 0.015 and sz < 300:
                rgba[lab == k, 3] = 0
    return tight_crop(rgba, pad=2)


# ================= 1. BUILD ISOMETRIC PLAYER WALK ATLAS =================
iso_arr = np.array(Image.open(os.path.join(SRC_DIR, 'player_iso.jpg')).convert('RGB'))
sn_arr = np.array(Image.open(os.path.join(SRC_DIR, 'player_sn.jpg')).convert('RGB'))
iso_r, iso_c = find_grid_splits(iso_arr, 2, 0), find_grid_splits(iso_arr, 4, 1)
sn_r, sn_c = find_grid_splits(sn_arr, 2, 0), find_grid_splits(sn_arr, 6, 1)

# 16 high-detail poses: 4 directions (S, SE, NE, N) x 4 frames (idle, w1, w2, w3)
# SW & NW mirror SE & NE cleanly at runtime!
PLAYER_SOURCES = {
    'S_0':  (sn_arr,  sn_r,  sn_c,  0, 0),
    'S_1':  (sn_arr,  sn_r,  sn_c,  0, 1),
    'S_2':  (sn_arr,  sn_r,  sn_c,  0, 2),
    'S_3':  (sn_arr,  sn_r,  sn_c,  0, 3),
    'SE_0': (iso_arr, iso_r, iso_c, 0, 0),
    'SE_1': (iso_arr, iso_r, iso_c, 0, 1),
    'SE_2': (iso_arr, iso_r, iso_c, 0, 2),
    'SE_3': (sn_arr,  sn_r,  sn_c,  0, 5),  # opposite leg stride!
    'NE_0': (iso_arr, iso_r, iso_c, 1, 0),
    'NE_1': (iso_arr, iso_r, iso_c, 1, 1),
    'NE_2': (iso_arr, iso_r, iso_c, 1, 2),
    'NE_3': (sn_arr,  sn_r,  sn_c,  1, 5),  # opposite leg stride!
    'N_0':  (sn_arr,  sn_r,  sn_c,  1, 0),
    'N_1':  (sn_arr,  sn_r,  sn_c,  1, 1),
    'N_2':  (sn_arr,  sn_r,  sn_c,  1, 2),
    'N_3':  (sn_arr,  sn_r,  sn_c,  1, 3),
}

PW, PH = 112, 168  # Crisp native frame canvas (feet anchored at x=56, y=158)
PFX, PFY = 56, 158


def normalize_player_frame(im, target_h=148):
    w, h = im.size
    sc = target_h / h
    nw, nh = max(1, int(round(w * sc))), max(1, int(round(h * sc)))
    rs = im.resize((nw, nh), Image.LANCZOS)
    canv = Image.new('RGBA', (PW, PH), (0, 0, 0, 0))
    # Anchor horizontally by torso/head center-of-mass so sprite never jitters left-right
    arr = np.array(rs)
    top_half = arr[:int(nh * 0.55), :, 3] > 60
    xs = np.nonzero(top_half)[1]
    cx_local = float(xs.mean()) if len(xs) else nw * 0.5
    x0 = int(round(PFX - cx_local))
    y0 = PFY - nh
    canv.alpha_composite(rs, (x0, y0))
    return canv


def extract_shirt_mask(frame_im):
    """Build a crisp grayscale-shaded RGBA overlay mask of ONLY the light grey-beige henley shirt
    (torso + sleeves), so runtime suit/armour recoloring preserves every painted crease & shadow!"""
    arr = np.array(frame_im).astype(np.float32)
    H, W = arr.shape[:2]
    r, g, b, a = arr[..., 0], arr[..., 1], arr[..., 2], arr[..., 3]
    lum = (r + g + b) / 3.0
    sat = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
    yy, xx = np.mgrid[0:H, 0:W]
    # Shirt sits strictly between neck (y ~ 34) and belt/waist (y ~ 82),
    # exclude warm rosy skin & belt, fill interior highlight holes cleanly
    in_band = (yy >= 34) & (yy <= 86) & (a > 90)
    is_skin = ((r - b) > 38) & (r > 130) & (yy < 52) & (np.abs(xx - PFX) < 12)
    is_belt = (yy >= 75) & (lum < 115) & ((r - b) > 16)
    is_shirt = in_band & (~is_skin) & (~is_belt) & (lum > 40) & (sat < 46) & ((r - b) < 40)
    is_shirt = nd.binary_closing(is_shirt, iterations=2)
    is_shirt = nd.binary_fill_holes(is_shirt) & in_band & (~is_skin) & (~is_belt)
    is_shirt = nd.binary_opening(is_shirt, iterations=1)
    lab, n = nd.label(is_shirt)
    keep = np.zeros_like(is_shirt)
    if n:
        for k in range(1, n + 1):
            m = (lab == k)
            ys = np.nonzero(m)[0]
            if m.sum() >= 25 and ys.min() < 74:
                keep |= m
    # Build neutral white-to-grey shaded RGBA image (luminance normalized around 0.85 so multiply tinting pops cleanly)
    out = np.zeros((H, W, 4), dtype=np.uint8)
    sh = np.clip((lum / 168.0) * 255.0, 48, 255).astype(np.uint8)
    out[..., 0] = sh
    out[..., 1] = sh
    out[..., 2] = sh
    out[..., 3] = np.where(keep, np.clip(a, 0, 255), 0).astype(np.uint8)
    return Image.fromarray(out)


def find_head_anchor(frame_im):
    """Locate exact (cx, top_y, eyes_y) of the survivor's head in the 112x168 canvas."""
    arr = np.array(frame_im)
    a = arr[..., 3] > 60
    ys, xs = np.nonzero(a[:38, :])
    if not len(ys):
        return (56, 12, 24)
    top_y = int(ys.min())
    hx = int(round(xs.mean()))
    return (hx, top_y, top_y + 13)


p_frames = {}
p_masks = {}
p_anchors = {}
for key, (arr, rsp, csp, r, c) in PLAYER_SOURCES.items():
    raw = cut_cell(arr, rsp, csp, r, c, has_captions=False)
    norm = normalize_player_frame(raw, target_h=148)
    p_frames[key] = norm
    p_masks[key] = extract_shirt_mask(norm)
    p_anchors[key] = list(find_head_anchor(norm))

# Pack player_iso.webp: 4 cols x 4 rows of base frames (top half) + 4 cols x 4 rows of shirt masks (bottom half) -> 448 x 1344
P_ORDER = ['S_0', 'S_1', 'S_2', 'S_3', 'SE_0', 'SE_1', 'SE_2', 'SE_3',
           'NE_0', 'NE_1', 'NE_2', 'NE_3', 'N_0', 'N_1', 'N_2', 'N_3']
p_atlas = Image.new('RGBA', (4 * PW, 8 * PH), (0, 0, 0, 0))
p_meta = {}
for i, key in enumerate(P_ORDER):
    r, c = divmod(i, 4)
    x, y = c * PW, r * PH
    my = (r + 4) * PH
    p_atlas.alpha_composite(p_frames[key], (x, y))
    p_atlas.alpha_composite(p_masks[key], (x, my))
    p_meta[key] = [x, y, PW, PH, my, p_anchors[key][0], p_anchors[key][1]]

p_atlas_path = os.path.join(ASSETS_BUILD, 'player_iso.webp')
p_atlas.save(p_atlas_path, 'WEBP', quality=90, method=6)
print(f"Packed {p_atlas_path} ({p_atlas.size}, {os.path.getsize(p_atlas_path)//1024} KB)")

# Build Player QA image (top: all 16 frames + red head anchor dots; bottom: 4 live suit tint tests)
qa_p = Image.new('RGBA', (8 * PW, 3 * PH), (38, 32, 24, 255))
qpd = ImageDraw.Draw(qa_p)
for i, key in enumerate(P_ORDER):
    r, c = divmod(i, 8)
    x, y = c * PW, r * PH
    qa_p.alpha_composite(p_frames[key], (x, y))
    hx, hy = p_anchors[key][0], p_anchors[key][1]
    qpd.ellipse([x + hx - 2, y + hy - 2, x + hx + 2, y + hy + 2], fill=(255, 60, 60, 255))
    qpd.text((x + 4, y + 4), key, fill=(240, 230, 200, 255))
# Row 3: preview shirt recolor tinting on SE_0, SE_1, NE_0, S_0
TINT_TESTS = [
    ('SE_0', (186, 52, 42),  'Firefighter'),
    ('SE_1', (218, 178, 52), 'Hazmat'),
    ('SE_2', (68, 96, 124),  'Lineman'),
    ('SE_3', (58, 64, 76),   'Riot Pads'),
    ('NE_0', (126, 78, 46),  'Flight'),
    ('NE_1', (86, 108, 66),  'Ranger'),
    ('S_0',  (92, 98, 74),   'Carapace'),
    ('N_0',  (58, 56, 62),   'Stalker'),
]
for i, (k, rgb, lbl) in enumerate(TINT_TESTS):
    x, y = i * PW, 2 * PH
    base = p_frames[k].copy()
    msk = np.array(p_masks[k]).astype(np.float32)
    tinted = np.zeros_like(msk)
    for ch in range(3):
        tinted[..., ch] = np.clip((msk[..., ch] / 255.0) * rgb[ch] * 1.15, 0, 255)
    tinted[..., 3] = msk[..., 3]
    base.alpha_composite(Image.fromarray(tinted.astype(np.uint8)))
    qa_p.alpha_composite(base, (x, y))
    qpd.text((x + 4, y + 4), lbl, fill=(240, 230, 200, 255))
qa_p.save(os.path.join(HERE, 'qa_player.png'))


# ================= 2. BUILD ISOMETRIC MOBS & CORPSES ATLAS =================
mob_arr = np.array(Image.open(os.path.join(SRC_DIR, 'mobs_main.jpg')).convert('RGB'))
wc_arr = np.array(Image.open(os.path.join(SRC_DIR, 'wildlife_corpses.jpg')).convert('RGB'))
mob_r, mob_c = find_grid_splits(mob_arr, 3, 0), find_grid_splits(mob_arr, 4, 1)
wc_r, wc_c = [0, wc_arr.shape[0] // 2, wc_arr.shape[0]], find_grid_splits(wc_arr, 4, 1)


def recolor_dark_bug(im):
    """Create a distinct darker glossy olive-brown Scuttler Bug variant from the armored beetle."""
    a = np.array(im).astype(np.float32)
    a[..., 0] = np.clip(a[..., 0] * 0.72, 0, 255)
    a[..., 1] = np.clip(a[..., 1] * 0.78, 0, 255)
    a[..., 2] = np.clip(a[..., 2] * 0.56, 0, 255)
    return Image.fromarray(a.astype(np.uint8))


def fit_mob(im, max_w, max_h):
    w, h = im.size
    sc = min(max_w / w, max_h / h)
    return im.resize((max(1, int(round(w * sc))), max(1, int(round(h * sc)))), Image.LANCZOS)


# Extract every mob sprite; horizontally flip the 5 back-view monsters that faced NW -> NE!
# (key, PIL.Image, logical_h, foot_pad_frac)
RAW_MOBS = [
    ('husk_se',      cut_cell(mob_arr, mob_r, mob_c, 0, 0),                             150, 150, 27, 0.94),
    ('husk_ne',      ImageOps.mirror(cut_cell(mob_arr, mob_r, mob_c, 0, 1)),            150, 150, 27, 0.94),
    ('glower_se',    cut_cell(mob_arr, mob_r, mob_c, 0, 2),                             154, 154, 28, 0.94),
    ('glower_ne',    ImageOps.mirror(cut_cell(mob_arr, mob_r, mob_c, 0, 3)),            154, 154, 28, 0.94),
    ('mongrel_se',   cut_cell(mob_arr, mob_r, mob_c, 1, 0),                             146, 120, 20, 0.90),
    ('mongrel_ne',   cut_cell(mob_arr, mob_r, mob_c, 1, 1),                             146, 120, 20, 0.90),
    ('stalker_se',   cut_cell(mob_arr, mob_r, mob_c, 1, 2),                             156, 134, 24, 0.90),
    ('stalker_ne',   ImageOps.mirror(cut_cell(mob_arr, mob_r, mob_c, 1, 3)),            156, 134, 24, 0.90),
    ('spitter_se',   cut_cell(mob_arr, mob_r, mob_c, 2, 0),                             148, 148, 25, 0.92),
    ('spitter_ne',   ImageOps.mirror(cut_cell(mob_arr, mob_r, mob_c, 2, 1)),            148, 148, 25, 0.92),
    ('bloater_se',   cut_cell(mob_arr, mob_r, mob_c, 2, 2),                             168, 168, 31, 0.92),
    ('bloater_ne',   ImageOps.mirror(cut_cell(mob_arr, mob_r, mob_c, 2, 3)),            168, 168, 31, 0.92),
    ('hare_se',      cut_cell(wc_arr, wc_r, wc_c, 0, 0, has_captions=True),             104, 104, 14, 0.92),
    ('hare_ne',      cut_cell(wc_arr, wc_r, wc_c, 0, 1, has_captions=True),             104, 104, 14, 0.92),
    ('lurker_mound', cut_cell(wc_arr, wc_r, wc_c, 0, 2, has_captions=True),             120,  86, 13, 0.80),
    ('crawler_se',   cut_cell(wc_arr, wc_r, wc_c, 1, 2, has_captions=True),             150, 132, 23, 0.86),
    ('crawler_ne',   ImageOps.mirror(cut_cell(wc_arr, wc_r, wc_c, 1, 2, has_captions=True)), 150, 132, 23, 0.86),
    ('bug_se',       recolor_dark_bug(cut_cell(wc_arr, wc_r, wc_c, 1, 2, has_captions=True)), 118, 104, 16, 0.86),
    ('bug_ne',       ImageOps.mirror(recolor_dark_bug(cut_cell(wc_arr, wc_r, wc_c, 1, 2, has_captions=True))), 118, 104, 16, 0.86),
    # Corpses / Carcasses
    ('husk_dead',    cut_cell(wc_arr, wc_r, wc_c, 0, 3, has_captions=True),             148,  96, 15, 0.65),
    ('mongrel_dead', cut_cell(wc_arr, wc_r, wc_c, 1, 0, has_captions=True),             142,  94, 15, 0.65),
    ('stag_dead',    cut_cell(wc_arr, wc_r, wc_c, 1, 1, has_captions=True),             160, 114, 19, 0.68),
]

# Shelf-pack mobs.webp
placed = []
x, y, row_h, max_w, pad = 4, 4, 0, 1600, 4
used_w = 0
mob_meta = {}
mob_imgs = {}
for k, im, mw, mh, lh, fy in RAW_MOBS:
    spr = fit_mob(im, mw, mh)
    w, h = spr.size
    if x + w + pad > max_w:
        x = pad
        y += row_h + pad
        row_h = 0
    placed.append((k, spr, x, y, w, h, lh, fy))
    mob_imgs[k] = spr
    used_w = max(used_w, x + w + pad)
    x += w + pad
    row_h = max(row_h, h)
total_h = y + row_h + pad
m_atlas = Image.new('RGBA', (used_w, total_h), (0, 0, 0, 0))
for k, spr, px, py, w, h, lh, fy in placed:
    m_atlas.alpha_composite(spr, (px, py))
    lw = round(lh * w / h, 2)
    mob_meta[k] = [px, py, w, h, lw, lh, fy]

m_atlas_path = os.path.join(ASSETS_BUILD, 'mobs.webp')
m_atlas.save(m_atlas_path, 'WEBP', quality=90, method=6)
print(f"Packed {m_atlas_path} ({m_atlas.size}, {os.path.getsize(m_atlas_path)//1024} KB)")

# Build Mob QA contact sheet
qa_m = Image.new('RGBA', (6 * 150, 4 * 150), (32, 28, 22, 255))
qmd = ImageDraw.Draw(qa_m)
for i, (k, spr, *_) in enumerate(placed):
    r, c = divmod(i, 6)
    ox, oy = c * 150, r * 150
    qmd.rectangle([ox + 2, oy + 2, ox + 147, oy + 147], fill=(24, 21, 17, 255), outline=(65, 58, 48, 255))
    th = fit_mob(spr, 130, 122)
    qa_m.alpha_composite(th, (ox + (150 - th.width) // 2, oy + (134 - th.height) // 2))
    qmd.text((ox + 6, oy + 134), k, fill=(235, 224, 198, 255))
qa_m.save(os.path.join(HERE, 'qa_mobs.png'))
print("Saved qa_player.png and qa_mobs.png")


# ================= 3. WRITE RUNTIME JS MODULES =================
# A) source/src/2ha_player_hd.js (loaded right after 2h_rig.js)
player_js = f"""// ================= v10.107 HIGH-DETAIL HAND-PAINTED ISOMETRIC PLAYER =================
// Uses assets/player_iso.webp (16 hand-painted frames + torso masks) + assets/doll.webp gear overlays
const PISO_META={json.dumps(p_meta, separators=(',', ':'))};
const PISO_W={PW},PISO_H={PH},PISO_FX={PFX},PISO_FY={PFY};
const PISO_CACHE=new Map();

// Suit & base armour torso recolor palettes [R, G, B, stripeCol, chestPlateCol, collarCol]
const PISO_SUIT_PAL={{
  upg_armor_0:      null,
  upg_armor_1:      [204,150,62,  null,      null,      null],
  upg_armor_2:      [132,88,52,   null,      null,      '#5a3c22'],
  upg_armor_3:      [138,148,96,  null,      '#8a9464', null],
  upg_armor_4:      [104,110,118, '#e6c040', '#585e66', null],
  hazmat_suit:      [226,184,52,  null,      null,      '#34383c'],
  stalker_coat:     [68,66,72,    null,      null,      '#2e2c30'],
  lineman_suit:     [74,104,132,  '#f0c844', null,      '#e4be40'],
  carapace_rig:     [96,104,78,   null,      '#6e7658', null],
  flak_vest:        [92,108,72,   null,      '#586646', null],
  scav_overalls:    [86,108,134,  null,      null,      '#7a5634'],
  firefighter_coat: [176,48,38,   '#f0dc52', null,      '#7e241c'],
  ranger_jacket:    [84,112,68,   null,      null,      '#9a7844'],
  bio_scrubs:       [162,198,194, null,      null,      '#dce6e4'],
  riot_pads:        [62,68,80,    null,      '#3c424e', null],
  flight_jacket:    [122,76,46,   null,      null,      '#e8dcc2']
}};

function playerIsoDir(fa){{
  // Map world facing angle (radians, +x down-right, +y down-left) to screen isometric direction
  const sdx=Math.cos(fa)-Math.sin(fa);
  const sdy=(Math.cos(fa)+Math.sin(fa))*.5;
  const ang=Math.atan2(sdy,sdx); // 0=East(right), PI/2=South(down), -PI/2=North(up), +-PI=West(left)
  const deg=((ang*180/Math.PI)+360)%360;
  if(deg>=62&&deg<=118)return{{d:'S',mir:false,back:false}};
  if(deg>=242&&deg<=298)return{{d:'N',mir:false,back:true}};
  if(deg<62||deg>345)return{{d:'SE',mir:false,back:false}};
  if(deg>118&&deg<195)return{{d:'SE',mir:true,back:false}};
  if(deg>=298)return{{d:'NE',mir:false,back:true}};
  return{{d:'NE',mir:true,back:true}};
}}

function playerIsoSprite(dirKey,fr,eqo,suitKey,bootKey,packLv){{
  const fKey=dirKey+'_'+(fr&3);
  const m=PISO_META[fKey];
  if(!m||!IMG||!IMG.player_iso)return null;
  const cKey=fKey+'|'+suitKey+'|'+bootKey+'|'+eqo.head+'|'+eqo.mask+'|'+eqo.cloak+'|'+eqo.gloves+'|'+packLv+'|'+eqo.hlOn;
  let c=PISO_CACHE.get(cKey);
  if(c)return c;
  if(PISO_CACHE.size>160)PISO_CACHE.clear();
  c=document.createElement('canvas');c.width=PISO_W;c.height=PISO_H;
  const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  const back=(dirKey==='N'||dirKey==='NE');
  const hx=m[5],hy=m[6];
  const putDoll=(dk,dx,dy,dw,dh)=>{{
    if(!IMG.doll||typeof DOLL_META==='undefined')return;
    const dm=DOLL_META[dk];if(!dm)return;
    g.drawImage(IMG.doll,dm[0],dm[1],dm[2],dm[3],dx,dy,dw,dh);
  }};

  // 1) Behind-shoulders backpack silhouette on front views
  if(!back&&packLv>=2)putDoll('pack_upg_pack_'+packLv,hx-21,hy+24,42,46);

  // 2) Draw base hand-painted survivor frame
  g.drawImage(IMG.player_iso,m[0],m[1],m[2],m[3],0,0,PISO_W,PISO_H);

  // 3) Re-skin torso/sleeves using exact painted shading mask
  const pal=PISO_SUIT_PAL[suitKey];
  if(pal){{
    const tc=document.createElement('canvas');tc.width=PISO_W;tc.height=PISO_H;
    const tg=tc.getContext('2d');
    tg.drawImage(IMG.player_iso,m[0],m[4],m[2],m[3],0,0,PISO_W,PISO_H);
    const id=tg.getImageData(0,0,PISO_W,PISO_H),d=id.data;
    const rM=pal[0]/220,gM=pal[1]/220,bM=pal[2]/220;
    for(let i=0;i<d.length;i+=4){{
      if(!d[i+3])continue;
      d[i]=Math.min(255,d[i]*rM);
      d[i+1]=Math.min(255,d[i+1]*gM);
      d[i+2]=Math.min(255,d[i+2]*bM);
    }}
    tg.putImageData(id,0,0);
    // Optional suit reflective bands / chest plate accents masked to torso
    if(pal[3]||pal[4]||pal[5]){{
      tg.globalCompositeOperation='source-atop';
      if(pal[5]){{tg.fillStyle=pal[5];tg.fillRect(hx-16,hy+22,32,9);}}
      if(pal[4]){{tg.fillStyle=pal[4];tg.globalAlpha=.42;tg.fillRect(hx-14,hy+32,28,28);tg.globalAlpha=1;}}
      if(pal[3]){{tg.fillStyle=pal[3];tg.fillRect(hx-24,hy+44,48,4.5);tg.fillRect(hx-24,hy+62,48,4.5);}}
      tg.globalCompositeOperation='source-over';
    }}
    g.drawImage(tc,0,0);
  }}

  // 4) Painted outerwear / cloak overlay
  if(eqo.cloak>0){{
    const cw=eqo.cloak===2?54:52,ch=eqo.cloak===2?64:50;
    putDoll('cloak_upg_cloak_'+eqo.cloak,hx-cw/2,hy+21,cw,ch);
  }}

  // 5) Front backpack straps or full back-view backpack
  if(!back&&packLv>=1){{
    putDoll(packLv>=3?'straps_tact':'straps_leather',hx-16,hy+25,32,34);
  }}else if(back){{
    putDoll('pack_upg_pack_'+packLv,hx-21,hy+27,42,50);
  }}

  // 6) Painted mask (front-facing views)
  if(!back&&eqo.mask>0){{
    const mw=eqo.mask===3?22:18,mh=eqo.mask===3?21:15;
    const mx=dirKey==='SE'?hx+2:hx;
    putDoll('mask_'+eqo.mask,mx-mw/2,hy+(eqo.mask===3?9:13),mw,mh);
  }}

  // 7) Painted headgear (Canvas Cap, Miner's Hardhat, Riot Helmet, Insulated Hood)
  if(eqo.head>0){{
    const hSpec={{1:[24,18,-2],2:[25,20,-3],3:[26,28,-2],4:[34,36,-2]}}[eqo.head];
    const hw=hSpec[0],hh=hSpec[1],dy=hSpec[2];
    const mx=dirKey==='SE'?hx+1:hx;
    putDoll('head_'+eqo.head,mx-hw/2,hy+dy,hw,hh);
    if(eqo.head===2&&eqo.hlOn&&!back){{
      const lx=mx+(dirKey==='SE'?4:0),ly=hy+6;
      const gr=g.createRadialGradient(lx,ly,1,lx,ly,12);
      gr.addColorStop(0,'rgba(230,252,255,0.92)');gr.addColorStop(.4,'rgba(140,224,255,0.4)');gr.addColorStop(1,'rgba(140,224,255,0)');
      g.fillStyle=gr;g.beginPath();g.arc(lx,ly,12,0,7);g.fill();
    }}
  }}
  PISO_CACHE.set(cKey,c);
  return c;
}}

function drawPlayerHD(px_,py_,fa,mode,phase,atkOn,atkPr,atkW,sw,fl){{
  if(!IMG||!IMG.player_iso)return false;
  const info=playerIsoDir(fa);
  const fr=mode===0?0:(1+(Math.floor((phase||0)*4)%3));
  const eqo=typeof rigEqObj==='function'?rigEqObj(null):{{armor:0,mask:0,pack:1,cloak:0,head:0,gloves:0,belt:0,suit:'',boot:'',hlOn:0}};
  const su=typeof equippedSuit==='function'?equippedSuit():null;
  const bt=typeof equippedBoots==='function'?equippedBoots():null;
  const suitKey=su?su.id:('upg_armor_'+eqo.armor);
  const bootKey=bt?bt.id:('upg_boots_'+(typeof wornTier==='function'?wornTier('boots'):0));
  const packLv=Math.max(0,(eqo.pack||1)-1);
  const spr=playerIsoSprite(info.d,fr,eqo,suitKey,bootKey,packLv);
  if(!spr)return false;

  // Logical display size matching Dustbound world scale (24 x 36 logical px -> ~96 x 144 crisp px at 1080p!)
  const lw=24.5,lh=36.8;
  const crouchSc=P.crouch?.86:1;
  const bob=mode===0?Math.sin((P.idleT||0)*2.4)*.25:(mode===2?Math.abs(Math.sin((phase||0)*6.283))*-1.3:Math.abs(Math.sin((phase||0)*6.283))*-.7);
  const tilt=atkOn?Math.sin(atkPr*Math.PI)*(info.mir?-.14:.14):(sw?Math.sin((P.busy.sw%1)*6.283)*(info.mir?-.12:.12):0);

  ctx.save();
  ctx.translate(RP(px_),RP(py_+bob));
  if(tilt)ctx.rotate(tilt);
  if(info.mir)ctx.scale(-1,1);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  const drawH=lh*crouchSc;
  const ox=-lw*(PISO_FX/PISO_W),oy=-drawH*(PISO_FY/PISO_H);
  ctx.drawImage(spr,ox,oy,lw,drawH);
  if(fl){{
    ctx.globalCompositeOperation='source-atop';ctx.fillStyle='rgba(255,245,230,0.65)';
    ctx.fillRect(ox,oy,lw,drawH);ctx.globalCompositeOperation='source-over';
  }}
  // Equipped weapon or foraging tool rendered cleanly in hand
  const wId=sw?(sw==='axe'?(bestTool('axe')&&bestTool('axe').id||'hatchet'):(bestTool('pick')&&bestTool('pick').id||'pickaxe')):(atkW&&atkW!=='fists'?atkW:'');
  if(wId&&ICON[wId]){{
    const swAng=atkOn?(-1.1+Math.sin(atkPr*Math.PI)*2.4):(sw?(-1.2+Math.sin((P.busy.sw%1)*6.283)*1.9):.35);
    const hx=info.back?6:7.2,hy=-drawH*.46;
    ctx.save();ctx.translate(hx,hy);ctx.rotate(swAng);
    ctx.drawImage(ICON[wId],-2,-10.5,12,12);
    ctx.restore();
  }}
  ctx.restore();
  return true;
}}
"""
with open(os.path.join(ROOT, 'source', 'src', '2ha_player_hd.js'), 'w', encoding='utf-8', newline='\n') as f:
    f.write(player_js)

# B) source/src/2ib_mobs_hd.js (loaded right after 2ia_newmobs3d.js)
mobs_js = f"""// ================= v10.107 HIGH-DETAIL HAND-PAINTED ISOMETRIC MOBS & CORPSES =================
const MOBS_HD_META={json.dumps(mob_meta, separators=(',', ':'))};
const MOBS_HD_SET={{husk:1,glower:1,mongrel:1,stalker:1,spitter:1,bloater:1,hare:1,crawler:1,bug:1}};

function drawMobHD(e,sx,sy,z,fl){{
  if(!IMG||!IMG.mobs)return false;
  // Burrowed Ash Lurker uses hand-painted burrowed ash ambush mound!
  if(e.t==='lurker'&&e.burrowed){{
    const m=MOBS_HD_META.lurker_mound;if(!m)return false;
    const lw=m[4]*z,lh=m[5]*z;
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(IMG.mobs,m[0],m[1],m[2],m[3],RP(sx-lw/2),RP(sy-lh*m[6]),lw,lh);
    ctx.restore();return true;
  }}
  if(!MOBS_HD_SET[e.t])return false;
  const fa=e.fa===undefined?.785:e.fa;
  const sdx=Math.cos(fa)-Math.sin(fa),sdy=(Math.cos(fa)+Math.sin(fa))*.5;
  const back=sdy<-.06,mir=sdx<0;
  const key=e.t+(back?'_ne':'_se');
  const m=MOBS_HD_META[key];if(!m)return false;

  const moving=(e.spd||0)>4;
  const ph=(e.ph||0)*6.2832;
  const atk=(e.atkT||0)>0;
  const hop=e.t==='hare'&&moving?Math.abs(Math.sin(ph))*3.8:0;
  const bob=moving?(e.t==='bloater'?Math.abs(Math.sin(ph))*.8:Math.abs(Math.sin(ph))*1.3):Math.sin((performance.now()/500)+(e.v||0))*.25;
  const rock=moving?Math.sin(ph)*(e.t==='bloater'?.04:.065):0;
  const lunge=atk?Math.sin(Math.min(1,(e.atkT||0)*3.2)*Math.PI)*3.2:0;
  const lx=Math.cos(Math.atan2(sdy,sdx))*lunge,ly=Math.sin(Math.atan2(sdy,sdx))*lunge*.6;

  // Ground shadow
  const srx=({{crawler:8.5,bloater:7.5,mongrel:6.2,spitter:5.8,stalker:6.0,hare:3.8,bug:5.4}})[e.t]||5.4;
  ctx.fillStyle='rgba(0,0,0,0.34)';
  ctx.beginPath();ctx.ellipse(sx,sy+.6,srx*z,srx*.36*z,0,0,7);ctx.fill();

  const lw=m[4]*z,lh=m[5]*z;
  ctx.save();
  ctx.translate(RP(sx+lx),RP(sy+ly-bob-hop));
  if(rock)ctx.rotate(rock);
  if(mir)ctx.scale(-1,1);
  // Subtle variant hue/brightness differentiation across the 3 looks (v=0,1,2)
  const vi=(e.v||0)%3;
  if(fl)ctx.filter='brightness(2.2) contrast(1.1)';
  else if(vi===1)ctx.filter='brightness(0.92) saturate(0.84)';
  else if(vi===2)ctx.filter='brightness(1.06) sepia(0.18)';
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(IMG.mobs,m[0],m[1],m[2],m[3],-lw/2,-lh*m[6],lw,lh);
  ctx.filter='none';
  ctx.restore();

  // HP bar when damaged
  const top=RP(sy-lh*m[6]-4);
  const mh=e.mh||EN[e.t].hp;
  if(e.hp<mh*.99&&(e.aggro||e.fleeT>0)){{R(sx-6,top-3,12,1.5,'#0a0806');R(sx-6,top-3,RP(12*clamp(e.hp/mh,0,1)),1.5,'#c8402e');}}
  return true;
}}

function drawCorpseHD(c,sx,sy){{
  if(!IMG||!IMG.mobs)return false;
  const map={{husk:'husk_dead',glower:'husk_dead',spitter:'husk_dead',bloater:'husk_dead',
    mongrel:'mongrel_dead',stalker:'mongrel_dead',hare:'mongrel_dead',
    stag:'stag_dead',crawler:'crawler_se',bug:'bug_se'}};
  const k=map[c.t];if(!k)return false;
  const m=MOBS_HD_META[k];if(!m)return false;
  const sc=c.t==='hare'?.55:c.t==='bloater'?1.15:c.t==='bug'?.82:1;
  const lw=m[4]*sc,lh=m[5]*sc;
  const mir=((c.v||0)&1)===1;
  ctx.save();
  ctx.translate(RP(sx),RP(sy));
  if(mir)ctx.scale(-1,1);
  if(c.t==='glower'||c.t==='spitter'||c.t==='bloater')ctx.filter='hue-rotate(60deg) brightness(0.95)';
  else if(c.t==='stalker')ctx.filter='brightness(0.55) saturate(0.5)';
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(IMG.mobs,m[0],m[1],m[2],m[3],-lw/2,-lh*m[6],lw,lh);
  ctx.filter='none';
  ctx.restore();
  return true;
}}
"""
with open(os.path.join(ROOT, 'source', 'src', '2ib_mobs_hd.js'), 'w', encoding='utf-8', newline='\n') as f:
    f.write(mobs_js)
print("Wrote 2ha_player_hd.js and 2ib_mobs_hd.js")
