"""Build Dustbound remastered 2x-resolution ground tiles (260x132 per diamond)
from the hand-inked wasteland terrain sheets (source/art/remaster/cut/ground_tiles_0..7.png)
and remastered indoor floors (bld_floors_ruins_0..2.png).

Outputs:
  source/assets_build/ground.webp
  source/src/0_groundmeta.js
"""
import os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
CUT = os.path.join(HERE, 'art', 'remaster', 'cut')
OUT_BUILD = os.path.join(HERE, 'assets_build')
os.makedirs(OUT_BUILD, exist_ok=True)

OL = np.array([23, 17, 12], dtype=np.float32)
S = 320        # square source texture working size
DW, DH = 256, 128  # 2x resolution diamond (was 128x64)
PAD = 2        # 2px bleed each side -> 260x132 cell (was 130x66)
CW, CH = DW + 2 * PAD, DH + 2 * PAD


def make_seamless(im, border=0.14):
    """Subtle periodic mirror/cross-fade on outer margin so tiled ground has zero grid seams."""
    arr = np.asarray(im.convert('RGB'), dtype=np.float32)
    h, w = arr.shape[:2]
    # Shift by half-tile and blend edges smoothly with original
    rolled = np.roll(np.roll(arr, h // 2, axis=0), w // 2, axis=1)
    y = np.linspace(0, 1, h)[:, None]
    x = np.linspace(0, 1, w)[None, :]
    dx = np.minimum(x, 1.0 - x) / border
    dy = np.minimum(y, 1.0 - y) / border
    # 1 in interior, smoothly falls to 0 at border
    wy = np.clip(dy, 0.0, 1.0)
    wx = np.clip(dx, 0.0, 1.0)
    # Smoothstep
    wy = wy * wy * (3.0 - 2.0 * wy)
    wx = wx * wx * (3.0 - 2.0 * wx)
    w_in = wx * wy
    blended = arr * w_in[..., None] + rolled * (1.0 - w_in[..., None])
    return Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8)).convert('RGBA')


def load_sq(idx, seamless=True, trim=8):
    im = Image.open(os.path.join(CUT, f'ground_tiles_{idx}.png')).convert('RGB')
    w, h = im.size
    im = im.crop((trim, trim, w - trim, h - trim)).resize((S, S), Image.LANCZOS)
    # Subtle wasteland ink-tone unification
    a = np.asarray(im, dtype=np.float32)
    lum = a.mean(2, keepdims=True)
    dark = np.clip((48.0 - lum) / 36.0, 0.0, 1.0)
    a = a * (1.0 - dark) + OL * dark
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    if seamless:
        im = make_seamless(im, border=0.16)
    else:
        im = im.convert('RGBA')
    return im


def variants4(sq, allow_rot=True):
    """Create 4 subtly varied tiles via rotations/flips and gentle tonal variation."""
    muls = [(1.0, 1.0, 1.0), (0.96, 0.96, 0.95), (1.03, 1.01, 0.99), (0.94, 0.93, 0.92)]
    out = []
    for i in range(4):
        s = sq
        if allow_rot:
            if i == 1:
                s = sq.transpose(Image.ROTATE_90)
            elif i == 2:
                s = sq.transpose(Image.ROTATE_180)
            elif i == 3:
                s = sq.transpose(Image.ROTATE_270)
        else:
            if i & 1:
                s = sq.transpose(Image.FLIP_LEFT_RIGHT)
            if i & 2:
                s = s.transpose(Image.FLIP_TOP_BOTTOM)
        out.append(tint(s, muls[i]))
    return out


def tint(sq, mul, add=(0, 0, 0), sat=1.0, con=1.0):
    a = np.asarray(sq.convert('RGBA'), dtype=np.float32)
    rgb = a[..., :3]
    if sat != 1.0:
        g = rgb.mean(-1, keepdims=True)
        rgb = g + (rgb - g) * sat
    if con != 1.0:
        rgb = 128.0 + (rgb - 128.0) * con
    rgb = rgb * np.array(mul, dtype=np.float32) + np.array(add, dtype=np.float32)
    a[..., :3] = np.clip(rgb, 0, 255)
    return Image.fromarray(a.astype(np.uint8))


