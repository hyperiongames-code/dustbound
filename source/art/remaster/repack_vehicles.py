"""Repack Dustbound vehicles atlas from source/art/vehicles/src_*.jpg at RES=6
(1.5x sharper than v10.81 RES=4!) with anti-aliased edge decontamination (no white JPEG halos)
and subtle crispness + warm espresso ink-line matching.
Updates source/assets_build/vehicles.webp and the VEHA line in source/src/2ga_vehatlas.js.
"""
import os, json, re
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
SRC_ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
VEH_DIR = os.path.join(SRC_ROOT, 'art', 'vehicles')
OUT_BUILD = os.path.join(SRC_ROOT, 'assets_build')
os.makedirs(OUT_BUILD, exist_ok=True)

OL = np.array([23, 17, 12], dtype=np.float32)
RES = 6

S = [
    ('bus', '2_0', 't', 58, 17), ('bus_burnt', '9_0', 't', 58, 17),
    ('fire', '4_0', 't', 52, 17), ('fire_rear', '4_1', 't', 52, 17),
    ('semi', '5_0', 't', 46, 17), ('semi_rear', '5_1', 't', 46, 17),
    ('amb', '2_1', 'c', 40, 16), ('amb2', '2_2', 'c', 40, 16),
    ('amb_rear', '11_1', 'c', 40, 16), ('amb_burnt', '8_2', 'c', 40, 16), ('amb_burnt2', '8_3', 'c', 40, 16),
    ('jeep', '2_3', 'c', 30, 14), ('jeep_burnt', '10_0', 'c', 30, 14), ('jeep_rear', '11_2', 'c', 30, 14),
    ('tractor', '3_0', 'f', 30, 14), ('tractor_rear', '3_1', 'f', 30, 14),
    ('pickup', '6_0', 'c', 38, 15.5), ('police', '6_1', 'c', 36, 15),
    ('stepvan', '6_2', 'c', 38, 16), ('muscle', '6_3', 'c', 36, 15.5),
    ('compact', '12_2', 'c', 31, 14.5), ('van_side', '12_0', 'c', 38, 20),
    ('suv_burnt', '12_1', 'c', 36, 16), ('tanker_burnt', '12_3', 't', 54, 17),
    ('fire_side', '12_4', 't', 52, 22), ('tractor_flip', '12_5', 'f', 30, 16),
]


def cut_all():
    cuts = {}
    for i in [2, 3, 4, 5, 6, 8, 9, 10, 11, 12]:
        a_u8 = np.array(Image.open(os.path.join(VEH_DIR, f'src_{i}.jpg')).convert('RGB'))
        a = a_u8.astype(np.float32)
        mx = a.max(2); mn = a.min(2); lum = a.mean(2); sat = mx - mn
        cand = (sat < 26) & (lum > (95 if i == 6 else 200))
        lab, _ = nd.label(cand)
        border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        bg = np.isin(lab, list(border))
        pure = (sat < 10) & (lum > (238 if i != 6 else 236))
        pl, pn = nd.label(pure & ~bg)
        if pn:
            sizes = nd.sum(np.ones_like(pl), pl, range(1, pn + 1))
            for k, sz in enumerate(sizes, 1):
                if sz > (6 if i == 12 else 60):
                    bg |= (pl == k)
        fg = nd.binary_opening(~bg, iterations=2)
        lab2, _ = nd.label(fg)
        objs = nd.find_objects(lab2)
        j = 0
        for k, s in enumerate(objs, 1):
            h = s[0].stop - s[0].start
            w = s[1].stop - s[1].start
            if h * w <= 8000:
                continue
            m = (lab2 == k)
            m = nd.binary_fill_holes(m) & ~bg
            y0, y1, x0, x1 = s[0].start, s[0].stop, s[1].start, s[1].stop
            sub_rgb = a[y0:y1, x0:x1].copy()
            sub_m = m[y0:y1, x0:x1]
            # Anti-aliased edge decontamination against white matte
            edge = sub_m & nd.binary_dilation(~sub_m, iterations=1)
            sub_lum = sub_rgb.mean(2)
            sub_sat = sub_rgb.max(2) - sub_rgb.min(2)
            alpha = sub_m.astype(np.float32)
            ew = np.clip((sub_lum - 165.0) / 80.0, 0.0, 1.0) * np.clip(1.0 - sub_sat / 36.0, 0.0, 1.0)
            alpha = np.where(edge, np.clip(1.0 - ew * 0.85, 0.08, 1.0), alpha)
            fringe = edge & (sub_lum > 175) & (sub_sat < 32)
            sub_rgb = np.where(fringe[..., None], sub_rgb * 0.5 + OL * 0.5, sub_rgb)
            rgba = np.zeros((y1 - y0, x1 - x0, 4), dtype=np.uint8)
            rgba[..., :3] = np.clip(sub_rgb, 0, 255).astype(np.uint8)
            rgba[..., 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
            cuts[f'{i}_{j}'] = Image.fromarray(rgba)
            j += 1
    return cuts


def main():
    cuts = cut_all()
    items = []
    for sid, f, pool, L, W in S:
        im = cuts[f].convert('RGBA')
        # Tone match + subtle micro-sharpening
        r, g, b, al = im.split()
        rgb_im = Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(radius=0.8, percent=35, threshold=2))
        a = np.array(rgb_im, dtype=np.float32)
        lum = a.mean(2, keepdims=True)
        a = a * 0.90 + lum * 0.10
        dark = np.clip((58.0 - lum) / 38.0, 0.0, 1.0)
        a = a * (1.0 - dark) + OL * dark
        out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
        out.putalpha(al)
        lw = L + W
        tw = int(round(lw * RES))
        th = int(round(out.height * tw / out.width))
        out = out.resize((tw, th), Image.LANCZOS)
        lh = th / RES
        items.append(dict(id=sid, pool=pool, L=L, W=W, img=out, lw=lw, lh=round(lh, 2),
                          ax=round(lw / 2, 2), ay=round(lh - lw / 4 - 0.5, 2)))

    AW = 3072
    x = y = rowh = 0
    for it in sorted(items, key=lambda d: -d['img'].height):
        w, h = it['img'].size
        if x + w > AW:
            x = 0
            y += rowh + 2
            rowh = 0
        it['x'], it['y'] = x, y
        x += w + 2
        rowh = max(rowh, h)
    AH = y + rowh
    atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
    for it in items:
        atlas.alpha_composite(it['img'], (it['x'], it['y']))

    out_webp = os.path.join(OUT_BUILD, 'vehicles.webp')
    atlas.save(out_webp, 'WEBP', quality=92, method=6)

    meta = {it['id']: [it['pool'], it['x'], it['y'], *it['img'].size, it['lw'], it['lh'], it['ax'], it['ay'], it['L'], it['W']] for it in items}
    veh_js_path = os.path.join(SRC_ROOT, 'src', '2ga_vehatlas.js')
    with open(veh_js_path, 'r', encoding='utf-8') as f:
        src = f.read()
    new_line = 'const VEHA=' + json.dumps(meta, separators=(',', ':')) + ';'
    src = re.sub(r'const VEHA=\{.*?\};', new_line, src, count=1)
    with open(veh_js_path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'vehicles.webp: {AW}x{AH}, {len(items)} vehicles (RES={RES}), {os.path.getsize(out_webp)//1024} KB')


if __name__ == '__main__':
    main()
