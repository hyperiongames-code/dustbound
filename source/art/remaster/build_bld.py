"""Build the remastered high-resolution Dustbound building atlas (assets/bld.webp)
and metadata file (source/src/2zb_bldmeta.js) from source/art/remaster/cut/.

Resolution upgrades over v10.84-v10.89:
- Walls: 224 px tall (was 128 px) — 9 rich materials (4 clapboard paints, brick, stucco, concrete, cinder block, corrugated steel)
- Windows: 160 px tall (was 96 px) — building-type specific (shuttered house, boarded, awning storefront, barred storefront, industrial, bunker slit)
- Doors: 180 px tall (was 100 px) — wood (teal Z-brace, weathered brown), rusted industrial steel, bunker blast door
- Facade accents: window AC unit, electrical breaker box + conduit, louver exhaust vent, rainwater downspout, store/repair signs
- Sloped & flat roofs: FULL 260x132 diamonds (sloped roofs doubled from 130x66!), 3 sloped materials (shingles, rusted teal corrugated, terracotta tile) + flat tar/metal/bunker
- Painted chimneys (brick + stovepipe) & 8 high-res rooftop props (RES=6)
- 8 crisp 260x132 interior floor diamonds (wood planks, cracked plaster, checker tile, clinic green tile, carpet, oil-stained garage, metal grate, bunker steel plate)
- High-res ruins & farm water tower (RES=6)
"""
import os, json
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageOps, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
CUT = os.path.join(HERE, 'cut')
SRC_ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT_BUILD = os.path.join(SRC_ROOT, 'assets_build')
os.makedirs(OUT_BUILD, exist_ok=True)

OL = np.array([23, 17, 12], dtype=np.float32)


def tone(im, sat=0.92, bright=0.98):
    """Unify color tone and warm espresso ink outlines (#17110c) across all building assets."""
    im = im.convert('RGBA')
    a = np.array(im, dtype=np.float32)
    rgb = a[..., :3]
    lum = rgb.mean(2, keepdims=True)
    rgb = rgb * sat + lum * (1.0 - sat)
    rgb = rgb * bright
    dark = np.clip((52.0 - lum) / 36.0, 0.0, 1.0)
    a[..., :3] = np.clip(rgb * (1.0 - dark) + OL * dark, 0, 255)
    return Image.fromarray(a.astype(np.uint8))


def cut(name):
    return tone(Image.open(os.path.join(CUT, f'{name}.png')))


def shift_tone(im, mul, sat=1.0, flip=False):
    if flip:
        im = ImageOps.mirror(im)
    a = np.array(im.convert('RGBA'), dtype=np.float32)
    rgb = a[..., :3]
    if sat != 1.0:
        g = rgb.mean(2, keepdims=True)
        rgb = g + (rgb - g) * sat
    rgb = rgb * np.array(mul, dtype=np.float32)
    a[..., :3] = np.clip(rgb, 0, 255)
    return Image.fromarray(a.astype(np.uint8))


def corners_top(im):
    """Find Top, Left, Right corners of an isometric tile's TOP face."""
    al = np.array(im)[..., 3] > 128
    ys, xs = np.nonzero(al)
    ty = int(ys.min())
    tx = float(xs[ys == ty].mean())
    lx = int(xs.min())
    ly = float(ys[xs == lx].min())
    rx = int(xs.max())
    ry = float(ys[xs == rx].min())
    return (tx, ty), (lx, ly), (rx, ry)


DW, DH = 260, 132


def warp_diamond(src, T, L, R, inset=0.0):
    """Affine-warp a parallelogram defined by (T, L, R) onto a crisp 260x132 isometric diamond."""
    T, L, R = [np.array(p, float) for p in (T, L, R)]
    if inset:
        C = (L + R) / 2.0
        T = T + (C - T) * inset
        L = L + (C - L) * inset
        R = R + (C - R) * inset
    D = np.array([[DW / 2, 0, 1], [0, DH / 2, 1], [DW, DH / 2, 1]], float)
    S = np.array([T, L, R])
    cx = np.linalg.solve(D, S[:, 0])
    cy = np.linalg.solve(D, S[:, 1])
    out = src.transform((DW, DH), Image.AFFINE, (*cx, *cy), resample=Image.BICUBIC)
    m = Image.new('L', (DW, DH), 0)
    ImageDraw.Draw(m).polygon([(DW / 2, 0), (DW, DH / 2), (DW / 2, DH), (0, DH / 2)], fill=255)
    out.putalpha(m)
    return out


