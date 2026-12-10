"""Build ultra-high-detail Clothing Icon atlas (assets/clothing.webp) and
Layered Paper-Doll atlas (assets/doll.webp) for Dustbound v10.106.

Generates:
  - source/art/clothing/qa_icons.png        (visual QA contact sheet of all 45 icons)
  - source/art/clothing/qa_doll.png         (visual QA contact sheet of 8 dressed paper-doll outfits)
  - source/assets_build/clothing.webp       (packed RGBA atlas of all 45 high-res clothing icons)
  - source/assets_build/doll.webp           (packed RGBA atlas of front/back base + fitted paper-doll layers)
  - source/src/2m_clothart.js               (CLOTH_ATLAS, DOLL_ATLAS + high-res paper-doll renderer)
"""
import os, json, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SRC_DIR = os.path.join(HERE, 'src')
CUT_DIR = os.path.join(HERE, 'cut')
ASSETS_BUILD = os.path.join(ROOT, 'source', 'assets_build')
os.makedirs(SRC_DIR, exist_ok=True)
os.makedirs(CUT_DIR, exist_ok=True)
os.makedirs(ASSETS_BUILD, exist_ok=True)

ARTIFACT_DIR = r"C:\Users\PC\.gemini\antigravity\brain\7aafd1a7-3842-4816-8b09-40dbfb75adfa"
RAW_MAP = {
    'survivor_base.jpg': 'survivor_base_v2_1796042379042.jpg',
    'sheet_suits_a.jpg': 'sheet_suits_a_1796042363428.jpg',
    'sheet_suits_b.jpg': 'sheet_suits_b_1796042365659.jpg',
    'sheet_head_cloak.jpg': 'sheet_head_cloak_final_1796042400970.jpg',
    'sheet_gear.jpg': 'sheet_gear_final_1796042403722.jpg',
}
for dst_name, src_name in RAW_MAP.items():
    dst = os.path.join(SRC_DIR, dst_name)
    src = os.path.join(ARTIFACT_DIR, src_name)
    if os.path.exists(src) and not os.path.exists(dst):
        shutil.copy2(src, dst)


