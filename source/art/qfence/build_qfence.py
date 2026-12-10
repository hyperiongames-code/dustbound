"""Extract and pack Dustbound's hand-inked quarantine fence assets from
source/art/qfence/qfence_source.jpg (magenta #FF00FF chroma-keyed sheet) into:
  source/assets_build/qfence.webp
  source/src/2xb_qfence.js
  source/art/qfence/qa_qfence.png (QA contact sheet over wasteland dirt)
"""
import os, json
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(HERE, 'qfence_source.jpg')
OUT_WEBP = os.path.join(ROOT, 'assets_build', 'qfence.webp')
OUT_JS = os.path.join(ROOT, 'src', '2xb_qfence.js')
OUT_QA = os.path.join(HERE, 'qa_qfence.png')


def chroma_key_magenta(im_rgb):
    """Remove #FF00FF magenta background with smooth alpha and neutral iron-grey despill (zero pink, zero green)."""
    a = np.asarray(im_rgb.convert('RGB'), dtype=np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]

    # Magenta excess: 255 on pure #FF00FF, <= ~15 on wasteland steel/rust/concrete/ink
    m = np.minimum(r, b) - g

    # Smooth alpha ramp tuned for JPEG-compressed magenta around thin chain-link wires
    bg = np.clip((m - 24.0) / (132.0 - 24.0), 0.0, 1.0)
    alpha = 1.0 - bg
    alpha = np.where(alpha < 0.05, 0.0, alpha)

    # Un-premultiply magenta background (255, 0, 255) on semi-transparent edge pixels
    safe_a = np.maximum(alpha, 0.14)
    r_fg = np.where(alpha > 0, (r - (1.0 - alpha) * 255.0) / safe_a, 0.0)
    g_fg = np.where(alpha > 0, g / safe_a, 0.0)
    b_fg = np.where(alpha > 0, (b - (1.0 - alpha) * 255.0) / safe_a, 0.0)

    r_fg = np.clip(r_fg, 0.0, 255.0)
    g_fg = np.clip(g_fg, 0.0, 255.0)
    b_fg = np.clip(b_fg, 0.0, 255.0)

    # Neutral despill on any pixel that had magenta bleed: pull both pink AND green excess to neutral warm iron
    had_mag = (m > 12.0) & (alpha > 0)
    # Remove any residual magenta (min(R,B) > G)
    mag_ex = np.maximum(0.0, np.minimum(r_fg, b_fg) - g_fg - 4.0)
    r_fg = np.clip(r_fg - mag_ex * 0.85, 0.0, 255.0)
    b_fg = np.clip(b_fg - mag_ex * 0.85, 0.0, 255.0)
    # Clamp any green overshoot (G > max(R,B)) on despilled pixels back to neutral dark iron
    rb_max = np.maximum(r_fg, b_fg)
    g_fg = np.where(had_mag & (g_fg > rb_max), rb_max, g_fg)

    out = np.zeros((a.shape[0], a.shape[1], 4), dtype=np.uint8)
    out[..., 0] = r_fg.astype(np.uint8)
    out[..., 1] = g_fg.astype(np.uint8)
    out[..., 2] = b_fg.astype(np.uint8)
    out[..., 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def extract_components(rgba):
    """Isolate the 6 main sprites by connected components so zero neighboring sprite pixels bleed in."""
    arr = np.asarray(rgba)
    H, W = arr.shape[:2]
    # Slightly dilate foreground mask (5x5 max filter) to bridge thin barbed-wire strands & rubble pebbles
    a_im = Image.fromarray((arr[..., 3] > 28).astype(np.uint8) * 255, 'L')
    dil = np.asarray(a_im.filter(ImageFilter.MaxFilter(9))) > 0

    labels = np.zeros((H, W), dtype=np.int32)
    comps = []  # (label, area, cx, cy, x0, y0, x1, y1)
    lbl = 0
    for y in range(H):
        for x in range(W):
            if not dil[y, x] or labels[y, x] != 0:
                continue
            lbl += 1
            q = deque([(x, y)])
            labels[y, x] = lbl
            area = 0
            sx = sy = 0
            x0 = x1 = x
            y0 = y1 = y
            while q:
                cx, cy = q.popleft()
                area += 1
                sx += cx
                sy += cy
                if cx < x0: x0 = cx
                if cx > x1: x1 = cx
                if cy < y0: y0 = cy
                if cy > y1: y1 = cy
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = cx + dx, cy + dy
                    if 0 <= nx < W and 0 <= ny < H and dil[ny, nx] and labels[ny, nx] == 0:
                        labels[ny, nx] = lbl
                        q.append((nx, ny))
            comps.append((lbl, area, sx / area, sy / area, x0, y0, x1, y1))

    # Top 6 largest connected components are the 6 sprites!
    comps.sort(key=lambda c: -c[1])
    mains = comps[:6]
    # Assign any tiny detached rubble/wire specks to the nearest main component
    small_map = {}
    for c in comps[6:]:
        best = min(mains, key=lambda m: (m[2] - c[2]) ** 2 + (m[3] - c[3]) ** 2)
        if (best[2] - c[2]) ** 2 + (best[3] - c[3]) ** 2 < 120 ** 2:
            small_map[c[0]] = best[0]

    # Map each main component to its semantic name by centroid (row = y < H/2, col sorted by x)
    top_row = sorted([m for m in mains if m[3] < H * 0.48], key=lambda m: m[2])
    bot_row = sorted([m for m in mains if m[3] >= H * 0.48], key=lambda m: m[2])
    ordered = [
        ('fence_y', top_row[0]),
        ('fence_x', top_row[1]),
        ('qcorner', top_row[2]),
        ('qbreach', bot_row[0]),
        ('qgate',   bot_row[1]),
        ('qopen',   bot_row[2]),
    ]

    sprites = {}
    for name, comp in ordered:
        mlbl = comp[0]
        mask = (labels == mlbl)
        for slbl, target in small_map.items():
            if target == mlbl:
                mask |= (labels == slbl)
        ys, xs = np.nonzero(mask & (arr[..., 3] > 10))
        x0 = max(0, int(xs.min()) - 4)
        y0 = max(0, int(ys.min()) - 4)
        x1 = min(W, int(xs.max()) + 5)
        y1 = min(H, int(ys.max()) + 5)
        sub = arr[y0:y1, x0:x1].copy()
        sub_mask = mask[y0:y1, x0:x1]
        sub[~sub_mask, 3] = 0
        # For qcorner, cleanly trim the half-cut stub extending to the left of its front-left post
        if name == 'qcorner':
            # Front-left post is around x=44 inside the tight crop
            sub[:, :36, 3] = 0
            ys2, xs2 = np.nonzero(sub[..., 3] > 10)
            sub = sub[max(0, int(ys2.min()) - 2):min(sub.shape[0], int(ys2.max()) + 3),
                      max(0, int(xs2.min()) - 2):min(sub.shape[1], int(xs2.max()) + 3)]
        sprites[name] = Image.fromarray(sub, 'RGBA')
        print(f'{name}: {sprites[name].size} (centroid={comp[2]:.0f},{comp[3]:.0f})')
    return sprites


def main():
    src = Image.open(SRC).convert('RGB')
    rgba = chroma_key_magenta(src)
    sprites = extract_components(rgba)

    # Logical in-world dimensions (lw, lh, footPad) tuned to Dustbound's 32x16 iso tile grid
    dims = {
        'fence_y': (21.5, 19.8, 4.2),
        'fence_x': (21.5, 19.8, 4.2),
        'qcorner': (22.5, 21.0, 5.0),
        'qbreach': (23.0, 20.0, 4.6),
        'qgate':   (16.0, 25.0, 4.5),
        'qopen':   (25.0, 20.5, 4.5),
    }

    pad = 8
    row1_keys = ['fence_y', 'fence_x', 'qcorner']
    row2_keys = ['qbreach', 'qgate', 'qopen']

    def row_size(keys):
        w = pad + sum(sprites[k].width + pad for k in keys)
        h = max(sprites[k].height for k in keys)
        return w, h

    w1, h1 = row_size(row1_keys)
    w2, h2 = row_size(row2_keys)
    AW = max(w1, w2)
    AH = pad + h1 + pad + h2 + pad

    atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
    meta = {}

    y = pad
    for keys, rh in [(row1_keys, h1), (row2_keys, h2)]:
        x = pad
        for k in keys:
            im = sprites[k]
            atlas.paste(im, (x, y))
            lw, lh, fp = dims[k]
            meta[k] = [x, y, im.width, im.height, lw, lh, fp]
            x += im.width + pad
        y += rh + pad

    atlas.save(OUT_WEBP, 'WEBP', quality=92, method=6)
    print(f'Saved {OUT_WEBP}: {atlas.size}, {os.path.getsize(OUT_WEBP)//1024} KB')

    qa = Image.new('RGBA', atlas.size, (107, 91, 71, 255))
    qa.alpha_composite(atlas)
    qa.save(OUT_QA)

    js = (
        '// ================= v10.129 HAND-INKED QUARANTINE FENCE ATLAS =================\n'
        'const QF_META=' + json.dumps(meta, separators=(',', ':')) + ';\n'
        'function drawQFence(key,sx,sy,alpha,mir,sc){\n'
        '  const m=QF_META[key];if(!m||!IMG.qfence)return null;\n'
        '  sc=sc||1;const lw=m[4]*sc,lh=m[5]*sc,pad=m[6]*sc;\n'
        '  const c=pre(\'qf_\'+key+\'_\'+Math.round(sc*10),Math.round(lw*K),Math.round(lh*K),(g,w,h)=>{\n'
        '    g.drawImage(IMG.qfence,m[0],m[1],m[2],m[3],0,0,w,h);\n'
        '  });\n'
        '  const x=RP(sx-lw/2),y=RP(sy+4-lh+pad);\n'
        '  if(alpha!==undefined&&alpha<1)ctx.globalAlpha=alpha;\n'
        '  if(mir){ctx.save();ctx.translate(x+lw,y);ctx.scale(-1,1);ctx.drawImage(c,0,0,lw,lh);ctx.restore();}\n'
        '  else ctx.drawImage(c,x,y,lw,lh);\n'
        '  ctx.globalAlpha=1;return{top:y,lw,lh};\n'
        '}\n'
    )
    with open(OUT_JS, 'w', encoding='utf-8') as f:
        f.write(js)
    print(f'Wrote {OUT_JS}')


if __name__ == '__main__':
    main()
