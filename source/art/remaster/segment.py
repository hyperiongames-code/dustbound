"""Segment all 8 remaster art sheets in source/art/remaster/ into clean RGBA cutouts
with anti-aliased white-background decontamination (no white fringe!) and generate
labeled contact sheets for visual verification."""
import os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
CUT = os.path.join(HERE, 'cut')
LAB = os.path.join(HERE, 'lab')
os.makedirs(CUT, exist_ok=True)
os.makedirs(LAB, exist_ok=True)


def remove_white_bg(rgb_u8, strict_bg_lum=236, sat_thr=22, inner_lum=244, inner_sat=14, min_hole=30):
    """Extract clean foreground mask & de-fringe JPEG edge pixels against white background."""
    a = rgb_u8.astype(np.float32)
    lum = a.mean(2)
    sat = a.max(2) - a.min(2)

    # Border-connected white background
    cand = (sat < sat_thr) & (lum > strict_bg_lum)
    lab, n = nd.label(cand)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))

    # Interior pure-white cutouts (e.g., inside tree branches, barbed wire, ladders, arches, drill rig truss)
    pure = (sat < inner_sat) & (lum > inner_lum) & (~bg)
    pl, pn = nd.label(pure)
    if pn:
        sizes = nd.sum(np.ones_like(pl), pl, range(1, pn + 1))
        for k, sz in enumerate(sizes, 1):
            if sz >= min_hole:
                bg |= (pl == k)

    # Soft anti-aliased alpha along the 1px boundary to avoid jagged edges or white halos
    fg = ~bg
    # Dilate bg by 1px to find edge pixels of fg
    edge = fg & nd.binary_dilation(bg, iterations=1)
    alpha = fg.astype(np.float32)
    # Edge pixels that are very bright & desaturated get partial alpha + color un-premultiplication
    edge_whiteness = np.clip((lum - 165.0) / 85.0, 0.0, 1.0) * np.clip(1.0 - sat / 38.0, 0.0, 1.0)
    alpha = np.where(edge, np.clip(1.0 - edge_whiteness * 0.85, 0.08, 1.0), alpha)

    # Decontaminate edge RGB from white matte: C_orig = (C - (1-a)*255) / a
    out_rgb = a.copy()
    decont = edge & (alpha < 0.98)
    safe_a = np.maximum(alpha, 0.15)[..., None]
    out_rgb = np.where(decont[..., None], np.clip((a - (1.0 - alpha[..., None]) * 255.0) / safe_a, 0, 255), out_rgb)
    # Darken lingering bright fringe right next to dark ink lines
    fringe = edge & (lum > 180) & (sat < 30)
    out_rgb = np.where(fringe[..., None], out_rgb * 0.55 + np.array([23, 17, 12], dtype=np.float32) * 0.45, out_rgb)

    rgba = np.zeros((*rgb_u8.shape[:2], 4), dtype=np.uint8)
    rgba[..., :3] = np.clip(out_rgb, 0, 255).astype(np.uint8)
    rgba[..., 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    return rgba, fg, bg


def segment_sheet(name, min_area=1800, row_band=90, inner_hole=28, merge_dist=0, grid=None):
    """Segment a sheet either by connected components (with optional dilation merge) or fixed grid."""
    im = Image.open(os.path.join(HERE, f'{name}.jpg')).convert('RGB')
    a = np.array(im)
    H, W = a.shape[:2]

    if grid is not None:
        # Fixed rectangular grid (for ground_tiles and bld_walls_a)
        cols, rows = grid
        rgba, fg, bg = remove_white_bg(a, strict_bg_lum=238, sat_thr=20, inner_lum=254, inner_sat=4, min_hole=999999)
        lab_im = im.copy()
        draw = ImageDraw.Draw(lab_im)
        items = []
        idx = 0
        for r in range(rows):
            for c in range(cols):
                y0 = int(r * H / rows)
                y1 = int((r + 1) * H / rows)
                x0 = int(c * W / cols)
                x1 = int((c + 1) * W / cols)
                sub_fg = fg[y0:y1, x0:x1]
                ys, xs = np.nonzero(sub_fg)
                if not len(ys):
                    continue
                cy0, cy1 = y0 + int(ys.min()), y0 + int(ys.max()) + 1
                cx0, cx1 = x0 + int(xs.min()), x0 + int(xs.max()) + 1
                # Tightly crop inside the outer black border for flat tiles
                crop = Image.fromarray(a[cy0:cy1, cx0:cx1]).convert('RGBA')
                crop.save(os.path.join(CUT, f'{name}_{idx}.png'))
                draw.rectangle([cx0, cy0, cx1, cy1], outline=(255, 0, 0), width=2)
                draw.text((cx0 + 6, cy0 + 6), str(idx), fill=(255, 0, 255))
                items.append((idx, cx0, cy0, cx1 - cx0, cy1 - cy0))
                idx += 1
        lab_im.save(os.path.join(LAB, f'{name}.png'))
        print(f'{name} (grid): {len(items)} items')
        return items

    rgba, fg, bg = remove_white_bg(a, min_hole=inner_hole)
    # Use slight closing/dilation to connect detached pieces (like rubble pebbles, tire shadows, water tower rungs)
    work = nd.binary_opening(fg, iterations=1)
    if merge_dist > 0:
        work = nd.binary_dilation(work, iterations=merge_dist)
    lab, n = nd.label(work)
    objs = nd.find_objects(lab)

    raw = []
    for k, s in enumerate(objs, 1):
        if s is None:
            continue
        h = s[0].stop - s[0].start
        w = s[1].stop - s[1].start
        area = int((lab[s] == k).sum())
        if h * w < min_area or area < min_area // 3:
            continue
        raw.append((s[0].start, s[1].start, k, s))

    raw.sort(key=lambda t: (round(t[0] / row_band), t[1]))
    lab_im = im.copy()
    draw = ImageDraw.Draw(lab_im)
    items = []
    for j, (y, x, k, s) in enumerate(raw):
        y0, y1, x0, x1 = s[0].start, s[0].stop, s[1].start, s[1].stop
        comp_mask = (lab[y0:y1, x0:x1] == k)
        # Keep original anti-aliased alpha strictly where component lives
        sub = rgba[y0:y1, x0:x1].copy()
        sub[..., 3] = np.where(comp_mask, sub[..., 3], 0)
        # Re-tighten bbox to non-zero alpha
        nz = np.nonzero(sub[..., 3] > 10)
        if not len(nz[0]):
            continue
        ty0, ty1 = int(nz[0].min()), int(nz[0].max()) + 1
        tx0, tx1 = int(nz[1].min()), int(nz[1].max()) + 1
        sub = sub[ty0:ty1, tx0:tx1]
        Image.fromarray(sub).save(os.path.join(CUT, f'{name}_{j}.png'))
        bx0, by0, bx1, by1 = x0 + tx0, y0 + ty0, x0 + tx1, y0 + ty1
        draw.rectangle([bx0, by0, bx1, by1], outline=(255, 0, 0), width=2)
        draw.rectangle([bx0, by0, bx0 + 26, by0 + 18], fill=(255, 255, 0))
        draw.text((bx0 + 3, by0 + 2), str(j), fill=(0, 0, 0))
        items.append((j, bx0, by0, bx1 - bx0, by1 - by0))

    lab_im.save(os.path.join(LAB, f'{name}.png'))
    print(f'{name}: {len(items)} items -> {[(it[0], it[3], it[4]) for it in items]}')
    return items


if __name__ == '__main__':
    segment_sheet('ground_tiles', grid=(4, 2))
    segment_sheet('bld_walls_a', grid=(2, 3))
    segment_sheet('bld_walls_b', min_area=1800, row_band=100, inner_hole=40, merge_dist=4)
    segment_sheet('bld_roofs', min_area=2000, row_band=100, inner_hole=25, merge_dist=2)
    segment_sheet('bld_floors_ruins', min_area=2500, row_band=100, inner_hole=25, merge_dist=2)
    segment_sheet('world_nature', min_area=1800, row_band=100, inner_hole=15, merge_dist=5)
    segment_sheet('world_props_a', min_area=1800, row_band=100, inner_hole=18, merge_dist=1)
    segment_sheet('world_machinery_fixtures', min_area=2000, row_band=100, inner_hole=15, merge_dist=5)
    segment_sheet('world_camp_stations', min_area=2000, row_band=100, inner_hole=15, merge_dist=3)