def to_diamond(sq, pad=PAD):
    """S x S square -> 260x132 (256x128 + 2px bleed) crisp isometric diamond."""
    W, H = DW + 2 * pad, DH + 2 * pad
    # Output (X, Y): px = X - pad - DW/2, py = Y - pad ; u = (py + px/2) * S / (DW/2), v = (py - px/2) * S / (DW/2)
    half_w = DW / 2.0  # 128
    s = S / half_w
    m_ = 12
    sq_pad = Image.fromarray(np.pad(np.asarray(sq.convert('RGBA')), ((m_, m_), (m_, m_), (0, 0)), mode='edge'))
    a = s / 2.0
    b = s
    c = -s * pad - s * (pad + half_w) / 2.0 + m_
    d = -s / 2.0
    e = s
    f = -s * pad + s * (pad + half_w) / 2.0 + m_
    out = sq_pad.transform((W, H), Image.AFFINE, (a, b, c, d, e, f), resample=Image.BICUBIC)
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon([(pad + half_w, -0.5), (W + 0.5, pad + DH / 2.0), (pad + half_w, H + 0.5), (-0.5, pad + DH / 2.0)], fill=255)
    out.putalpha(Image.composite(out.getchannel('A'), Image.new('L', (W, H), 0), m))
    return out


def load_floor_diamond(name, u0=0.06, u1=0.62, v0=0.06, v1=0.62):
    """Warp a clean seamless sub-patch of a remastered bld_floors_ruins diamond into 260x132."""
    im = Image.open(os.path.join(CUT, f'{name}.png')).convert('RGBA')
    al = np.array(im)[..., 3] > 128
    ys, xs = np.nonzero(al)
    ty = int(ys.min()); tx = float(xs[ys == ty].mean())
    lx = int(xs.min()); ly = float(ys[xs == lx].min())
    rx = int(xs.max()); ry = float(ys[xs == rx].min())
    T, L, R = [np.array(p, float) for p in ((tx, ty), (lx, ly), (rx, ry))]
    U, V = R - T, L - T
    Q = lambda u, v: T + u * U + v * V
    D = np.array([[CW / 2, 0, 1], [0, CH / 2, 1], [CW, CH / 2, 1]], float)
    Src = np.array([Q(u0, v0), Q(u0, v1), Q(u1, v0)])
    cx = np.linalg.solve(D, Src[:, 0])
    cy = np.linalg.solve(D, Src[:, 1])
    out = im.transform((CW, CH), Image.AFFINE, (*cx, *cy), resample=Image.BICUBIC)
    m = Image.new('L', (CW, CH), 0)
    ImageDraw.Draw(m).polygon([(CW / 2, 0), (CW, CH / 2), (CW / 2, CH), (0, CH / 2)], fill=255)
    out.putalpha(m)
    return out


rng = np.random.default_rng(17)


def road_marks(sq, base_asph, kind):
    sq = sq.copy()
    d = ImageDraw.Draw(sq)
    s = S / 16.0
    if kind == 'LINEV':
        d.rectangle([7.1 * s, 1.0 * s, 8.9 * s, 9.2 * s], fill=(192, 152, 62, 255))
    elif kind == 'LINEH':
        d.rectangle([1.0 * s, 7.1 * s, 9.2 * s, 8.9 * s], fill=(192, 152, 62, 255))
    elif kind == 'CROSSV':
        for y in range(1, 16, 5):
            d.rectangle([2.0 * s, y * s, 14.0 * s, (y + 2.8) * s], fill=(204, 198, 184, 240))
    elif kind == 'CROSSH':
        for x in range(1, 16, 5):
            d.rectangle([x * s, 2.0 * s, (x + 2.8) * s, 14.0 * s], fill=(204, 198, 184, 240))
    # Organic weathered paint wear using low-freq + high-freq noise
    arr = np.asarray(sq, dtype=np.float32)
    base = np.asarray(base_asph, dtype=np.float32)
    low = np.asarray(Image.fromarray((rng.random((24, 24)) * 255).astype(np.uint8)).resize((S, S), Image.BICUBIC), dtype=np.float32) / 255.0
    hi = rng.random((S, S))
    wear = ((low * 0.65 + hi * 0.35) < 0.36)[..., None]
    arr = np.where(wear, base, arr)
    return Image.fromarray(arr.astype(np.uint8))