def hfit(im, h):
    w = max(1, round(im.width * h / im.height))
    return im.resize((w, h), Image.LANCZOS)


def trim_wall(im, h=224, border=5):
    """Trim dark outer frame from rectangular front-elevation wall strips so tiles join cleanly."""
    w, hh = im.size
    im = im.crop((border, border, w - border, hh - border))
    # Subtle sharpen to keep hand-inked lines razor crisp
    out = hfit(im, h)
    rgb = out.convert('RGB').filter(ImageFilter.UnsharpMask(radius=0.8, percent=45, threshold=2))
    out = rgb.convert('RGBA')
    return out


def extract_old_signs():
    """Extract GENERAL STORES & REPAIR decals from original source/art/buildings/src_14.jpg."""
    from scipy import ndimage as nd
    from segment import remove_white_bg
    p14 = os.path.join(SRC_ROOT, 'art', 'buildings', 'src_14.jpg')
    if not os.path.isfile(p14):
        return None, None
    a = np.array(Image.open(p14).convert('RGB'))
    H, W = a.shape[:2]
    # Bottom-right quadrant contains GENERAL STORES and REPAIR signs
    sub = a[int(H * 0.72):, int(W * 0.72):]
    rgba, fg, _ = remove_white_bg(sub, min_hole=80)
    lab, n = nd.label(nd.binary_dilation(fg, iterations=2))
    objs = nd.find_objects(lab)
    found = []
    for k, s in enumerate(objs, 1):
        if s is None:
            continue
        hh, ww = s[0].stop - s[0].start, s[1].stop - s[1].start
        if hh * ww < 6000:
            continue
        found.append((s[1].start, k, s))
    found.sort()
    res = []
    for _, k, s in found[:2]:
        cm = (lab[s] == k)
        c = rgba[s].copy()
        c[..., 3] = np.where(cm, c[..., 3], 0)
        res.append(tone(Image.fromarray(c)))
    return (res[0] if len(res) > 0 else None), (res[1] if len(res) > 1 else None)