def remove_white_bg(rgb_u8, strict_bg_lum=234, sat_thr=24, inner_lum=242, inner_sat=16, min_hole=20):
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
    edge_whiteness = np.clip((lum - 160.0) / 88.0, 0.0, 1.0) * np.clip(1.0 - sat / 40.0, 0.0, 1.0)
    alpha = np.where(edge, np.clip(1.0 - edge_whiteness * 0.88, 0.04, 1.0), alpha)
    alpha = np.where(edge2 & (lum > 215) & (sat < 22), np.clip(1.0 - edge_whiteness * 0.45, 0.3, 1.0), alpha)

    out_rgb = a.copy()
    decont = (edge | edge2) & (alpha < 0.98)
    safe_a = np.maximum(alpha, 0.14)[..., None]
    out_rgb = np.where(decont[..., None], np.clip((a - (1.0 - alpha[..., None]) * 255.0) / safe_a, 0, 255), out_rgb)
    fringe = edge & (lum > 178) & (sat < 32)
    out_rgb = np.where(fringe[..., None], out_rgb * 0.50 + np.array([22, 17, 13], dtype=np.float32) * 0.50, out_rgb)

    rgba = np.zeros((*rgb_u8.shape[:2], 4), dtype=np.uint8)
    rgba[..., :3] = np.clip(out_rgb, 0, 255).astype(np.uint8)
    rgba[..., 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    return rgba, fg


def tight_crop(rgba, pad=2):
    ys, xs = np.nonzero(rgba[..., 3] > 24)
    if not len(ys):
        return Image.fromarray(rgba)
    H, W = rgba.shape[:2]
    y0 = max(0, int(ys.min()) - pad)
    y1 = min(H, int(ys.max()) + 1 + pad)
    x0 = max(0, int(xs.min()) - pad)
    x1 = min(W, int(xs.max()) + 1 + pad)
    return Image.fromarray(rgba[y0:y1, x0:x1])


def strip_bottom_caption(cell_rgb):
    a = cell_rgb.astype(np.float32)
    lum = a.mean(2)
    sat = a.max(2) - a.min(2)
    fg = ~((sat < 24) & (lum > 234))
    H, W = fg.shape
    row_has = fg.sum(axis=1) > 4
    y_start = int(H * 0.68)
    gap_y = None
    run = 0
    for y in range(y_start, H):
        if not row_has[y]:
            run += 1
            if run >= 4:
                gap_y = y
        else:
            if gap_y is not None:
                out = cell_rgb.copy()
                out[gap_y:, :] = 255
                return out
            run = 0
    out = cell_rgb.copy()
    out[int(H * 0.87):, :] = 255
    return out


def find_grid_splits(arr, n_splits, axis):
    """Find true whitespace gutter indices near uniform splits along axis (0=rows, 1=cols)."""
    a = arr.astype(np.float32)
    lum = a.mean(2)
    sat = a.max(2) - a.min(2)
    fg = ~((sat < 24) & (lum > 234))
    proj = fg.sum(axis=1 - axis)
    L = len(proj)
    splits = [0]
    for k in range(1, n_splits):
        est = int(k * L / n_splits)
        lo, hi = max(0, est - int(L * 0.08)), min(L, est + int(L * 0.08))
        best = lo + int(np.argmin(proj[lo:hi]))
        splits.append(best)
    splits.append(L)
    return splits


def strip_captions_and_specks(rgba, has_captions=False):
    """Drop printed caption text bands (top or bottom edges) and tiny specks."""
    H, W = rgba.shape[:2]
    if has_captions:
        # Remove small text-like components sitting near bottom 18% or top 12% of cell
        mask = rgba[..., 3] > 24
        lab, n = nd.label(mask)
        if n > 1:
            sizes = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
            mx = sizes.max()
            slices = nd.find_objects(lab)
            for k, (sz, sl) in enumerate(zip(sizes, slices), 1):
                if sl is None:
                    continue
                y0, y1 = sl[0].start, sl[0].stop
                bh = y1 - y0
                # Printed letters are short (< 11% of cell height) and small (< 6% of main sprite)
                if (bh < H * 0.11 and sz < mx * 0.08) and (y0 < H * 0.15 or y1 > H * 0.82):
                    rgba[lab == k, 3] = 0
                elif sz < mx * 0.015 and sz < 350:
                    rgba[lab == k, 3] = 0
    else:
        lab, n = nd.label(rgba[..., 3] > 24)
        if n > 2:
            sizes = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
            mx = sizes.max()
            for k, sz in enumerate(sizes, 1):
                if sz < mx * 0.015 and sz < 220:
                    rgba[lab == k, 3] = 0
    return rgba


def slice_grid(sheet_name, ids, has_captions=False):
    im = Image.open(os.path.join(SRC_DIR, sheet_name)).convert('RGB')
    arr = np.array(im)
    H, W = arr.shape[:2]
    if has_captions:
        # Uniform grid keeps each caption neatly at the bottom of its own cell
        row_sp = [0, H // 3, (2 * H) // 3, H]
        col_sp = [0, W // 4, W // 2, (3 * W) // 4, W]
    else:
        row_sp = find_grid_splits(arr, 3, axis=0)
        col_sp = find_grid_splits(arr, 4, axis=1)
    out = {}
    for idx, item_id in enumerate(ids):
        if not item_id:
            continue
        r, c = divmod(idx, 4)
        y0, y1 = row_sp[r], row_sp[r + 1]
        x0, x1 = col_sp[c], col_sp[c + 1]
        cell = arr[y0:y1, x0:x1].copy()
        if has_captions:
            cell = strip_bottom_caption(cell)
        inner_l = 249 if item_id in ('bio_scrubs', 'upg_gloves_1', 'flight_jacket') else 242
        rgba, _ = remove_white_bg(cell, inner_lum=inner_l, inner_sat=14, min_hole=18)
        rgba = strip_captions_and_specks(rgba, has_captions=has_captions)
        spr = tight_crop(rgba, pad=2)
        spr.save(os.path.join(CUT_DIR, f'{item_id}.png'))
        out[item_id] = spr
    return out


def fit_square_icon(im, size=144, pad=6):
    w, h = im.size
    avail = size - pad * 2
    sc = min(avail / w, avail / h)
    nw, nh = max(1, int(round(w * sc))), max(1, int(round(h * sc)))
    rs = im.resize((nw, nh), Image.LANCZOS)
    canv = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    canv.alpha_composite(rs, ((size - nw) // 2, (size - nh) // 2))
    return canv


def split_pair(im):
    arr = np.array(im)
    w = arr.shape[1]
    col_sums = (arr[..., 3] > 24).sum(axis=0)
    s0, s1 = int(w * 0.36), int(w * 0.64)
    split_x = s0 + int(np.argmin(col_sums[s0:s1]))
    left = tight_crop(arr[:, :split_x], pad=1)
    right = tight_crop(arr[:, split_x:], pad=1)
    return left, right


def punch_dark_opening(im, cx_f=0.5, cy_f=0.42, rx_f=0.28, ry_f=0.32, lum_thr=46):
    arr = np.array(im).copy()
    H, W = arr.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    dx = (xx - W * cx_f) / max(1.0, W * rx_f)
    dy = (yy - H * cy_f) / max(1.0, H * ry_f)
    in_ell = (dx * dx + dy * dy) <= 1.0
    lum = arr[..., :3].astype(np.float32).mean(2)
    dark = in_ell & (lum < lum_thr) & (arr[..., 3] > 40)
    lab, n = nd.label(dark)
    if n:
        sizes = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
        best = 1 + int(np.argmax(sizes))
        hole = (lab == best)
        ring = nd.binary_dilation(hole, iterations=2) & (~hole)
        arr[hole, 3] = 0
        arr[ring, 3] = (arr[ring, 3] * 0.55).astype(np.uint8)
    return Image.fromarray(arr)


def punch_collar_cavity(im, lum_thr=68):
    """Remove dark interior collar shadow at top-center of front-facing jackets so the survivor's neck sits inside cleanly."""
    arr = np.array(im).copy()
    H, W = arr.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    # Collar interior sits near top-center (x=34..66%, y=0..20%)
    in_col = (yy < H * 0.21) & (xx > W * 0.32) & (xx < W * 0.68)
    lum = arr[..., :3].astype(np.float32).mean(2)
    dark = in_col & (lum < lum_thr) & (arr[..., 3] > 40)
    lab, n = nd.label(dark)
    if n:
        sizes = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
        for k, sz in enumerate(sizes, 1):
            if sz > 120:
                hole = (lab == k)
                eroded = nd.binary_erosion(hole, iterations=1)
                arr[eroded, 3] = 0
                arr[hole & (~eroded), 3] = (arr[hole & (~eroded), 3] * 0.45).astype(np.uint8)
    return Image.fromarray(arr)


def tint_visor_translucent(im):
    arr = np.array(im).copy()
    H, W = arr.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    in_box = (yy > H * 0.36) & (yy < H * 0.84) & (xx > W * 0.18) & (xx < W * 0.82)
    r, g, b = arr[..., 0].astype(np.float32), arr[..., 1].astype(np.float32), arr[..., 2].astype(np.float32)
    visor = in_box & ((b >= r + 3) | ((r < 42) & (g < 48) & (b < 68))) & (arr[..., 3] > 100)
    arr[visor, 3] = 160
    return Image.fromarray(arr)


def resize_fit(im, tw, th):
    return im.resize((max(1, int(round(tw))), max(1, int(round(th)))), Image.LANCZOS)


# 1) Segment all 4 sheets cleanly using true gutter splits
SUITS_A_IDS = [
    'upg_armor_0', 'upg_armor_1', 'upg_armor_2', 'upg_armor_3',
    'upg_armor_4', 'hazmat_suit', 'stalker_coat', 'lineman_suit',
    'carapace_rig', 'flak_vest', 'scav_overalls', 'firefighter_coat'
]
SUITS_B_IDS = [
    'ranger_jacket', 'bio_scrubs', 'riot_pads', 'flight_jacket',
    'upg_boots_0', 'upg_boots_1', 'upg_boots_2', 'upg_boots_3',
    'marsh_waders', 'silent_treads', 'steel_boots', None
]
HEAD_CLOAK_IDS = [
    'upg_head_1', 'upg_head_2', 'upg_head_3', 'upg_head_4',
    'upg_mask_1', 'upg_mask_2', 'upg_mask_3', 'upg_cloak_1',
    'upg_cloak_2', 'upg_cloak_3', 'upg_gloves_1', 'upg_gloves_2'
]
GEAR_IDS = [
    'upg_gloves_3', 'upg_gloves_4', 'upg_belt_1', 'upg_belt_2',
    'upg_belt_3', 'upg_pack_0', 'upg_pack_1', 'upg_pack_2',
    'upg_pack_3', 'upg_pack_4', '_straps_leather', '_straps_tact'
]

sprites = {}
sprites.update(slice_grid('sheet_suits_a.jpg', SUITS_A_IDS, has_captions=False))
sprites.update(slice_grid('sheet_suits_b.jpg', SUITS_B_IDS, has_captions=False))
sprites.update(slice_grid('sheet_head_cloak.jpg', HEAD_CLOAK_IDS, has_captions=True))
sprites.update(slice_grid('sheet_gear.jpg', GEAR_IDS, has_captions=False))

# 2) Build Front & Back Base Survivor (exact 320x580 canvas)
DOLL_W, DOLL_H = 320, 580
base_raw = Image.open(os.path.join(SRC_DIR, 'survivor_base.jpg')).convert('RGB')
ba = np.array(base_raw)
BH, BW = ba.shape[:2]
front_rgba, _ = remove_white_bg(ba[:, :BW // 2], inner_lum=244, inner_sat=14, min_hole=24)
back_rgba, _ = remove_white_bg(ba[:, BW // 2:], inner_lum=244, inner_sat=14, min_hole=24)


def normalize_doll(rgba, target_h=540, foot_y=564):
    spr = tight_crop(rgba, pad=2)
    w, h = spr.size
    sc = target_h / h
    nw, nh = int(round(w * sc)), int(round(h * sc))
    rs = spr.resize((nw, nh), Image.LANCZOS)
    canv = Image.new('RGBA', (DOLL_W, DOLL_H), (0, 0, 0, 0))
    x0 = (DOLL_W - nw) // 2
    y0 = foot_y - nh
    canv.alpha_composite(rs, (x0, y0))
    return canv


from weather_survivor_face import weather_survivor_face, defringe_hair_halo
doll_front = weather_survivor_face(normalize_doll(front_rgba))
doll_back = defringe_hair_halo(normalize_doll(back_rgba))

# 3) Prepare fitted Paper-Doll layer sprites + exact placement coordinates (x, y) in 320x580 space!
# Survivor front landmarks (cx=158):
#   Head: y=26..106, eyes=83, chin=105, neck=112..126
#   Shoulders: y=132..148 (x=86..231), Chest: x=75..243, Waist: y=248 (torso x=102..216)
#   Wrists: y=282 (L x=63, R x=253), Hands: y=282..340 (L x=49..78, R x=238..267)
#   Shins/Feet: y=440..564 (L x=90..148, R x=170..227)
CX = 158
DOLL_LAYERS = {}  # key -> (PIL.Image, draw_x, draw_y)

DOLL_LAYERS['base_front'] = (doll_front, 0, 0)
DOLL_LAYERS['base_back'] = (doll_back, 0, 0)

from make_doll_backs import (
    make_suit_back, make_cloak_back, make_gloves_back, make_boots_back, build_trousers_layers
)

# --- LEGS / TROUSERS (5 tiers, front + back + icons) ---
legs_layers, legs_icons = build_trousers_layers(doll_front, doll_back)
sprites.update(legs_icons)
for lk, lv in legs_layers.items():
    # Tier 0 is already drawn on base_front / base_back, so only pack tiers 1..4 into doll.webp
    if not lk.startswith('legs_0'):
        DOLL_LAYERS[lk] = lv

# --- SUITS (16 items: upg_armor_0..4 + 11 specialized/rare suits, front + back) ---
# Fitted cleanly up over shoulder tops (y_top ~ 98..104) so base henley shoulders never peek above!
SUIT_SPEC = {
    # id: (w, h, y_top, punch_collar)
    'upg_armor_0':      (226, 186, 108, 118),    # ragged short-sleeve tunic (punch warm-brown inner collar)
    'upg_armor_1':      (236, 196,  98, True),   # Padded Jacket
    'upg_armor_2':      (240, 206,  98, True),   # Hide Coat
    'upg_armor_3':      (238, 194, 100, True),   # Chitin Plate
    'upg_armor_4':      (242, 198,  98, True),   # Warlord Rig
    'hazmat_suit':      (236, 198,  98, True),   # CBRN Hazmat Suit
    'stalker_coat':     (240, 214,  96, True),   # Ash-Skin Coat
    'lineman_suit':     (238, 202,  98, True),   # Lineman Suit
    'carapace_rig':     (244, 206,  98, True),   # Carapace Rig
    'flak_vest':        (238, 196, 100, True),   # Militia Flak Vest
    'scav_overalls':    (234, 204, 102, False),  # Scavenger's Overalls
    'firefighter_coat': (240, 206,  96, True),   # Firefighter Turnout Coat
    'ranger_jacket':    (238, 204,  98, True),   # Park Ranger Jacket
    'bio_scrubs':       (236, 214, 100, False),  # Surgical Bio-Coat
    'riot_pads':        (240, 200,  98, True),   # Police Riot Pads
    'flight_jacket':    (238, 198,  96, True),   # Pilot's Flight Jacket
}
for sid, (sw, sh, sy, pc) in SUIT_SPEC.items():
    im = sprites[sid]
    if pc:
        im = punch_collar_cavity(im, lum_thr=pc if isinstance(pc, int) and pc > 1 else 68)
    fit = resize_fit(im, sw, sh)
    DOLL_LAYERS['suit_' + sid] = (fit, CX - sw // 2, sy)
    DOLL_LAYERS['suit_' + sid + '_back'] = (make_suit_back(sid, fit), CX - sw // 2, sy)

# --- OUTERWEAR / CLOAKS (3 items, front + back) ---
CLOAK_SPEC = {
    'upg_cloak_1': (232, 178,  98, True),   # Tarp Poncho draping over shoulders
    'upg_cloak_2': (248, 232,  96, True),   # Waxed Duster long coat
    'upg_cloak_3': (240, 208,  98, True),   # Ash Ghillie Cape
}
for cid, (cw, ch, cy, pc) in CLOAK_SPEC.items():
    im = sprites[cid]
    if pc:
        im = punch_collar_cavity(im)
    fit = resize_fit(im, cw, ch)
    DOLL_LAYERS['cloak_' + cid] = (fit, CX - cw // 2, cy)
    DOLL_LAYERS['cloak_' + cid + '_back'] = (make_cloak_back(cid, fit), CX - cw // 2, cy)

# --- HEADGEAR (4 items, front + back views) ---
# Head box on doll_front / doll_back: top y=26, eyes y=83, chin y=105, width ~62 centered at CX=158
from make_head_back import build_all_head_backs
head_backs = build_all_head_backs(sprites)

head1 = resize_fit(sprites['upg_head_1'], 72, 54)
DOLL_LAYERS['head_1'] = (head1, CX - 36, 20)
head1_b = resize_fit(head_backs['upg_head_1_back'], 72, 42)
DOLL_LAYERS['head_1_back'] = (head1_b, CX - 36, 20)

head2 = resize_fit(sprites['upg_head_2'], 76, 60)
DOLL_LAYERS['head_2'] = (head2, CX - 38, 18)
head2_b = resize_fit(head_backs['upg_head_2_back'], 76, 52)
DOLL_LAYERS['head_2_back'] = (head2_b, CX - 38, 18)

head3 = resize_fit(tint_visor_translucent(sprites['upg_head_3']), 78, 86)
DOLL_LAYERS['head_3'] = (head3, CX - 39, 19)
head3_b = resize_fit(head_backs['upg_head_3_back'], 78, 76)
DOLL_LAYERS['head_3_back'] = (head3_b, CX - 39, 19)

head4 = resize_fit(punch_dark_opening(sprites['upg_head_4'], cx_f=0.5, cy_f=0.45, rx_f=0.25, ry_f=0.30, lum_thr=40), 102, 114)
DOLL_LAYERS['head_4'] = (head4, CX - 51, 20)
head4_b = resize_fit(head_backs['upg_head_4_back'], 102, 114)
DOLL_LAYERS['head_4_back'] = (head4_b, CX - 51, 20)

# --- MASKS (3 items) ---
mask1 = resize_fit(sprites['upg_mask_1'], 56, 52)
DOLL_LAYERS['mask_1'] = (mask1, CX - 28, 76)

mask2 = resize_fit(sprites['upg_mask_2'], 64, 48)
DOLL_LAYERS['mask_2'] = (mask2, CX - 32, 72)

mask3 = resize_fit(sprites['upg_mask_3'], 70, 68)
DOLL_LAYERS['mask_3'] = (mask3, CX - 35, 58)

# --- GLOVES (4 pairs -> split & placed on exact left & right wrists/hands!) ---
# Hands on doll_front: L x=49..78 (cx=63), R x=238..267 (cx=253), wrists y=278, fingertips y=340
GLOVE_SPEC = {
    'upg_gloves_1': (36, 46, 276),   # Cloth Hand Wraps
    'upg_gloves_2': (40, 62, 276),   # Hide Work Gloves
    'upg_gloves_3': (46, 90, 250),   # Chitin Vambraces (tall armored cuffs up forearm!)
    'upg_gloves_4': (46, 86, 254),   # Welder's Gauntlets (tall gauntlets!)
}
for gid, (gw, gh, gy) in GLOVE_SPEC.items():
    gl_l, gl_r = split_pair(sprites[gid])
    fit_l, fit_r = resize_fit(gl_l, gw, gh), resize_fit(gl_r, gw, gh)
    DOLL_LAYERS[gid + '_L'] = (fit_l, 62 - gw // 2, gy)
    DOLL_LAYERS[gid + '_R'] = (fit_r, 255 - gw // 2, gy)
    b_l, b_r = make_gloves_back(gid, fit_l, fit_r)
    DOLL_LAYERS[gid + '_L_back'] = (b_l, 62 - gw // 2, gy)
    DOLL_LAYERS[gid + '_R_back'] = (b_r, 255 - gw // 2, gy)

# --- BELTS (3 items) ---
# Waist on doll_front: y=242..268, torso width ~116 (x=100..216)
belt1 = resize_fit(sprites['upg_belt_1'], 128, 78)
DOLL_LAYERS['belt_1'] = (belt1, CX - 64, 232)

belt2 = resize_fit(sprites['upg_belt_2'], 136, 56)
DOLL_LAYERS['belt_2'] = (belt2, CX - 68, 234)

belt3 = resize_fit(sprites['upg_belt_3'], 138, 148)
DOLL_LAYERS['belt_3'] = (belt3, CX - 69, 134)

# --- BOOTS (7 pairs -> split & placed on exact left & right shins/ankles/feet!) ---
# Feet on doll_front: L x=90..148 (cx=120), R x=170..227 (cx=198), foot sole y=566
BOOT_SPEC = {
    'upg_boots_0':   (74, 66, 567),
    'upg_boots_1':   (72, 84, 567),
    'upg_boots_2':   (72, 98, 567),
    'upg_boots_3':   (74, 104, 567),
    'marsh_waders':  (72, 126, 567),
    'silent_treads': (72, 86, 567),
    'steel_boots':   (72, 84, 567),
}
for bid, (bw, bh, by_bot) in BOOT_SPEC.items():
    bt_l, bt_r = split_pair(sprites[bid])
    fit_l, fit_r = resize_fit(bt_l, bw, bh), resize_fit(bt_r, bw, bh)
    DOLL_LAYERS['boot_' + bid + '_L'] = (fit_l, 118 - bw // 2, by_bot - bh)
    DOLL_LAYERS['boot_' + bid + '_R'] = (fit_r, 199 - bw // 2, by_bot - bh)
    b_l, b_r = make_boots_back(bid, fit_l, fit_r)
    DOLL_LAYERS['boot_' + bid + '_L_back'] = (b_l, 121 - bw // 2, by_bot - bh)
    DOLL_LAYERS['boot_' + bid + '_R_back'] = (b_r, 198 - bw // 2, by_bot - bh)

# --- BACKPACKS (back view full packs + front peek silhouette + front shoulder straps!) ---
PACK_BACK_SPEC = {
    'upg_pack_0': (112, 114, 152),   # Satchel
    'upg_pack_1': (122, 142, 136),   # Patched Pack
    'upg_pack_2': (136, 156, 124),   # Hide Rucksack + bedroll
    'upg_pack_3': (138, 174, 114),   # Frame Pack
    'upg_pack_4': (144, 174, 116),   # Military Pack
}
for pid, (pw, ph, py) in PACK_BACK_SPEC.items():
    DOLL_LAYERS['pack_' + pid] = (resize_fit(sprites[pid], pw, ph), CX - pw // 2, py)

# Front straps (snug over shoulder tops so chest detail stays readable)
DOLL_LAYERS['straps_leather'] = (resize_fit(sprites['_straps_leather'], 114, 122), CX - 57, 112)
DOLL_LAYERS['straps_tact'] = (resize_fit(sprites['_straps_tact'], 118, 124), CX - 59, 110)

# 4) Build QA Contact Sheet of 50 Icons (45 + 5 trousers tiers!)
LEGS_IDS = ['upg_legs_0', 'upg_legs_1', 'upg_legs_2', 'upg_legs_3', 'upg_legs_4']
ICON_IDS = [k for k in (SUITS_A_IDS + SUITS_B_IDS + HEAD_CLOAK_IDS + GEAR_IDS + LEGS_IDS) if k and not k.startswith('_')]
qa_cols = 10
qa_rows = (len(ICON_IDS) + qa_cols - 1) // qa_cols
CELL = 112
qa_ic = Image.new('RGBA', (qa_cols * CELL, qa_rows * CELL), (20, 18, 16, 255))
qd = ImageDraw.Draw(qa_ic)
for i, k in enumerate(ICON_IDS):
    r, c = divmod(i, qa_cols)
    x, y = c * CELL, r * CELL
    qd.rectangle([x + 2, y + 2, x + CELL - 3, y + CELL - 3], fill=(14, 13, 12, 255), outline=(65, 58, 48, 255))
    ic = fit_square_icon(sprites[k], size=CELL - 18, pad=4)
    qa_ic.alpha_composite(ic, (x + 9, y + 4))
    qd.text((x + 6, y + CELL - 14), k[:14], fill=(220, 210, 190, 255))
qa_ic.save(os.path.join(HERE, 'qa_icons.png'))


# 5) Render QA Contact Sheet of 8 Dressed Paper-Doll Outfits (6 Front + 2 Back) so we can visually inspect fit!
def compose_doll(cfg, back=False):
    canv = Image.new('RGBA', (DOLL_W, DOLL_H), (0, 0, 0, 0))
    def put(k):
        if k in DOLL_LAYERS:
            im, x, y = DOLL_LAYERS[k]
            canv.alpha_composite(im, (x, y))
    if not back:
        # Pack peeking behind shoulders
        if cfg.get('pack', 0) >= 2:
            put('pack_upg_pack_' + str(cfg['pack']))
        put('base_front')
        if cfg.get('legs', 0) > 0:
            put('legs_' + str(cfg['legs']))
        bk = cfg.get('boot', 'upg_boots_0')
        put('boot_' + bk + '_L'); put('boot_' + bk + '_R')
        sk = cfg.get('suit', 'upg_armor_0')
        if sk:
            put('suit_' + sk)
        if cfg.get('cloak', 0) > 0:
            put('cloak_upg_cloak_' + str(cfg['cloak']))
        if cfg.get('belt', 0) > 0:
            put('belt_' + str(cfg['belt']))
        if cfg.get('pack', 0) >= 1:
            put('straps_tact' if cfg['pack'] >= 3 else 'straps_leather')
        if cfg.get('gloves', 0) > 0:
            put('upg_gloves_' + str(cfg['gloves']) + '_L')
            put('upg_gloves_' + str(cfg['gloves']) + '_R')
        if cfg.get('mask', 0) > 0:
            put('mask_' + str(cfg['mask']))
        if cfg.get('head', 0) > 0:
            put('head_' + str(cfg['head']))
    else:
        put('base_back')
        if cfg.get('legs', 0) > 0:
            put('legs_' + str(cfg['legs']) + '_back')
        bk = cfg.get('boot', 'upg_boots_0')
        put('boot_' + bk + '_L_back'); put('boot_' + bk + '_R_back')
        sk = cfg.get('suit', 'upg_armor_0')
        if sk:
            put('suit_' + sk + '_back')
        if cfg.get('cloak', 0) > 0:
            put('cloak_upg_cloak_' + str(cfg['cloak']) + '_back')
        if cfg.get('gloves', 0) > 0:
            put('upg_gloves_' + str(cfg['gloves']) + '_L_back')
            put('upg_gloves_' + str(cfg['gloves']) + '_R_back')
        if cfg.get('head', 0) > 0:
            put('head_' + str(cfg['head']) + '_back')
        put('pack_upg_pack_' + str(cfg.get('pack', 0)))
    return canv


QA_OUTFITS = [
    ('Starter+L0',   dict(suit=None, boot='upg_boots_0', legs=0, head=0, mask=0, cloak=0, gloves=0, belt=0, pack=0), False),
    ('Fire+L1',      dict(suit='firefighter_coat', boot='steel_boots', legs=1, head=2, mask=2, cloak=0, gloves=4, belt=2, pack=2), False),
    ('Warlord+L3',   dict(suit='upg_armor_4', boot='upg_boots_3', legs=3, head=3, mask=3, cloak=0, gloves=3, belt=3, pack=4), False),
    ('Hazmat+L4',    dict(suit='hazmat_suit', boot='marsh_waders', legs=4, head=4, mask=3, cloak=0, gloves=4, belt=1, pack=3), False),
    ('Back Cap+L2',  dict(suit='ranger_jacket', boot='silent_treads', legs=2, head=1, mask=0, cloak=2, gloves=2, belt=0, pack=2), True),
    ('Back Fire+L1', dict(suit='firefighter_coat', boot='steel_boots', legs=1, head=2, mask=0, cloak=0, gloves=4, belt=0, pack=0), True),
    ('Back Riot+L4', dict(suit='riot_pads', boot='steel_boots', legs=4, head=3, mask=0, cloak=0, gloves=4, belt=0, pack=0), True),
    ('Back Hood+L3', dict(suit='upg_armor_4', boot='upg_boots_2', legs=3, head=4, mask=0, cloak=0, gloves=3, belt=0, pack=2), True),
]
qa_d = Image.new('RGBA', (4 * 260, 2 * 440), (14, 13, 12, 255))
qdd = ImageDraw.Draw(qa_d)
for i, (label, cfg, bk) in enumerate(QA_OUTFITS):
    r, c = divmod(i, 4)
    ox, oy = c * 260, r * 440
    qdd.rectangle([ox + 4, oy + 4, ox + 255, oy + 435], fill=(18, 16, 14, 255), outline=(65, 58, 48, 255))
    comp = compose_doll(cfg, back=bk).resize((230, 416), Image.LANCZOS)
    qa_d.alpha_composite(comp, (ox + 15, oy + 6))
    qdd.text((ox + 12, oy + 420), label, fill=(235, 224, 198, 255))
qa_d.save(os.path.join(HERE, 'qa_doll.png'))
print("Saved qa_icons.png and qa_doll.png")


# 6) Pack assets/clothing.webp (all 50 icons at 144x144 in a 10x5 grid -> 1440x720)
IC_SZ = 144
IC_COLS = 10
IC_ROWS = (len(ICON_IDS) + IC_COLS - 1) // IC_COLS
cloth_atlas = Image.new('RGBA', (IC_COLS * IC_SZ, IC_ROWS * IC_SZ), (0, 0, 0, 0))
cloth_meta = {}
for i, k in enumerate(ICON_IDS):
    r, c = divmod(i, IC_COLS)
    x, y = c * IC_SZ, r * IC_SZ
    cloth_atlas.alpha_composite(fit_square_icon(sprites[k], size=IC_SZ, pad=6), (x, y))
    cloth_meta[k] = [x, y, IC_SZ, IC_SZ]
cloth_path = os.path.join(ASSETS_BUILD, 'clothing.webp')
cloth_atlas.save(cloth_path, 'WEBP', quality=90, method=6)
print(f"Packed {cloth_path} ({cloth_atlas.size}, {os.path.getsize(cloth_path)//1024} KB)")


# 7) Shelf-pack assets/doll.webp (tightly cropped RGBA layers + anchor offsets in 320x580 space!)
def shelf_pack(entries, max_w=2048, pad=4):
    """entries: list of (key, PIL.Image, ax, ay). Tightly crops each image while adjusting (ax, ay)."""
    items = []
    for k, im, ax, ay in entries:
        arr = np.array(im)
        ys, xs = np.nonzero(arr[..., 3] > 8)
        if not len(ys):
            continue
        x0, x1 = int(xs.min()), int(xs.max()) + 1
        y0, y1 = int(ys.min()), int(ys.max()) + 1
        crop = Image.fromarray(arr[y0:y1, x0:x1])
        items.append((k, crop, ax + x0, ay + y0))
    # Sort tallest first for tight shelf packing
    items.sort(key=lambda t: (-t[1].height, -t[1].width))
    x, y, row_h = pad, pad, 0
    placed = []
    used_w = 0
    for k, crop, dx, dy in items:
        w, h = crop.size
        if x + w + pad > max_w:
            x = pad
            y += row_h + pad
            row_h = 0
        placed.append((k, crop, x, y, w, h, dx, dy))
        used_w = max(used_w, x + w + pad)
        x += w + pad
        row_h = max(row_h, h)
    total_h = y + row_h + pad
    atlas = Image.new('RGBA', (used_w, total_h), (0, 0, 0, 0))
    meta = {}
    for k, crop, px, py, w, h, dx, dy in placed:
        atlas.alpha_composite(crop, (px, py))
        meta[k] = [px, py, w, h, dx, dy]
    return atlas, meta


doll_entries = [(k, im, ax, ay) for k, (im, ax, ay) in DOLL_LAYERS.items()]
doll_atlas, doll_meta = shelf_pack(doll_entries, max_w=2048, pad=4)
doll_path = os.path.join(ASSETS_BUILD, 'doll.webp')
doll_atlas.save(doll_path, 'WEBP', quality=90, method=6)
print(f"Packed {doll_path} ({doll_atlas.size}, {os.path.getsize(doll_path)//1024} KB)")

# 8) Write source/src/2m_clothart.js (loaded after 2m_itemicons.js and 4g_icons.js — actually put in 4ga_clothart.js!)
js_path = os.path.join(ROOT, 'source', 'src', '4ga_clothart.js')
js_code = f"""// ================= v10.106 HIGH-DETAIL CLOTHING ICONS & LAYERED PAPER-DOLL =================
// Generated by source/art/clothing/build_clothing_atlas.py
const CLOTH_META={json.dumps(cloth_meta, separators=(',', ':'))};
const DOLL_META={json.dumps(doll_meta, separators=(',', ':'))};
const DOLL_CW={DOLL_W},DOLL_CH={DOLL_H};

function applyClothingIcons(){{
  if(!IMG||!IMG.clothing)return;
  for(const id in CLOTH_META){{
    const m=CLOTH_META[id];
    const c=document.createElement('canvas');c.width=m[2];c.height=m[3];
    const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(IMG.clothing,m[0],m[1],m[2],m[3],0,0,m[2],m[3]);
    Object.defineProperty(ICON,id,{{configurable:true,writable:true,value:c}});
  }}
}}

const _HDDOLL_CACHE=new Map();
function drawHighResDoll(targetCtx,x,y,w,h,back,ov){{
  if(!IMG||!IMG.doll)return false;
  const eqo=typeof rigEqObj==='function'?rigEqObj(ov):{{armor:0,mask:0,pack:1,cloak:0,head:0,gloves:0,belt:0,legs:0,suit:'',boot:'',hlOn:0}};
  const legsLv=(ov&&ov.legs!==undefined)?ov.legs:(eqo.legs!==undefined?eqo.legs:(typeof wornTier==='function'?wornTier('legs'):0));
  const su=(ov&&ov.suitSlot!==undefined)?ov.suitSlot:(typeof equippedSuit==='function'?equippedSuit():null);
  const bt=(ov&&ov.bootSlot!==undefined)?ov.bootSlot:(typeof equippedBoots==='function'?equippedBoots():null);
  const suitKey=su?su.id:('upg_armor_'+eqo.armor);
  const bootKey=bt?bt.id:('upg_boots_'+(ov&&ov.boots!==undefined?ov.boots:(typeof wornTier==='function'?wornTier('boots'):0)));
  const packLv=Math.max(0,(eqo.pack||1)-1);
  const key=(back?'B':'F')+'|'+suitKey+'|'+bootKey+'|'+legsLv+'|'+eqo.head+'|'+eqo.mask+'|'+eqo.cloak+'|'+eqo.gloves+'|'+eqo.belt+'|'+packLv+'|'+eqo.hlOn;
  let c=_HDDOLL_CACHE.get(key);
  if(!c){{
    if(_HDDOLL_CACHE.size>48)_HDDOLL_CACHE.clear();
    c=document.createElement('canvas');c.width=DOLL_CW;c.height=DOLL_CH;
    const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    const put=k=>{{const m=DOLL_META[k];if(m)g.drawImage(IMG.doll,m[0],m[1],m[2],m[3],m[4],m[5],m[2],m[3]);}};
    const putB=k=>put(DOLL_META[k+'_back']?(k+'_back'):k);
    if(!back){{
      if(packLv>=2)put('pack_upg_pack_'+packLv);
      put('base_front');
      if(legsLv>0)put('legs_'+legsLv);
      put('boot_'+bootKey+'_L');put('boot_'+bootKey+'_R');
      if(suitKey)put('suit_'+suitKey);
      if(eqo.cloak>0)put('cloak_upg_cloak_'+eqo.cloak);
      if(eqo.belt>0)put('belt_'+eqo.belt);
      if(packLv>=1)put(packLv>=3?'straps_tact':'straps_leather');
      if(eqo.gloves>0){{put('upg_gloves_'+eqo.gloves+'_L');put('upg_gloves_'+eqo.gloves+'_R');}}
      if(eqo.mask>0)put('mask_'+eqo.mask);
      if(eqo.head>0)put('head_'+eqo.head);
      if(eqo.head===2&&eqo.hlOn){{
        const gr=g.createRadialGradient(158,48,2,158,48,34);
        gr.addColorStop(0,'rgba(220,250,255,0.85)');gr.addColorStop(.35,'rgba(140,224,255,0.34)');gr.addColorStop(1,'rgba(140,224,255,0)');
        g.fillStyle=gr;g.beginPath();g.arc(158,48,34,0,7);g.fill();
      }}
    }}else{{
      put('base_back');
      if(legsLv>0)putB('legs_'+legsLv);
      putB('boot_'+bootKey+'_L');putB('boot_'+bootKey+'_R');
      if(suitKey)putB('suit_'+suitKey);
      if(eqo.cloak>0)putB('cloak_upg_cloak_'+eqo.cloak);
      if(eqo.gloves>0){{putB('upg_gloves_'+eqo.gloves+'_L');putB('upg_gloves_'+eqo.gloves+'_R');}}
      if(eqo.head>0)putB('head_'+eqo.head);
      put('pack_upg_pack_'+packLv);
    }}
    _HDDOLL_CACHE.set(key,c);
  }}
  const sm=targetCtx.imageSmoothingEnabled;
  targetCtx.imageSmoothingEnabled=true;targetCtx.imageSmoothingQuality='high';
  targetCtx.drawImage(c,x,y,w,h);
  targetCtx.imageSmoothingEnabled=sm;
  return true;
}}
"""
with open(js_path, 'w', encoding='utf-8', newline='\n') as f:
    f.write(js_code)
print(f"Wrote {js_path} ({os.path.getsize(js_path)//1024} KB)")