def main():
    T = dict(DIRT=0, SAND=1, GRASS=2, ASPH=3, LINEV=4, LINEH=5, WALK=6, WOOD=7, TILE=8, SLUDGE=9, TOXIC=10,
             BRICK=11, CONC=12, RUBBLE=13, SFLOOR=14, SWALL=15, SOIL=16, TRAIL=17, CROSSV=18, CROSSH=19,
             CRACK=20, ASH=21, ROCKY=22, IRR=23)

    # Load our 8 hand-inked terrain swatches:
    # 0=DIRT, 1=SAND, 2=GRASS, 3=ASPHALT, 4=SIDEWALK, 5=RUBBLE, 6=TOXIC, 7=CRACKED CLAY
    sq_dirt   = load_sq(0, seamless=True)
    sq_sand   = load_sq(1, seamless=True)
    sq_grass  = load_sq(2, seamless=True)
    sq_asph   = load_sq(3, seamless=True)
    sq_walk   = load_sq(4, seamless=False)  # keep crisp concrete slab joints!
    sq_rubble = load_sq(5, seamless=True)
    sq_toxic  = load_sq(6, seamless=True)
    sq_crack  = load_sq(7, seamless=True)

    SQ_ASPH = variants4(tint(sq_asph, (0.94, 0.94, 0.96), sat=0.82, con=1.02))
    SQ = {
        'DIRT':   variants4(tint(sq_dirt, (0.94, 0.91, 0.88), sat=0.88)),
        'SAND':   variants4(tint(sq_sand, (0.98, 0.96, 0.92), sat=0.84, con=0.96)),
        'GRASS':  variants4(tint(sq_grass, (0.95, 0.96, 0.90), sat=0.92)),
        'ASPH':   SQ_ASPH,
        'WALK':   variants4(tint(sq_walk, (0.95, 0.94, 0.92), sat=0.85), allow_rot=False),
        'RUBBLE': variants4(tint(sq_rubble, (0.90, 0.88, 0.85), sat=0.88)),
        'TOXIC':  variants4(tint(sq_toxic, (0.92, 1.00, 0.78), sat=0.88)),
        'SLUDGE': variants4(tint(sq_toxic, (0.58, 0.88, 0.44), (4, 14, 0), sat=1.15, con=1.15)),
        'SOIL':   variants4(tint(sq_dirt, (0.62, 0.54, 0.46), sat=0.88, con=1.05)),
        'TRAIL':  variants4(tint(sq_dirt, (1.06, 1.02, 0.95), (8, 5, 0), sat=0.72, con=0.88)),
        'CRACK':  variants4(tint(sq_crack, (0.96, 0.94, 0.90), sat=0.78, con=0.96)),
        'ASH':    variants4(tint(sq_dirt, (0.76, 0.75, 0.74), (16, 16, 16), sat=0.14, con=0.92)),
        'ROCKY':  variants4(tint(sq_rubble, (1.02, 0.96, 0.88), (6, 4, 0), sat=0.72, con=0.96)),
        'IRR':    variants4(tint(sq_grass, (0.96, 1.06, 0.68), (4, 10, 0), sat=1.08)),
    }
    for k in ['LINEV', 'LINEH', 'CROSSV', 'CROSSH']:
        SQ[k] = [road_marks(s, SQ_ASPH[i], k) for i, s in enumerate(SQ_ASPH)]

    TILES = {}
    for k, lst in SQ.items():
        TILES[k] = [to_diamond(s) for s in lst]

    # Indoor floors from our remastered bld_floors_ruins diamonds (crisp 260x132!)
    w0 = load_floor_diamond('bld_floors_ruins_0')
    s0 = load_floor_diamond('bld_floors_ruins_1')
    t0 = load_floor_diamond('bld_floors_ruins_2')
    TILES['WOOD']   = [tint(w0, (1.02 - i * 0.03, 1.0 - i * 0.025, 0.98 - i * 0.02)) for i in range(4)]
    TILES['TILE']   = [tint(t0, (1.0 - i * 0.02, 1.0 - i * 0.02, 1.0 - i * 0.015)) for i in range(4)]
    TILES['SFLOOR'] = [tint(s0, (1.0 - i * 0.025, 0.99 - i * 0.025, 0.98 - i * 0.02)) for i in range(4)]
    for k in ['BRICK', 'CONC', 'SWALL']:
        TILES[k] = TILES['RUBBLE']

    # ---- Smooth organic edge blends between adjacent biomes ----
    GP = dict(TRAIL=6, RUBBLE=1, DIRT=2, CRACK=2.5, TOXIC=3, IRR=3.5, GRASS=4, ASH=4.5, SAND=5, ROCKY=6.5)

    def edge_mask(d):
        U, V = np.meshgrid(np.arange(S), np.arange(S))
        dist = [V, S - 1 - U, S - 1 - V, U][d].astype(np.float32) / S
        along = [U, V, U, V][d].astype(np.float32) / S
        wob = 0.09 * np.sin(along * 6.283 * 2 + d) + 0.05 * np.sin(along * 6.283 * 5 + 2 * d)
        n = Image.fromarray((rng.random((36, 36)) * 255).astype(np.uint8)).resize((S, S), Image.BICUBIC)
        n = np.asarray(n, dtype=np.float32) / 255.0 - 0.5
        a = np.clip(1.0 - (dist - wob - n * 0.18) / 0.36, 0.0, 1.0)
        return (a ** 1.45 * 255.0).astype(np.uint8)

    EDGES = {}
    for k in GP:
        for d in range(4):
            s = SQ[k][d % 4].copy()
            s.putalpha(Image.fromarray(edge_mask(d)))
            EDGES[f'{k}{d}'] = to_diamond(s)

    # ---- Wall contact shadows (smooth soft AO fading from wall edges) ----
    SH = {}
    for d in (0, 3):
        U, V = np.meshgrid(np.arange(S), np.arange(S))
        dist = (V if d == 0 else U).astype(np.float32) / S
        a = np.clip(1.0 - dist / 0.48, 0.0, 1.0) ** 1.55 * (162 if d == 0 else 118)
        im = np.zeros((S, S, 4), np.uint8)
        im[..., 3] = a.astype(np.uint8)
        SH[d] = to_diamond(Image.fromarray(im))

    # ---- Pack into 2x-res ground.webp ----
    imgs = []
    for k, lst in TILES.items():
        for i, im in enumerate(lst):
            imgs.append((f'{k}{i}', im))
    for k, im in EDGES.items():
        imgs.append(('E' + k, im))
    for d in (0, 3):
        imgs.append((f'SH{d}', SH[d]))

    cols = 12
    rows = (len(imgs) + cols - 1) // cols
    A = Image.new('RGBA', (cols * CW, rows * CH), (0, 0, 0, 0))
    meta = {}
    for i, (n, im) in enumerate(imgs):
        x, y = (i % cols) * CW, (i // cols) * CH
        A.paste(im, (x, y))
        meta[n] = [x, y]

    out_webp = os.path.join(OUT_BUILD, 'ground.webp')
    A.save(out_webp, 'WEBP', quality=92, method=6)
    A.save(os.path.join(HERE, 'art', 'remaster', 'ground_preview.png'))

    js = (
        f'const GROUND_CW={CW},GROUND_CH={CH};\n'
        'const GROUNDMETA=' + json.dumps(meta, separators=(',', ':')) + ';\n'
        'const GROUND_EDGEP=' + json.dumps({T[k]: v for k, v in GP.items()}, separators=(',', ':')) + ';\n'
    )
    with open(os.path.join(HERE, 'src', '0_groundmeta.js'), 'w', encoding='utf-8') as f:
        f.write(js)

    print(f'ground.webp: {A.size}, {len(imgs)} cells ({CW}x{CH}), {os.path.getsize(out_webp)//1024} KB')


if __name__ == '__main__':
    main()