def main():
    sprites = {}

    # ---- 1. WALL STRIPS (224 px height — almost 2x previous 128 px!) ----
    # Wood clapboard (4 distinct weathered paint styles!)
    sprites['W_wood0'] = trim_wall(cut('bld_walls_a_0'), 224, border=6)  # cream/whitewash
    sprites['W_wood1'] = trim_wall(cut('bld_walls_a_1'), 224, border=6)  # barn red
    sprites['W_wood2'] = trim_wall(cut('bld_walls_a_2'), 224, border=6)  # faded sage green
    sprites['W_wood3'] = trim_wall(cut('bld_walls_b_0'), 224, border=6)  # raw weathered timber
    # Brick masonry (2 variants)
    brk = trim_wall(cut('bld_walls_a_3'), 224, border=6)
    sprites['W_brick0'] = brk
    sprites['W_brick1'] = shift_tone(brk, (0.92, 0.88, 0.86), sat=0.82, flip=True)
    # Commercial stucco / plaster over brick (2 variants)
    stuc = trim_wall(cut('bld_walls_a_4'), 224, border=6)
    sprites['W_stucco0'] = stuc
    sprites['W_stucco1'] = shift_tone(stuc, (0.94, 0.96, 0.98), sat=0.72, flip=True)
    # Reinforced poured concrete (2 variants)
    conc = trim_wall(cut('bld_walls_a_5'), 224, border=6)
    sprites['W_conc0'] = conc
    sprites['W_conc1'] = shift_tone(conc, (0.92, 0.90, 0.88), sat=0.85, flip=True)
    # Cinder block masonry (2 variants)
    blk = trim_wall(cut('bld_walls_b_1'), 224, border=6)
    sprites['W_block0'] = blk
    sprites['W_block1'] = shift_tone(blk, (0.90, 0.88, 0.85), sat=0.85, flip=True)
    # Patched rusty corrugated steel (4 variants: peeling teal + warm rusted iron shifts)
    corr = trim_wall(cut('bld_walls_b_2'), 224, border=6)
    sprites['W_corr0'] = corr
    sprites['W_corr1'] = shift_tone(corr, (1.06, 0.88, 0.74), sat=0.80, flip=True)  # warm rust brown
    sprites['W_corr2'] = shift_tone(corr, (0.86, 0.84, 0.82), sat=0.45, flip=False) # weathered galvanized grey
    sprites['W_corr3'] = shift_tone(corr, (0.95, 0.92, 0.86), sat=0.90, flip=True)  # faded oxidized teal

    # ---- 2. BUILDING-SPECIFIC WINDOWS (160 px height) ----
    win_map = [
        ('N_house0', 'bld_walls_b_3', 160),  # shuttered broken sash window
        ('N_house1', 'bld_walls_b_4', 160),  # boarded wooden sash window
        ('N_store0', 'bld_walls_b_5', 160),  # shattered storefront display + striped awning
        ('N_store1', 'bld_walls_b_6', 160),  # iron-barred boarded storefront
        ('N_ind0',   'bld_walls_b_7', 160),  # industrial 9-pane steel factory window
        ('N_bunk0',  'bld_walls_b_8', 110),  # reinforced concrete bunker slit
    ]
    for k, src_k, h in win_map:
        sprites[k] = hfit(cut(src_k), h)
    # Also keep legacy N_0..N_5 aliases pointing to the crisp new windows
    for idx, (_, src_k, h) in enumerate(win_map):
        sprites[f'N_{idx}'] = sprites[win_map[idx][0]]

    # ---- 3. DOORS (180 px height) ----
    sprites['D_wood0'] = hfit(cut('bld_walls_b_9'), 180)   # peeling teal Z-brace plank wood door
    sprites['D_wood1'] = hfit(cut('bld_walls_b_10'), 180)  # weathered brown panel wood door
    sprites['D_0']     = hfit(cut('bld_walls_b_11'), 180)  # rusted ribbed steel push-bar door
    sprites['D_1']     = hfit(cut('bld_walls_b_12'), 180)  # reinforced bunker blast door

    # ---- 4. WALL-MOUNTED ARCHITECTURAL FACADE DETAILS ----
    sprites['A_ac']   = hfit(cut('bld_walls_b_15'), 108)  # protruding rusted window AC unit
    sprites['A_box']  = hfit(cut('bld_walls_b_13'), 136)  # electrical breaker box + conduit
    sprites['A_vent'] = hfit(cut('bld_walls_b_16'), 112)  # exhaust louver vent + grime
    sprites['A_pipe'] = hfit(cut('bld_walls_b_14'), 200)  # vertical rainwater downspout
    s_store, s_repair = extract_old_signs()
    if s_store is not None:
        sprites['S_store'] = hfit(s_store, 118)
    if s_repair is not None:
        sprites['S_repair'] = hfit(s_repair, 118)

    # ---- 5. INTERIOR FLOORS (ALL FULL 260x132 DIAMONDS — SEAMLESS CLEAN BASE + RARE DAMAGED ACCENTS!) ----
    def warp_clean_sub(src_k, u0, u1, v0, v1):
        im = cut(src_k)
        T, L, R = [np.array(p, float) for p in corners_top(im)]
        U, V = R - T, L - T
        Q = lambda u, v: T + u * U + v * V
        return warp_diamond(im, Q(u0, v0), Q(u0, v1), Q(u1, v0))

    # Clean seamless floor surfaces (cropped away from the dramatic hole/chip so rooms never polka-dot!)
    wp_clean = warp_clean_sub('bld_floors_ruins_0', 0.06, 0.56, 0.08, 0.62)  # clean aged wood floorboards
    pl_clean = warp_clean_sub('bld_floors_ruins_1', 0.08, 0.62, 0.08, 0.62)  # clean cracked dusty plaster
    chk_clean = warp_clean_sub('bld_floors_ruins_2', 0.06, 0.72, 0.06, 0.72) # clean worn checker tile
    grn_clean = warp_clean_sub('bld_floors_ruins_3', 0.06, 0.68, 0.06, 0.68) # clean chipped clinic green tile
    crp_clean = warp_clean_sub('bld_floors_ruins_4', 0.22, 0.86, 0.14, 0.78) # clean worn commercial carpet
    gar_clean = warp_clean_sub('bld_floors_ruins_5', 0.06, 0.50, 0.06, 0.50) # clean cracked garage concrete

    # Dramatic damaged/stained accent tiles (used sparingly on ~1 in 7 interior tiles!)
    wp_dmg  = warp_diamond(cut('bld_floors_ruins_0'), *corners_top(cut('bld_floors_ruins_0')), inset=0.04)
    pl_dmg  = warp_diamond(cut('bld_floors_ruins_1'), *corners_top(cut('bld_floors_ruins_1')), inset=0.04)
    chk_dmg = warp_diamond(cut('bld_floors_ruins_2'), *corners_top(cut('bld_floors_ruins_2')), inset=0.04)
    grn_dmg = warp_diamond(cut('bld_floors_ruins_3'), *corners_top(cut('bld_floors_ruins_3')), inset=0.04)
    crp_dmg = warp_diamond(cut('bld_floors_ruins_4'), *corners_top(cut('bld_floors_ruins_4')), inset=0.04)
    gar_dmg = warp_diamond(cut('bld_floors_ruins_5'), *corners_top(cut('bld_floors_ruins_5')), inset=0.04)
    grt_im  = warp_diamond(cut('bld_floors_ruins_6'), *corners_top(cut('bld_floors_ruins_6')), inset=0.04)
    stl_im  = warp_diamond(cut('bld_floors_ruins_7'), *corners_top(cut('bld_floors_ruins_7')), inset=0.04)

    sprites['F_woodplank'] = wp_clean
    sprites['F_wood_dmg']  = wp_dmg
    sprites['F_plaster']   = pl_clean
    sprites['F_plaster_dmg'] = pl_dmg
    sprites['F_checker']   = chk_clean
    sprites['F_checker_dmg'] = chk_dmg
    sprites['F_green']     = grn_clean
    sprites['F_green_dmg'] = grn_dmg
    sprites['F_carpet']    = crp_clean
    sprites['F_carpet_dmg'] = crp_dmg
    sprites['F_garage']    = gar_clean
    sprites['F_garage_dmg'] = gar_dmg
    sprites['F_grate']     = grt_im
    sprites['F_steel']     = stl_im

    # Subtle 4-variant clean tiles for SFLOOR, TILE, WOOD
    for i in range(4):
        flp = (i % 2 == 1)
        f = 1.02 - i * 0.025
        sprites[f'F_SFLOOR{i}'] = shift_tone(pl_clean, (f, f * 0.99, f * 0.97), flip=flp)
        sprites[f'F_TILE{i}']   = shift_tone(chk_clean, (f, f, f * 0.99), flip=flp)
        sprites[f'F_WOOD{i}']   = shift_tone(wp_clean, (f, f * 0.98, f * 0.96), flip=flp)

    # ---- 6. FLAT ROOFS (FULL 260x132) ----
    rf0 = warp_diamond(cut('bld_roofs_3'), *corners_top(cut('bld_roofs_3')), inset=0.14)  # tar + puddle
    rf1 = warp_diamond(cut('bld_roofs_4'), *corners_top(cut('bld_roofs_4')), inset=0.14)  # tar + flashing
    sprites['R_flat0'] = rf0
    sprites['R_flat1'] = rf1
    sprites['R_flat2'] = shift_tone(rf0, (0.94, 0.93, 0.92), flip=True)
    sprites['R_flat3'] = shift_tone(rf1, (0.95, 0.93, 0.90), flip=True)
    rm0 = warp_diamond(cut('bld_roofs_5'), *corners_top(cut('bld_roofs_5')), inset=0.05)  # riveted metal roof
    sprites['R_metal0'] = rm0
    sprites['R_metal1'] = shift_tone(rm0, (0.93, 0.91, 0.89), flip=True)
    rb0 = warp_diamond(cut('bld_roofs_6'), *corners_top(cut('bld_roofs_6')), inset=0.06)  # bunker concrete roof
    sprites['R_bunk0'] = rb0
    sprites['R_bunk1'] = shift_tone(rb0, (0.94, 0.94, 0.92), flip=True)

    # ---- 7. SLOPED ROOFS (FULL 260x132 — 2X RESOLUTION OVER OLD 130x66!) ----
    # Exact roof slope plane vertices (P00 ridge start, P10 ridge end, P01 eave start)
    SLOPES = {
        's': ('bld_roofs_0', (120, 12), (282, 108), (12, 145)),  # mossy weathered asphalt shingles
        'c': ('bld_roofs_1', (134, 14), (304, 113), (12, 152)),  # rusty peeling-teal corrugated tin
        't': ('bld_roofs_2', (134, 14), (298, 110), (14, 150)),  # weathered terracotta clay tiles
    }
    for mk, (src_k, P00, P10, P01) in SLOPES.items():
        im = cut(src_k)
        P00, P10, P01 = [np.array(p, float) for p in (P00, P10, P01)]
        U = P10 - P00
        V = P01 - P00
        S = 0.44
        for vi, (ou, ov) in enumerate([(0.05, 0.05), (0.49, 0.05), (0.05, 0.49), (0.49, 0.49)]):
            Q = lambda a, b: P00 + (ou + a * S) * U + (ov + b * S) * V
            Q00, Q10, Q01, Q11 = Q(0, 0), Q(1, 0), Q(0, 1), Q(1, 1)
            # orient 0: ridge along x, falls +y | 1: ridge along x, falls -y | 2: ridge along y, falls +x | 3: ridge along y, falls -x
            for o, (T_, L_, R_) in enumerate([(Q00, Q01, Q10), (Q01, Q00, Q11), (Q00, Q10, Q01), (Q01, Q11, Q00)]):
                sprites[f'H_{mk}{o}{vi}'] = warp_diamond(im, T_, L_, R_)

    # ---- 8. CHIMNEYS & ROOFTOP GEAR (RES=6 for ultra crispness!) ----
    RES = 6
    sprites['CH_brick'] = hfit(cut('bld_roofs_7'), round(19 * RES))
    sprites['CH_pipe']  = hfit(cut('bld_roofs_8'), round(17 * RES))
    GEAR = [
        ('bld_roofs_9',  'ac',    13),
        ('bld_roofs_10', 'duct',  10),
        ('bld_roofs_11', 'solar', 13),
        ('bld_roofs_12', 'dish',  11),
        ('bld_roofs_13', 'hatch', 10),
        ('bld_roofs_14', 'sky',   14),
        ('bld_roofs_15', 'vent',  6.5),
        ('bld_roofs_16', 'tank',  13),
    ]
    for src_k, gid, lw in GEAR:
        im = cut(src_k)
        tw = round(lw * RES)
        th = max(1, round(im.height * tw / im.width))
        sprites['G_' + gid] = im.resize((tw, th), Image.LANCZOS)

    # ---- 9. RUINS & FARM WATER TOWER (RES=6!) ----
    PROPS = [
        ('bld_floors_ruins_8',  'ruin',   26, 0.8),
        ('bld_floors_ruins_9',  'ruin',   25, 0.8),
        ('bld_floors_ruins_10', 'ruin',   24, 0.8),
        ('bld_floors_ruins_11', 'ruin',   26, 0.8),
        ('bld_floors_ruins_12', 'wtower', 27, 0.8),
    ]
    props = {}
    for src_k, key, lw, pad in PROPS:
        im = cut(src_k)
        tw = round(lw * RES)
        th = max(1, round(im.height * tw / im.width))
        im = im.resize((tw, th), Image.LANCZOS)
        sid = f'P_{key}_{src_k}'
        sprites[sid] = im
        props.setdefault(key, []).append([sid, lw, round(th / RES, 2), pad])

    # ---- SHELF PACK INTO bld.webp ----
    # Deduplicate identical image objects (e.g. N_0..N_5 aliases)
    unique_keys = []
    alias_of = {}
    seen_id = {}
    for k, im in sprites.items():
        oid = id(im)
        if oid in seen_id:
            alias_of[k] = seen_id[oid]
        else:
            seen_id[oid] = k
            unique_keys.append(k)

    AW = 3072
    x = y = rowh = 0
    pos = {}
    for s in sorted(unique_keys, key=lambda k: -sprites[k].height):
        w, h = sprites[s].size
        if x + w > AW:
            x = 0
            y += rowh + 2
            rowh = 0
        pos[s] = (x, y, w, h)
        x += w + 2
        rowh = max(rowh, h)
    AH = y + rowh
    atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
    for s, (px, py, w, h) in pos.items():
        atlas.alpha_composite(sprites[s], (px, py))

    out_webp = os.path.join(OUT_BUILD, 'bld.webp')
    atlas.save(out_webp, 'WEBP', quality=92, method=6)
    atlas.save(os.path.join(HERE, 'bld_preview.png'))

    # Map aliases cleanly in metadata
    meta = {s: list(pos[s]) for s in unique_keys}
    for k, target in alias_of.items():
        meta[k] = list(pos[target])

    pm = {k: [[*meta[sid], lw, lh, pad, 'bld'] for sid, lw, lh, pad in L] for k, L in props.items()}
    meta_js = (
        '// v10.90 remastered high-res building atlas (assets/bld.webp): built by source/art/remaster/build_bld.py\n'
        'const BLDA=' + json.dumps(meta, separators=(',', ':')) + ';\n'
        'const BLDPROPS=' + json.dumps(pm, separators=(',', ':')) + ';\n'
        'const BLD_GRES=' + str(RES) + ';\n'
    )
    with open(os.path.join(SRC_ROOT, 'src', '2zb_bldmeta.js'), 'w', encoding='utf-8') as f:
        f.write(meta_js)

    print(f'bld.webp: {AW}x{AH}, {len(unique_keys)} unique sprites ({len(meta)} keys), {os.path.getsize(out_webp)//1024} KB')


if __name__ == '__main__':
    main()
