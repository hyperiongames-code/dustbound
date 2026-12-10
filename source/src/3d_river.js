// ================= RIVER STREAMS, SEAMLESS WATER, COASTLINE SHADING & WATER ASSETS =================
// Winding wasteland streams that fork and open into medium-wide swimmable rivers,
// seamless flat water surface with swirling currents, recessed earthen banks + scalloped coastline shading,
// hand-inked river props (reeds/cattails, mossy river rocks, driftwood), ripple/splash VFX & Web Audio.

const RIVERCACHE = new Map();
const WATER_FX = []; // {k:'ripple'|'foam', x, y, r0, r1, life, maxLife, col, lw, vx, vy}
const RPROP_CACHE = new Map();

function resetRiverCache() {
  RIVERCACHE.clear();
  WATER_FX.length = 0;
}

const isWaterTile = t => t === T.SHALLOW || t === T.DEEP;
const isDeepWater = t => t === T.DEEP;

// Pure noise river distance (no town/POI lookups — safe to call from genPylons without recursion)
function riverFieldRaw(tx, ty) {
  const wx = tx + (fbm(tx / 52, ty / 52, SEED + 511, 3) - 0.5) * 34;
  const wy = ty + (fbm(tx / 52, ty / 52, SEED + 517, 3) - 0.5) * 34;

  // 1. Main meandering rivers (moderate width, swells organically into wider pools/crossings)
  const v1 = fbm(wx / 168, wy / 168, SEED + 523, 3) - 0.5;
  const w1 = 0.0115 + 0.0085 * fbm(tx / 46, ty / 46, SEED + 531, 2);
  const d1 = Math.abs(v1) / w1;

  // 2. Branching tributary streams that fork into the main rivers
  const m2 = fbm(tx / 120, ty / 120, SEED + 547, 2);
  let d2 = 9;
  if (m2 > 0.40) {
    const v2 = fbm((wx + 86) / 102, (wy - 62) / 102, SEED + 541, 3) - 0.5;
    const w2 = (0.0102 + 0.0068 * fbm(tx / 38, ty / 38, SEED + 553, 2)) * Math.min(1, (m2 - 0.40) * 5.5);
    if (w2 > 0.003) d2 = Math.abs(v2) / w2;
  }

  // 3. Scenic valley stream meandering east of home shelter (narrows to ~3 tiles, opens to ~6 tiles)
  const curve = 32 + Math.sin(ty / 22 + (SEED % 7)) * 9 + (fbm(tx / 28, ty / 28, SEED + 563, 2) - 0.5) * 14;
  const hw3 = 1.9 + 1.45 * fbm(tx / 32, ty / 32, SEED + 569, 2);
  const d3 = Math.abs(tx - curve) / hw3;

  let d = Math.min(d1, d2, d3);
  const pairMin = (d1 < 1.3 && d2 < 1.3) || (d1 < 1.3 && d3 < 1.3) || (d2 < 1.3 && d3 < 1.3);
  if (pairMin) d *= 0.88;
  return d;
}

// Smooth, discontinuity-free river valley distance for terrain height carving (prevents steep canyon cliffs & occluded water)
function riverValleyD(tx, ty) {
  const wx = tx + (fbm(tx / 52, ty / 52, SEED + 511, 3) - 0.5) * 34;
  const wy = ty + (fbm(tx / 52, ty / 52, SEED + 517, 3) - 0.5) * 34;
  const v1 = fbm(wx / 168, wy / 168, SEED + 523, 3) - 0.5;
  const w1 = 0.0115 + 0.0085 * fbm(tx / 46, ty / 46, SEED + 531, 2);
  const d1 = Math.abs(v1) / w1;
  const m2 = fbm(tx / 120, ty / 120, SEED + 547, 2);
  const v2 = fbm((wx + 86) / 102, (wy - 62) / 102, SEED + 541, 3) - 0.5;
  const w2b = 0.0102 + 0.0068 * fbm(tx / 38, ty / 38, SEED + 553, 2);
  const d2 = Math.abs(v2) / w2b + Math.max(0, 0.42 - m2) * 55;
  const curve = 32 + Math.sin(ty / 22 + (SEED % 7)) * 9 + (fbm(tx / 28, ty / 28, SEED + 563, 2) - 0.5) * 14;
  const hw3 = 1.9 + 1.45 * fbm(tx / 32, ty / 32, SEED + 569, 2);
  const d3 = Math.abs(tx - curve) / hw3;
  return Math.min(d1, d2, d3);
}

// Continuous river signed-field evaluation (world tile coords)
// Tuned for winding 2.5-4 tile streams that branch & open into 4.5-6.5 tile swimmable rivers (never overly huge).
function riverField(tx, ty) {
  let d = riverFieldRaw(tx, ty);

  // Keep starting shelter, towns, and POIs well away from rivers & streams
  const homeD = Math.hypot(tx, ty);
  if (homeD < 19) return { d: 9, depth: 0 };
  if (homeD < 25) d += (25 - homeD) * 0.32;

  if (typeof node === 'function' && typeof NC === 'number') {
    const i0 = Math.round(tx / NC), j0 = Math.round(ty / NC);
    for (let jj = j0 - 1; jj <= j0 + 1; jj++) {
      for (let ii = i0 - 1; ii <= i0 + 1; ii++) {
        const n = node(ii, jj);
        if (!n.town) continue;
        const dd = Math.hypot(tx - n.x, ty - n.y) - (n.town.R + 18);
        if (dd < 0) return { d: 9, depth: 0 };
        if (dd < 8) d += (8 - dd) * 0.35;
      }
    }
  }
  if (typeof poiCell === 'function' && typeof PC === 'number') {
    const cx0 = Math.floor(tx / PC), cy0 = Math.floor(ty / PC);
    for (let cy = cy0 - 1; cy <= cy0 + 1; cy++) {
      for (let cx = cx0 - 1; cx <= cx0 + 1; cx++) {
        const p = poiCell(cx, cy);
        if (!p) continue;
        const dx = Math.max(p.x0 - tx, 0, tx - (p.x0 + p.w));
        const dy = Math.max(p.y0 - ty, 0, ty - (p.y0 + p.h));
        const dd = Math.hypot(dx, dy);
        if (dd < 8) return { d: 9, depth: 0 };
        if (dd < 14) d += (14 - dd) * 0.32;
      }
    }
  }

  const depth = d < 1 ? Math.max(0, 1 - d) : 0;
  return { d, depth };
}

// Cached per-tile river info: kind 0=land, 1=shallow, 2=deep, depth 0..1, flow (fx, fy)
function riverInfo(tx, ty) {
  const k = tx * 65536 + ty;
  let r = RIVERCACHE.get(k);
  if (r) return r;
  const f = riverField(tx + 0.5, ty + 0.5);
  let kind = 0;
  if (f.d < 0.54) kind = 2;
  else if (f.d < 1.0) kind = 1;

  let fx = 0.35, fy = 0.93;
  if (kind > 0) {
    const eps = 1.2;
    const gx = riverField(tx + 0.5 + eps, ty + 0.5).d - riverField(tx + 0.5 - eps, ty + 0.5).d;
    const gy = riverField(tx + 0.5, ty + 0.5 + eps).d - riverField(tx + 0.5, ty + 0.5 - eps).d;
    let tx_ = -gy, ty_ = gx;
    const len = Math.hypot(tx_, ty_) || 1;
    tx_ /= len; ty_ /= len;
    if (tx_ * 0.35 + ty_ * 0.93 < 0) { tx_ = -tx_; ty_ = -ty_; }
    fx = tx_; fy = ty_;
  }
  r = { kind, depth: f.depth, fx, fy };
  if (RIVERCACHE.size > 260000) RIVERCACHE.clear();
  RIVERCACHE.set(k, r);
  return r;
}

function riverDepthAt(wx, wy) {
  const tx = Math.floor(wx / 16), ty = Math.floor(wy / 16);
  const t = tileW(tx, ty);
  if (!isWaterTile(t)) return 0;
  const f = riverField(wx / 16, wy / 16);
  return t === T.DEEP ? Math.max(0.46, f.depth) : Math.min(0.44, Math.max(0.12, f.depth));
}

function riverFlowAt(wx, wy) {
  const info = riverInfo(Math.floor(wx / 16), Math.floor(wy / 16));
  return [info.fx, info.fy];
}

function isRiverBridge(tx, ty) {
  if (typeof bridgeAt === 'function') {
    const br = bridgeAt(tx, ty);
    if (br && br.kind === 'deck') return true;
  }
  return false;
}

function isBridgeTile(tx, ty) {
  return tileW(tx, ty) === T.WOOD && isRiverBridge(tx, ty);
}

// Snap a road-river intersection onto the perpendicular primary isometric grid axis (N-S or E-W),
// raycast outward to solid dry banks (!isWater && !isShallows), add a 1-to-2-tile abutment overhang,
// and assign post-apocalyptic crossing variety (intact corduroy bridge, collapsed jump-gap bridge, or stepping-stone ford).
function planBridgeSpan(mx, my, cdx, cdy, hw, seedKey, inSafe) {
  const safe = inSafe || (() => false);
  const isWetPt = (x, y) => !safe(x, y) && riverFieldRaw(x, y) < 1.0;

  // 1. Descend riverFieldRaw gradient a few steps from (mx, my) to locate the true river centerline
  let cx0 = mx, cy0 = my;
  for (let it = 0; it < 5; it++) {
    const d0 = riverFieldRaw(cx0, cy0);
    if (d0 < 0.08) break;
    const eps = 1.0;
    const gx = riverFieldRaw(cx0 + eps, cy0) - riverFieldRaw(cx0 - eps, cy0);
    const gy = riverFieldRaw(cx0, cy0 + eps) - riverFieldRaw(cx0, cy0 - eps);
    const gl = Math.hypot(gx, gy);
    if (gl < 1e-4) break;
    const step = Math.min(1.5, d0 * 1.4);
    const nx = cx0 - (gx / gl) * step, ny = cy0 - (gy / gl) * step;
    if (riverFieldRaw(nx, ny) < d0) { cx0 = nx; cy0 = ny; } else break;
  }

  const main = hw >= 2.1;
  const bw = main ? 3 : 2;
  const maxHalf = 14;

  // Raycast helper along either axis across all bw lanes until hitting solid dry bank tiles
  const measureAxis = (alongX) => {
    const lane0 = alongX
      ? (main ? (Math.floor(cy0) - 1) : (Math.round(cy0) - 1))
      : (main ? (Math.floor(cx0) - 1) : (Math.round(cx0) - 1));
    const lane1 = lane0 + bw - 1;
    const centerIdx = Math.floor(alongX ? cx0 : cy0);

    const sliceWet = (idx) => {
      for (let l = lane0; l <= lane1; l++) {
        const px = (alongX ? idx : l) + 0.5;
        const py = (alongX ? l : idx) + 0.5;
        if (isWetPt(px, py)) return true;
      }
      return false;
    };

    // Ensure starting index is wet; if slightly off centerline, nudge up to 3 tiles
    let start = centerIdx;
    if (!sliceWet(start)) {
      let found = false;
      for (let off = 1; off <= 3 && !found; off++) {
        if (sliceWet(centerIdx + off)) { start = centerIdx + off; found = true; }
        else if (sliceWet(centerIdx - off)) { start = centerIdx - off; found = true; }
      }
      if (!found) return null;
    }

    let w0 = start, w1 = start;
    while (w0 > start - maxHalf && sliceWet(w0 - 1)) w0--;
    while (w1 < start + maxHalf && sliceWet(w1 + 1)) w1++;
    // Reject if raycast failed to reach solid dry banks on either side
    if (sliceWet(w0 - 1) || sliceWet(w1 + 1)) return null;

    const wetLen = w1 - w0 + 1;
    // Sample minimum riverFieldRaw across wet span to detect shallow vs deep channels
    let minD = 9;
    for (let idx = w0; idx <= w1; idx++) {
      for (let l = lane0; l <= lane1; l++) {
        const px = (alongX ? idx : l) + 0.5;
        const py = (alongX ? l : idx) + 0.5;
        if (!safe(px, py)) {
          const dv = riverFieldRaw(px, py);
          if (dv < minD) minD = dv;
        }
      }
    }
    return { alongX, lane0, lane1, w0, w1, wetLen, minD, sliceWet };
  };

  // 2. Measure both primary isometric axes and snap to the axis perpendicular to the river
  const axX = measureAxis(true);
  const axY = measureAxis(false);
  if (!axX && !axY) return null;
  let pick;
  if (axX && axY) {
    if (Math.abs(axX.wetLen - axY.wetLen) <= 1) {
      pick = Math.abs(cdx) >= Math.abs(cdy) ? axX : axY;
    } else {
      pick = axX.wetLen < axY.wetLen ? axX : axY;
    }
  } else {
    pick = axX || axY;
  }

  // Deterministic RNG for crossing variant selection
  const rng = mulberry(ihash(Math.round(cx0), Math.round(cy0), (SEED | 0) + 811 + (seedKey | 0)));
  const rVar = rng();
  const rGap = rng();
  const distHome = Math.hypot(cx0, cy0);

  // 3. Classify crossing variant: stepping-stone ford, collapsed bridge (jump gap), or intact corduroy bridge
  let variant = 'intact';
  if (!main && pick.wetLen <= 4 && rVar < 0.45) {
    variant = 'ford';
  } else if (!main && pick.wetLen <= 5 && pick.minD >= 0.28 && rVar < 0.35) {
    variant = 'ford';
  } else if (distHome > 45 && pick.wetLen >= 4) {
    const collapseChance = main ? 0.15 : 0.32;
    if (rVar < collapseChance) variant = 'collapsed';
  }

  // 4. Add 1-to-2-tile abutment overhang onto solid dry ground on both sides (for timber bridges)
  let s0 = pick.w0, s1 = pick.w1;
  if (variant !== 'ford') {
    // Extend deck 1 tile onto dry ground whenever a 2nd dry tile exists for the stone abutment ramp
    if (!pick.sliceWet(s0 - 1) && !pick.sliceWet(s0 - 2)) s0--;
    if (!pick.sliceWet(s1 + 1) && !pick.sliceWet(s1 + 2)) s1++;
  }

  const spanLen = s1 - s0 + 1;
  let gap0 = -1, gap1 = -1;
  if (variant === 'collapsed') {
    // Center the 1-to-2-tile missing gap strictly over the water section with >= 1 deck tile on each side
    const gapW = (spanLen >= 8 && pick.wetLen >= 5 && rGap < 0.45) ? 2 : 1;
    const midWet = Math.floor((pick.w0 + pick.w1) * 0.5);
    gap0 = Math.max(s0 + 1, Math.min(s1 - gapW, midWet - (gapW > 1 ? 1 : 0)));
    gap1 = gap0 + gapW - 1;
    let gapValid = gap0 > s0 && gap1 < s1;
    if (gapValid) {
      for (let g = gap0; g <= gap1 && gapValid; g++) {
        for (let l = pick.lane0; l <= pick.lane1; l++) {
          const px = (pick.alongX ? g : l) + 0.5, py = (pick.alongX ? l : g) + 0.5;
          if (!isWetPt(px, py)) { gapValid = false; break; }
        }
      }
    }
    if (!gapValid) { variant = 'intact'; gap0 = -1; gap1 = -1; }
  }

  const x0 = pick.alongX ? s0 : pick.lane0;
  const x1 = pick.alongX ? s1 : pick.lane1;
  const y0 = pick.alongX ? pick.lane0 : s0;
  const y1 = pick.alongX ? pick.lane1 : s1;

  return {
    alongX: pick.alongX,
    x0, x1, y0, y1,
    wet0: pick.w0, wet1: pick.w1,
    main, w: bw,
    variant, gap0, gap1
  };
}

function nearRiverWater(tx, ty) {
  if (tileW(tx, ty) === T.SHALLOW) return true;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (isWaterTile(tileW(tx + dx, ty + dy))) return true;
  }
  return false;
}

// Color interpolation helper for smooth depth-graded river water
function lerpRGB(a, b, t) {
  const u = Math.max(0, Math.min(1, t));
  return `rgb(${(a[0] + (b[0] - a[0]) * u) | 0},${(a[1] + (b[1] - a[1]) * u) | 0},${(a[2] + (b[2] - a[2]) * u) | 0})`;
}

// ================= SEAMLESS ANIMATED ISOMETRIC WATER TILE RENDERER =================
function drawWaterTile(id, tx, ty, h, sx, sy) {
  const deep = id === T.DEEP;
  const info = riverInfo(tx, ty);
  const bi = biomeRaw(tx, ty);
  const toxic = bi === 4 || bi === 6;
  const dk = typeof darkness === 'function' ? darkness() : 0;
  const storm = typeof stormNow === 'function' && stormNow();
  const tm = performance.now() / 1000;

  // Isometric diamond vertices (with +0.55px bleed so adjacent flat water tiles fuse with ZERO seams)
  const xN = sx, yN = sy;
  const xE = sx + 16, yE = sy + 8;
  const xS = sx, yS = sy + 16;
  const xW = sx - 16, yW = sy + 8;

  // Smooth continuous depth color: dusty sage-teal shallows -> muted slate-blue deep channel
  const d01 = deep ? Math.min(1, 0.48 + (info.depth - 0.45) * 0.95) : Math.min(0.46, info.depth * 0.85);
  const colShal = toxic ? [90, 114, 92] : [104, 124, 115];
  const colMid  = toxic ? [64, 96, 84]  : [74, 108, 120];
  const colDeep = toxic ? [42, 74, 68]  : [52, 86, 106];
  const baseCol = d01 < 0.5 ? lerpRGB(colShal, colMid, d01 * 2) : lerpRGB(colMid, colDeep, (d01 - 0.5) * 2);
  const hiCol = toxic ? '#9ec6a0' : (storm ? '#a8cca8' : '#c6dde2');

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(xN, yN - 0.65);
  ctx.lineTo(xE + 0.85, yE);
  ctx.lineTo(xS, yS + 0.65);
  ctx.lineTo(xW - 0.85, yW);
  ctx.closePath();
  ctx.fillStyle = baseCol;
  ctx.fill();
  ctx.clip();

  // Subtle organic depth mottling so the water reads as a single continuous stream
  const m1 = 0.06 + 0.03 * Math.sin(tm * 1.1 + tx * 0.5 + ty * 0.4);
  ctx.fillStyle = deep ? `rgba(18,38,54,${m1.toFixed(3)})` : `rgba(138,142,116,${(m1 * 0.9).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(sx + ((h % 7) - 3), sy + 8 + (((h >> 3) % 5) - 2), 11, 5.2, 0, 0, 7);
  ctx.fill();

  // Delicate swirling current loops & drift ripples (inspired by hand-painted stream swirls)
  const isx = info.fx - info.fy;
  const isy = (info.fx + info.fy) * 0.5;
  const ilen = Math.hypot(isx, isy) || 1;
  const ux = isx / ilen, uy = isy / ilen;
  const nx = -uy, ny = ux;
  const spd = deep ? 0.34 : 0.24;

  // Flowing soft current ribbons
  for (let s = 0; s < 2; s++) {
    const sh = ihash(tx + s * 17, ty - s * 13, SEED + 709);
    const phase = (tm * spd + (sh & 255) / 256) % 1;
    const along = (phase - 0.5) * 18;
    const across = (((sh >> 8) & 15) / 15 - 0.5) * 9;
    const cx = sx + ux * along + nx * across;
    const cy = sy + 8 + uy * along + ny * across;
    const fade = Math.sin(phase * Math.PI);
    const alpha = fade * (deep ? 0.19 : 0.15) * (1 - dk * 0.5);
    if (alpha > 0.015) {
      ctx.strokeStyle = hiCol;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 0.65;
      ctx.lineCap = 'round';
      if ((sh & 3) === 0) {
        // Gentle eddy swirl arc
        const rx = 3.2 + (sh & 1) * 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, rx * 0.48, 0, phase * 3, phase * 3 + 3.6);
        ctx.stroke();
      } else {
        // Soft curved stream streak
        const len = 4.6 + (sh & 3) * 1.0;
        ctx.beginPath();
        ctx.moveTo(cx - ux * len * 0.5, cy - uy * len * 0.5);
        ctx.quadraticCurveTo(cx + nx * 1.1, cy + ny * 1.1, cx + ux * len * 0.5, cy + uy * len * 0.5);
        ctx.stroke();
      }
    }
  }

  // Subtle sun/sky shimmer glint
  if ((h & 7) === 0) {
    const gph = Math.sin(tm * 2.1 + tx * 1.5 + ty * 2.1);
    if (gph > 0.45) {
      ctx.globalAlpha = (gph - 0.45) * 0.42 * (1 - dk * 0.55);
      ctx.fillStyle = storm ? '#cceec0' : '#e4f2f6';
      ctx.fillRect(sx + ((h >> 4) % 9) - 4.5, sy + 5.5 + ((h >> 8) % 5), 2.2, 0.65);
    }
  }

  // Recessed earthen bank drop-off on upper edges (NE: 0,-1 and NW: -1,0) & bridge under-structure/pilings
  const nNE = !isWaterTile(tileW(tx, ty - 1));
  const nSE = !isWaterTile(tileW(tx + 1, ty));
  const nSW = !isWaterTile(tileW(tx, ty + 1));
  const nNW = !isWaterTile(tileW(tx - 1, ty));
  const bNE = nNE && isBridgeTile(tx, ty - 1);
  const bNW = nNW && isBridgeTile(tx - 1, ty);
  const bSE = nSE && isBridgeTile(tx + 1, ty);
  const bSW = nSW && isBridgeTile(tx, ty + 1);
  const S = typeof sunState === 'function' ? sunState() : null;
  const sOffX = S ? clamp(-S.dx * S.len * 4.0, -9, 9) : 0;
  const sOffY = S ? clamp(-S.dy * S.len * 4.0, -6, 6) : 0;
  const sDropA = S ? Math.min(0.46, S.a * 0.58) : 0;

  const bankH = 3.4;
  const drawBridgeUnderEdge = (ax, ay, bx, by, shDx, darkSide, seedKey) => {
    const INK = '#17110c';
    const deckDrop = 2.6;
    // 1. Soft ambient multiply drop shadow directly beneath the elevated bridge deck (always present)
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = darkSide ? 'rgba(14,22,30,0.40)' : 'rgba(16,24,32,0.34)';
    ctx.beginPath();
    ctx.moveTo(ax, ay + 0.2);
    ctx.lineTo(bx, by + 0.2);
    ctx.lineTo(bx + shDx * 4.2, by + deckDrop + 3.8);
    ctx.lineTo(ax + shDx * 4.2, ay + deckDrop + 3.8);
    ctx.closePath();
    ctx.fill();
    // 2. Dynamic sun/moon directional multiply drop shadow offset by 2v_shadows.js (dx, dy)
    if (sDropA > 0.03) {
      const dsx = shDx * 2.2 + sOffX, dsy = deckDrop + 2.4 + Math.max(-1.2, sOffY);
      ctx.fillStyle = `rgba(10,16,30,${sDropA.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(ax, ay + 0.3);
      ctx.lineTo(bx, by + 0.3);
      ctx.lineTo(bx + dsx, by + dsy);
      ctx.lineTo(ax + dsx, ay + dsy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Heavy horizontal lower timber girder under the elevated bridge deck
    ctx.globalAlpha = 1;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(ax, ay - 0.4);
    ctx.lineTo(bx, by - 0.4);
    ctx.lineTo(bx, by + deckDrop + 0.4);
    ctx.lineTo(ax, ay + deckDrop + 0.4);
    ctx.closePath();
    ctx.fill();

    const sGr = ctx.createLinearGradient(0, Math.min(ay, by), 0, Math.max(ay, by) + deckDrop);
    sGr.addColorStop(0, darkSide ? '#4a3522' : '#5c432c');
    sGr.addColorStop(0.5, darkSide ? '#342416' : '#44301e');
    sGr.addColorStop(1, '#20150d');
    ctx.fillStyle = sGr;
    ctx.beginPath();
    ctx.moveTo(ax, ay + 0.1);
    ctx.lineTo(bx, by + 0.1);
    ctx.lineTo(bx, by + deckDrop - 0.15);
    ctx.lineTo(ax, ay + deckDrop - 0.15);
    ctx.closePath();
    ctx.fill();

    // Submerged vertical log pilings spaced cleanly along the span
    const postPositions = ((seedKey & 1) === 0) ? [0.25, 0.75] : [0.50];
    for (let pi = 0; pi < postPositions.length; pi++) {
      const t = postPositions[pi];
      const px = ax + (bx - ax) * t;
      const py = ay + (by - ay) * t + deckDrop - 0.4;
      const pw = 2.7, ph = 5.4;

      // Submerged dark piling reflection in water
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(12,20,28,0.46)';
      ctx.beginPath();
      ctx.ellipse(px + sOffX * 0.18, py + ph + 0.8, pw * 1.0, 1.4, 0, 0, 7);
      ctx.fill();
      ctx.restore();

      // Piling body (inked cylindrical vertical log)
      ctx.fillStyle = INK;
      ctx.fillRect(px - pw * 0.5 - 0.45, py - 0.3, pw + 0.9, ph + 0.5);
      const pGr = ctx.createLinearGradient(px - pw * 0.5, 0, px + pw * 0.5, 0);
      pGr.addColorStop(0, darkSide ? '#6a5038' : '#7e6044');
      pGr.addColorStop(0.5, darkSide ? '#483422' : '#58402b');
      pGr.addColorStop(1, '#24180f');
      ctx.fillStyle = pGr;
      ctx.fillRect(px - pw * 0.5, py, pw, ph);

      // 1.5-2px dark wet-wood multiply band just above the waterline + olive moss collar
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(14,20,24,0.72)';
      ctx.fillRect(px - pw * 0.5, py + ph - 2.0, pw, 2.0);
      ctx.restore();
      ctx.fillStyle = 'rgba(68,90,50,0.62)';
      ctx.fillRect(px - pw * 0.5, py + ph - 2.35, pw * 0.72, 0.9);

      // Animated pale-cyan current ripple ring & downstream V-wake around piling base
      const lap = 0.34 + 0.14 * Math.sin(tm * 2.4 + seedKey + pi * 1.7);
      const wakeCol = toxic ? '#9ec6a0' : '#b8e4ea';
      ctx.strokeStyle = wakeCol;
      ctx.globalAlpha = lap * (1 - dk * 0.45);
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.ellipse(px, py + ph + 0.1, pw * 0.88, 0.92, 0, 0, 7);
      ctx.stroke();
      // Subtle downstream wake chevrons trailing along river flow (ux, uy)
      const wPh = (tm * 0.85 + pi * 0.45) % 1;
      const wA = Math.sin(wPh * Math.PI) * 0.30 * (1 - dk * 0.45);
      if (wA > 0.03) {
        const wx0 = px + ux * (1.2 + wPh * 3.8), wy0 = py + ph + 0.2 + uy * (1.2 + wPh * 2.6);
        const spread = 1.4 + wPh * 2.0;
        ctx.globalAlpha = wA;
        ctx.lineWidth = 0.55;
        ctx.beginPath();
        ctx.moveTo(wx0 - ux * 1.2 + nx * spread, wy0 - uy * 0.9 + ny * spread);
        ctx.quadraticCurveTo(wx0, wy0, wx0 - ux * 1.2 - nx * spread, wy0 - uy * 0.9 - ny * spread);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  };

  if (bNE) {
    drawBridgeUnderEdge(xN, yN, xE, yE, -1, false, tx + ty);
  } else if (nNE) {
    // Upper-right earthen bank wall dropping into the stream
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#4c3928';
    ctx.beginPath();
    ctx.moveTo(xN, yN - 0.4);
    ctx.lineTo(xE, yE - 0.4);
    ctx.lineTo(xE, yE + bankH);
    ctx.lineTo(xN, yN + bankH);
    ctx.closePath();
    ctx.fill();
    // Top rim highlight & shadow cast onto water below the bank
    ctx.strokeStyle = '#6c563e';
    ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(xN, yN + 0.2); ctx.lineTo(xE, yE + 0.2); ctx.stroke();
    ctx.fillStyle = 'rgba(18,24,28,0.26)';
    ctx.beginPath();
    ctx.moveTo(xN, yN + bankH); ctx.lineTo(xE, yE + bankH);
    ctx.lineTo(xE - 3.5, yE + bankH + 2.4); ctx.lineTo(xN - 3.5, yN + bankH + 2.4);
    ctx.closePath(); ctx.fill();
    // Subtle waterline foam right at base of bank
    const lap = 0.25 + 0.1 * Math.sin(tm * 2.0 + tx + ty);
    ctx.strokeStyle = hiCol; ctx.globalAlpha = lap; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(xN, yN + bankH + 0.4); ctx.lineTo(xE, yE + bankH + 0.4); ctx.stroke();
  }
  if (bNW) {
    drawBridgeUnderEdge(xW, yW, xN, yN, 1, true, tx - ty);
  } else if (nNW) {
    // Upper-left earthen bank wall dropping into the stream (slightly darker in shadow)
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#3c2c1e';
    ctx.beginPath();
    ctx.moveTo(xW, yW - 0.4);
    ctx.lineTo(xN, yN - 0.4);
    ctx.lineTo(xN, yN + bankH);
    ctx.lineTo(xW, yW + bankH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5e4934';
    ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(xW, yW + 0.2); ctx.lineTo(xN, yN + 0.2); ctx.stroke();
    ctx.fillStyle = 'rgba(14,20,24,0.30)';
    ctx.beginPath();
    ctx.moveTo(xW, yW + bankH); ctx.lineTo(xN, yN + bankH);
    ctx.lineTo(xN + 3.5, yN + bankH + 2.4); ctx.lineTo(xW + 3.5, yW + bankH + 2.4);
    ctx.closePath(); ctx.fill();
    const lap = 0.22 + 0.1 * Math.sin(tm * 2.0 + tx - ty);
    ctx.strokeStyle = hiCol; ctx.globalAlpha = lap; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(xW, yW + bankH + 0.4); ctx.lineTo(xN, yN + bankH + 0.4); ctx.stroke();
  }
  if (bSE) {
    // Bridge deck is to the lower-right (+X); cast subtle ambient + directional multiply drop shadow onto water
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(14,22,30,0.28)';
    ctx.beginPath(); ctx.moveTo(xE, yE); ctx.lineTo(xS, yS); ctx.lineTo(xS - 3.6 + Math.min(0, sOffX * 0.6), yS - 1.8 + Math.min(0, sOffY * 0.5)); ctx.lineTo(xE - 3.6 + Math.min(0, sOffX * 0.6), yE - 1.8 + Math.min(0, sOffY * 0.5)); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (nSE) {
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = '#382a1d';
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(xE, yE); ctx.lineTo(xS, yS); ctx.stroke();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = hiCol; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(xE - 1.2, yE - 0.6); ctx.lineTo(xS - 1.2, yS - 0.6); ctx.stroke();
  }
  if (bSW) {
    // Bridge deck is to the lower-left (+Y); cast subtle ambient + directional multiply drop shadow onto water
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(14,22,30,0.28)';
    ctx.beginPath(); ctx.moveTo(xS, yS); ctx.lineTo(xW, yW); ctx.lineTo(xW + 3.6 + Math.max(0, sOffX * 0.6), yW - 1.8 + Math.min(0, sOffY * 0.5)); ctx.lineTo(xS + 3.6 + Math.max(0, sOffX * 0.6), yS - 1.8 + Math.min(0, sOffY * 0.5)); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (nSW) {
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = '#382a1d';
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(xS, yS); ctx.lineTo(xW, yW); ctx.stroke();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = hiCol; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(xS + 1.2, yS - 0.6); ctx.lineTo(xW + 1.2, yW - 0.6); ctx.stroke();
  }

  if (typeof crossingAt === 'function') {
    const cr = crossingAt(tx, ty);
    if (cr && cr.kind === 'ford') {
      drawFordStones(cr, tx, ty, h, sx, sy, tm, hiCol, dk);
    } else if (cr && cr.kind === 'gap') {
      drawCollapsedGapDebris(cr, tx, ty, h, sx, sy, tm, hiCol, dk);
    }
  }

  ctx.restore();
}

// Flat stepping-stone boulders & cracked concrete slabs placed across shallow stream fords
function drawFordStones(cr, tx, ty, h, sx, sy, tm, hiCol, dk) {
  const r = mulberry(ihash(tx, ty, SEED + 937));
  const INK = '#17110c';
  const cx = sx, cy = sy + 8;
  const count = 2 + (h & 1);
  for (let i = 0; i < count; i++) {
    const ox = (i === 0 ? -4.2 : i === 1 ? 4.0 : 0.2) + (r() - 0.5) * 3.0;
    const oy = (i === 0 ? -1.4 : i === 1 ? 1.5 : -0.2) + (r() - 0.5) * 2.2;
    const px = cx + ox, py = cy + oy;
    const isSlab = ((h >> (i + 2)) & 3) === 0;
    const rx = isSlab ? (4.0 + r() * 1.3) : (3.3 + r() * 1.4);
    const ry = rx * 0.52;

    // Submerged shadow in shallow water
    ctx.fillStyle = 'rgba(14,28,32,0.42)';
    ctx.beginPath(); ctx.ellipse(px + 0.4, py + 1.1, rx + 0.9, ry + 0.6, 0, 0, 7); ctx.fill();

    if (isSlab) {
      // Cracked pre-war concrete slab fragment
      const ang = (r() - 0.5) * 0.45;
      ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.roundRect(-rx - 0.4, -ry - 0.4, rx * 2 + 0.8, ry * 2 + 0.8, 0.9); ctx.fill();
      ctx.fillStyle = '#8b867c';
      ctx.beginPath(); ctx.roundRect(-rx, -ry, rx * 2, ry * 2, 0.7); ctx.fill();
      ctx.fillStyle = '#aba598';
      ctx.beginPath(); ctx.roundRect(-rx + 0.3, -ry + 0.2, rx * 1.65, ry * 1.2, 0.5); ctx.fill();
      ctx.strokeStyle = 'rgba(24,20,16,0.48)'; ctx.lineWidth = 0.45;
      ctx.beginPath(); ctx.moveTo(-rx * 0.4, -ry * 0.6); ctx.lineTo(rx * 0.2, ry * 0.7); ctx.stroke();
      ctx.restore();
    } else {
      // Flat-topped river stepping stone
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(px, py + 0.25, rx + 0.45, ry + 0.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = ['#74716a', '#66635c', '#827d73'][(h + i) % 3];
      ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(224,218,204,0.34)';
      ctx.beginPath(); ctx.ellipse(px - rx * 0.18, py - ry * 0.24, rx * 0.62, ry * 0.46, 0, 0, 7); ctx.fill();
    }

    // Animated pale waterline lap around stepping stone
    const lap = (0.24 + 0.12 * Math.sin(tm * 2.2 + tx + ty + i * 1.7)) * (1 - dk * 0.45);
    ctx.strokeStyle = hiCol; ctx.globalAlpha = lap; ctx.lineWidth = 0.55;
    ctx.beginPath(); ctx.ellipse(px, py + ry * 0.5, rx * 0.95, ry * 0.55, 0, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

// Submerged broken pilings & floating timber splinters inside a collapsed bridge gap
function drawCollapsedGapDebris(cr, tx, ty, h, sx, sy, tm, hiCol, dk) {
  const INK = '#17110c';
  const cx = sx, cy = sy + 8;
  const r = mulberry(ihash(tx, ty, SEED + 971));

  // Sunken dark plank fragments beneath the water surface
  ctx.save();
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 2; i++) {
    const px = cx + (r() - 0.5) * 10, py = cy + (r() - 0.5) * 5;
    const ang = (cr.alongX ? 0.46 : -0.46) + (r() - 0.5) * 0.6;
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
    ctx.fillStyle = '#241a12';
    ctx.fillRect(-4.5, -1.1, 9.0, 2.2);
    ctx.fillStyle = '#463322';
    ctx.fillRect(-4.0, -0.75, 8.0, 1.5);
    ctx.restore();
  }
  ctx.restore();

  // Snapped vertical timber piling stub poking out near outer bridge edges
  if (cr.isBackEdge || cr.isFrontEdge) {
    const px = cx + (r() - 0.5) * 4, py = cy + (cr.isFrontEdge ? 2.2 : -2.2);
    const pw = 2.4, ph = 3.2;
    ctx.fillStyle = INK; ctx.fillRect(px - pw * 0.5 - 0.4, py - ph - 0.3, pw + 0.8, ph + 0.8);
    ctx.fillStyle = '#523b26'; ctx.fillRect(px - pw * 0.5, py - ph, pw, ph);
    ctx.fillStyle = '#9a7e5c'; ctx.fillRect(px - pw * 0.5, py - ph, pw * 0.6, 0.9);
    const lap = (0.30 + 0.14 * Math.sin(tm * 2.5 + tx * 2 + ty)) * (1 - dk * 0.45);
    ctx.strokeStyle = hiCol; ctx.globalAlpha = lap; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.ellipse(px, py + 0.4, pw * 1.1, 1.0, 0, 0, 7); ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

// ================= COASTLINE SHADING ON ADJACENT LAND TILES =================
// Paints dark wet-earth shading and soft scalloped muddy shoreline rims onto land tiles bordering rivers.
function drawCoastlineShade(tx, ty, sx, sy) {
  const wN = isWaterTile(tileW(tx, ty - 1));
  const wE = isWaterTile(tileW(tx + 1, ty));
  const wS = isWaterTile(tileW(tx, ty + 1));
  const wW = isWaterTile(tileW(tx - 1, ty));
  if (!wN && !wE && !wS && !wW) return;

  const xN = sx, yN = sy;
  const xE = sx + 16, yE = sy + 8;
  const xS = sx, yS = sy + 16;
  const xW = sx - 16, yW = sy + 8;
  const cx = sx, cy = sy + 8;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(xN, yN);
  ctx.lineTo(xE, yE);
  ctx.lineTo(xS, yS);
  ctx.lineTo(xW, yW);
  ctx.closePath();
  ctx.clip();

  const shadeEdge = (ax, ay, bx, by, heavy) => {
    const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
    const gr = ctx.createLinearGradient(mx, my, mx + (cx - mx) * 0.72, my + (cy - my) * 0.72);
    gr.addColorStop(0, heavy ? 'rgba(42,30,19,0.52)' : 'rgba(46,34,22,0.42)');
    gr.addColorStop(0.45, 'rgba(54,40,26,0.22)');
    gr.addColorStop(1, 'rgba(54,40,26,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(sx - 17, sy - 1, 34, 18);

    // Organic scalloped dark-earth mud bumps hugging the shoreline edge
    ctx.fillStyle = heavy ? 'rgba(46,33,21,0.48)' : 'rgba(52,38,24,0.38)';
    for (let k = 0; k < 4; k++) {
      const t = (k + 0.5) / 4;
      const px = ax + (bx - ax) * t + (cx - mx) * 0.10;
      const py = ay + (by - ay) * t + (cy - my) * 0.10;
      ctx.beginPath();
      ctx.ellipse(px, py, 3.0, 1.5, 0, 0, 7);
      ctx.fill();
    }
  };

  const rev = typeof nearAbutment === 'function' && nearAbutment(tx, ty);
  const drawRevetment = (ax, ay, bx, by, seedOff) => {
    const r = mulberry(ihash(tx, ty, SEED + 911 + seedOff));
    const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
    const ix = (cx - mx) * 0.20, iy = (cy - my) * 0.20;
    // Timber retaining curb beam along the bank lip
    ctx.strokeStyle = '#17110c'; ctx.lineWidth = 2.6; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(ax + ix * 0.45, ay + iy * 0.45); ctx.lineTo(bx + ix * 0.45, by + iy * 0.45); ctx.stroke();
    ctx.strokeStyle = '#5c442d'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(ax + ix * 0.45, ay + iy * 0.45); ctx.lineTo(bx + ix * 0.45, by + iy * 0.45); ctx.stroke();
    ctx.strokeStyle = 'rgba(210,185,150,0.28)'; ctx.lineWidth = 0.45;
    ctx.beginPath(); ctx.moveTo(ax + ix * 0.45, ay + iy * 0.45 - 0.4); ctx.lineTo(bx + ix * 0.45, by + iy * 0.45 - 0.4); ctx.stroke();
    // Interlocking rocky riprap boulders reinforcing the shoreline
    for (let k = 0; k < 5; k++) {
      const t = (k + 0.35 + r() * 0.3) / 5;
      const px = ax + (bx - ax) * t + ix * (0.7 + r() * 0.8);
      const py = ay + (by - ay) * t + iy * (0.7 + r() * 0.8);
      const rx = 1.7 + r() * 1.1, ry = 1.0 + r() * 0.55;
      ctx.fillStyle = '#17110c';
      ctx.beginPath(); ctx.ellipse(px, py + 0.3, rx + 0.45, ry + 0.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = ['#7a746c', '#68625a', '#888278'][k % 3];
      ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(225,218,205,0.28)';
      ctx.beginPath(); ctx.ellipse(px - rx * 0.25, py - ry * 0.25, rx * 0.45, ry * 0.35, 0, 0, 7); ctx.fill();
    }
  };

  if (wN) { shadeEdge(xN, yN, xE, yE, false); if (rev) drawRevetment(xN, yN, xE, yE, 1); }
  if (wW) { shadeEdge(xW, yW, xN, yN, false); if (rev) drawRevetment(xW, yW, xN, yN, 2); }
  if (wE) { shadeEdge(xE, yE, xS, yS, true); if (rev) drawRevetment(xE, yE, xS, yS, 3); }
  if (wS) { shadeEdge(xS, yS, xW, yW, true); if (rev) drawRevetment(xS, yS, xW, yW, 4); }

  ctx.restore();
}

// ================= HIGH-DETAIL LOG BRIDGES OVER WATER =================
// 3x-4x supersampled hand-inked isometric corduroy log bridges:
//   - 4 tightly-fitted 3D cylindrical deck logs per tile, seamless across adjacent bridge tiles
//   - Bark ridges, wood grain, knots, sun-bleached patches, worn dust tracks & circular end-grain rings
//   - Longitudinal curb / wheel-guard logs along water edges with hemp rope lashings & riser blocks
//   - Packed-earth abutment sills where the log bridge meets dry land/roads
function logBridgeSprite(alongX, wMask, landMask, colBand, detVar, laneMode, brokenMask) {
  const lm = laneMode || 0;
  const bm = brokenMask || 0;
  const key = 'lbr3_' + (alongX ? 1 : 0) + '_' + wMask + '_' + landMask + '_' + colBand + '_' + detVar + '_' + lm + '_' + bm + '_' + K;
  let c = RPROP_CACHE.get(key);
  if (c) return c;

  const sc = Math.max(3, Math.min(4, Math.ceil(K * 1.8)));
  const lw = 38, lh = 30;
  const ox = 19, oy = 5; // screen pos of tile N corner (0,0) inside sprite

  c = document.createElement('canvas');
  c.width = Math.ceil(lw * sc);
  c.height = Math.ceil(lh * sc);
  const g = c.getContext('2d');
  g.scale(sc, sc);

  const INK = '#17110c';
  const rBand = mulberry(colBand * 173 + (alongX ? 31 : 89));
  const rDet = mulberry(colBand * 97 + detVar * 251 + wMask * 19 + (alongX ? 7 : 53));

  // Local tile (u, v) -> sprite (x, y)
  const pt = (u, v) => [ox + (u - v) * 16, oy + (u + v) * 8];

  // Neighbor outer-edge flags: bit0=N(ty-1), bit1=E(tx+1), bit2=S(ty+1), bit3=W(tx-1)
  const wN = !!(wMask & 1), wE = !!(wMask & 2), wS = !!(wMask & 4), wW = !!(wMask & 8);
  const landStart = !!(landMask & 1), landEnd = !!(landMask & 2);
  const brokenStart = !!(bm & 1), brokenEnd = !!(bm & 2);
  const [nX, nY] = pt(0, 0), [eX, eY] = pt(1, 0), [sX, sY] = pt(1, 1), [wX, wY] = pt(0, 1);

  // 4px vertical front side-apron beam dropping from elevated deck (z=+4) down to water plane (z=0)
  const dropH = typeof BRIDGE_Z === 'number' ? BRIDGE_Z : 4;
  const drawFrontApron = (a, b, darkSide) => {
    g.fillStyle = INK;
    g.beginPath();
    g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
    g.lineTo(b[0], b[1] + dropH + 0.6); g.lineTo(a[0], a[1] + dropH + 0.6);
    g.closePath(); g.fill();
    const gr = g.createLinearGradient(0, Math.min(a[1], b[1]), 0, Math.max(a[1], b[1]) + dropH);
    gr.addColorStop(0, darkSide ? '#5c432c' : '#705338');
    gr.addColorStop(0.55, darkSide ? '#3f2d1d' : '#4e3824');
    gr.addColorStop(1, '#24180f');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(a[0], a[1] + 0.3); g.lineTo(b[0], b[1] + 0.3);
    g.lineTo(b[0], b[1] + dropH); g.lineTo(a[0], a[1] + dropH);
    g.closePath(); g.fill();
    // Horizontal plank-edge shadow & subtle bolt heads
    g.strokeStyle = 'rgba(20,14,10,0.55)'; g.lineWidth = 0.6;
    g.beginPath(); g.moveTo(a[0], a[1] + 0.8); g.lineTo(b[0], b[1] + 0.8); g.stroke();
    g.fillStyle = '#201812';
    for (const bt of [0.22, 0.78]) {
      const bx = a[0] + (b[0] - a[0]) * bt, by = a[1] + (b[1] - a[1]) * bt + dropH * 0.5;
      g.fillRect(bx - 0.45, by - 0.45, 0.9, 0.9);
    }
  };
  if (alongX && wS) drawFrontApron(pt(0, 1), pt(1, 1), false);
  if (!alongX && wE) drawFrontApron(pt(1, 0), pt(1, 1), true);

  // Dark under-deck backing diamond so zero water pixels leak between plank crevices
  g.fillStyle = '#1b130d';
  g.beginPath();
  g.moveTo(nX, nY - 0.35); g.lineTo(eX + 0.5, eY); g.lineTo(sX, sY + 0.35); g.lineTo(wX - 0.5, wY);
  g.closePath();
  g.fill();

  // Palette of weathered timber tones (consistent per plank across bridge width)
  const logPalettes = [
    ['#a68660', '#846544', '#5c432a', '#2e1f13'],
    ['#987956', '#76593b', '#523b25', '#291b10'],
    ['#8d7252', '#6d5338', '#4b3622', '#26190f'],
    ['#ae8f68', '#8a6b48', '#60462c', '#302014'],
    ['#92775a', '#725940', '#4f3b28', '#281c12']
  ];

  // Draw 4 tightly-fitted engineered deck planks capped cleanly inside the side stringers
  const numLogs = 4;
  const endCapA = alongX ? wN : wW;
  const endCapB = alongX ? wS : wE;

  for (let i = 0; i < numLogs; i++) {
    const pal = logPalettes[(Math.floor(rBand() * logPalettes.length) + i) % logPalettes.length];
    const t0 = i / numLogs;
    const t1 = (i + 1) / numLogs;
    const tm = (t0 + t1) * 0.5;
    // Flush cleanly under the continuous longitudinal side stringer beams
    const stagA = endCapA ? 0.04 : -0.02;
    const stagB = endCapB ? 0.96 : 1.02;

    let p00, p10, p11, p01;
    if (alongX) {
      p00 = pt(t0, stagA); p10 = pt(t1, stagA); p11 = pt(t1, stagB); p01 = pt(t0, stagB);
    } else {
      p00 = pt(stagA, t0); p10 = pt(stagA, t1); p11 = pt(stagB, t1); p01 = pt(stagB, t0);
    }

    const logPoly = () => {
      g.beginPath();
      g.moveTo(p00[0], p00[1]); g.lineTo(p10[0], p10[1]);
      g.lineTo(p11[0], p11[1]); g.lineTo(p01[0], p01[1]);
      g.closePath();
    };

    const gx0 = (p00[0] + p01[0]) * 0.5, gy0 = (p00[1] + p01[1]) * 0.5;
    const gx1 = (p10[0] + p11[0]) * 0.5, gy1 = (p10[1] + p11[1]) * 0.5;
    const gr = g.createLinearGradient(gx0, gy0, gx1, gy1);
    gr.addColorStop(0.0, pal[3]);
    gr.addColorStop(0.14, pal[1]);
    gr.addColorStop(0.36, pal[0]);
    gr.addColorStop(0.72, pal[1]);
    gr.addColorStop(0.90, pal[2]);
    gr.addColorStop(1.0, pal[3]);

    logPoly();
    g.fillStyle = gr;
    g.fill();

    g.save();
    logPoly();
    g.clip();

    // Sunlit top specular wood ridge along plank bevel
    const cA = alongX ? pt(t0 + (t1 - t0) * 0.28, stagA) : pt(stagA, t0 + (t1 - t0) * 0.28);
    const cB = alongX ? pt(t0 + (t1 - t0) * 0.28, stagB) : pt(stagB, t0 + (t1 - t0) * 0.28);
    g.strokeStyle = 'rgba(232,208,172,0.22)';
    g.lineWidth = 0.6;
    g.beginPath(); g.moveTo(cA[0], cA[1]); g.lineTo(cB[0], cB[1]); g.stroke();

    // Lengthwise wood-grain & weathered split lines
    for (let k = 0; k < 3; k++) {
      const f = 0.2 + k * 0.28 + (rDet() - 0.5) * 0.08;
      const gA = alongX ? pt(t0 + (t1 - t0) * f, stagA + rDet() * 0.12) : pt(stagA + rDet() * 0.12, t0 + (t1 - t0) * f);
      const gB = alongX ? pt(t0 + (t1 - t0) * f, stagB - rDet() * 0.12) : pt(stagB - rDet() * 0.12, t0 + (t1 - t0) * f);
      g.strokeStyle = k === 1 ? 'rgba(28,18,10,0.44)' : 'rgba(38,26,16,0.32)';
      g.lineWidth = k === 1 ? 0.50 : 0.34;
      g.beginPath(); g.moveTo(gA[0], gA[1]); g.lineTo(gB[0], gB[1]); g.stroke();
    }

    // Occasional knot
    if (rDet() < 0.34) {
      const ks = 0.22 + rDet() * 0.56;
      const kp = alongX ? pt(t0 + (t1 - t0) * 0.45, ks) : pt(ks, t0 + (t1 - t0) * 0.45);
      g.fillStyle = '#2d1e12';
      g.beginPath(); g.ellipse(kp[0], kp[1], 1.0, 0.5, alongX ? -0.46 : 0.46, 0, 7); g.fill();
    }

    // Subtle rusty spike heads near outer edges
    if (endCapA || endCapB) {
      const sp = alongX ? pt(tm, endCapA ? 0.16 : 0.84) : pt(endCapA ? 0.16 : 0.84, tm);
      g.fillStyle = '#241810'; g.fillRect(sp[0] - 0.35, sp[1] - 0.35, 0.7, 0.7);
    }

    g.restore();

    // Crisp dark multiply seam between planks
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.strokeStyle = 'rgba(20,14,10,0.78)';
    g.lineWidth = 0.72;
    g.beginPath();
    g.moveTo(p00[0], p00[1]); g.lineTo(p01[0], p01[1]);
    g.moveTo(p10[0], p10[1]); g.lineTo(p11[0], p11[1]);
    g.stroke();
    g.restore();
  }

  // Subtle per-tile hash brightness variation so repeated tiles feel hand-built
  g.save();
  g.beginPath(); g.moveTo(nX, nY); g.lineTo(eX, eY); g.lineTo(sX, sY); g.lineTo(wX, wY); g.closePath(); g.clip();
  const varTint = ((colBand * 3 + detVar) % 4);
  if (varTint === 0) {
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = 'rgba(195,185,175,0.22)';
    g.fillRect(0, 0, lw, lh);
  } else if (varTint === 2) {
    g.globalCompositeOperation = 'screen';
    g.fillStyle = 'rgba(255,240,215,0.06)';
    g.fillRect(0, 0, lw, lh);
  }

  // Worn wheel ruts & faded ochre center markings on main road bridges
  if (lm === 1) {
    // Center lane of 3-tile main road bridge: twin worn wheel ruts + weathered yellow dashed center line
    const drawRut = (vPos) => {
      const a = alongX ? pt(0, vPos) : pt(vPos, 0);
      const b = alongX ? pt(1, vPos) : pt(vPos, 1);
      g.save(); g.globalCompositeOperation = 'multiply';
      g.strokeStyle = 'rgba(54,44,34,0.34)'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      g.restore();
    };
    drawRut(0.18); drawRut(0.82);
    // Faded center dash on alternating tiles
    if ((colBand & 1) === 0) {
      const da = alongX ? pt(0.18, 0.5) : pt(0.5, 0.18);
      const db = alongX ? pt(0.82, 0.5) : pt(0.5, 0.82);
      g.strokeStyle = 'rgba(212,180,96,0.34)'; g.lineWidth = 1.15; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(da[0], da[1]); g.lineTo(db[0], db[1]); g.stroke();
    }
  } else if (lm === 2) {
    // Outer lane of main road bridge: worn wheel rut along the inner half
    const vPos = (alongX ? wN : wW) ? 0.72 : 0.28;
    const a = alongX ? pt(0, vPos) : pt(vPos, 0);
    const b = alongX ? pt(1, vPos) : pt(vPos, 1);
    g.save(); g.globalCompositeOperation = 'multiply';
    g.strokeStyle = 'rgba(54,44,34,0.28)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    g.restore();
  }
  g.restore();

  // Continuous longitudinal side stringer / curb beam capping raw plank ends along both outer edges
  const drawStringerBeam = (a, b, isFront) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const lift = isFront ? -1.35 : -1.15;
    const ax = a[0] - ux * 0.8, ay = a[1] - uy * 0.8 + lift;
    const bx = b[0] + ux * 0.8, by = b[1] + uy * 0.8 + lift;

    // Contact multiply shadow cast onto deck planks beneath stringer
    g.save(); g.globalCompositeOperation = 'multiply';
    g.strokeStyle = 'rgba(20,14,10,0.56)'; g.lineWidth = 3.2; g.lineCap = 'butt';
    g.beginPath(); g.moveTo(ax, ay + 1.5); g.lineTo(bx, by + 1.5); g.stroke();
    g.restore();

    // Heavy continuous squared timber stringer beam
    g.strokeStyle = INK; g.lineWidth = 3.2; g.lineCap = 'butt';
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    g.strokeStyle = isFront ? '#543c26' : '#4a3420'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(ax, ay + 0.12); g.lineTo(bx, by + 0.12); g.stroke();
    g.strokeStyle = isFront ? '#846544' : '#74583a'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(ax, ay - 0.18); g.lineTo(bx, by - 0.18); g.stroke();
    g.strokeStyle = '#baa078'; g.lineWidth = 0.62;
    g.beginPath(); g.moveTo(ax, ay - 0.6); g.lineTo(bx, by - 0.6); g.stroke();
  };

  if (alongX) {
    if (wN) drawStringerBeam(pt(0, 0.06), pt(1, 0.06), false);
    if (wS) drawStringerBeam(pt(0, 0.94), pt(1, 0.94), true);
  } else {
    if (wW) drawStringerBeam(pt(0.06, 0), pt(0.06, 1), false);
    if (wE) drawStringerBeam(pt(0.94, 0), pt(0.94, 1), true);
  }

  // Crisp dark multiply expansion joint where timber deck meets stone/concrete abutment
  const drawAbutSeam = (a, b) => {
    g.save(); g.globalCompositeOperation = 'multiply';
    g.strokeStyle = 'rgba(18,14,12,0.72)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    g.restore();
  };
  if (alongX) {
    if (landStart && !brokenStart) drawAbutSeam(pt(0, 0), pt(0, 1));
    if (landEnd && !brokenEnd) drawAbutSeam(pt(1, 0), pt(1, 1));
  } else {
    if (landStart && !brokenStart) drawAbutSeam(pt(0, 0), pt(1, 0));
    if (landEnd && !brokenEnd) drawAbutSeam(pt(0, 1), pt(1, 1));
  }

  // Jagged splintered fracture edge where a collapsed bridge breaks off over the water gap
  const drawBrokenEdge = (isEnd) => {
    const edgeT = isEnd ? 0.94 : 0.06;
    const dir = isEnd ? -1 : 1;
    const pA = alongX ? pt(edgeT, 0.04) : pt(0.04, edgeT);
    const pB = alongX ? pt(edgeT, 0.96) : pt(0.96, edgeT);
    g.strokeStyle = INK; g.lineWidth = 2.0; g.lineCap = 'round';
    g.beginPath(); g.moveTo(pA[0], pA[1]); g.lineTo(pB[0], pB[1]); g.stroke();
    // Jagged splinter teeth & snapped plank shadow along the collapse lip
    for (let k = 0; k < 5; k++) {
      const f = 0.10 + k * 0.20;
      const jut = (0.08 + ((k * 3 + detVar) % 3) * 0.05) * dir;
      const sA = alongX ? pt(edgeT, f) : pt(f, edgeT);
      const sB = alongX ? pt(edgeT + jut, f + 0.04) : pt(f + 0.04, edgeT + jut);
      g.strokeStyle = INK; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(sA[0], sA[1]); g.lineTo(sB[0], sB[1]); g.stroke();
      g.strokeStyle = '#c4a67c'; g.lineWidth = 0.75;
      g.beginPath(); g.moveTo(sA[0], sA[1] - 0.15); g.lineTo(sB[0], sB[1] - 0.15); g.stroke();
    }
  };
  if (brokenStart) drawBrokenEdge(false);
  if (brokenEnd) drawBrokenEdge(true);

  c.lw = lw; c.lh = lh; c.ox = ox; c.oy = oy;
  RPROP_CACHE.set(key, c);
  return c;
}

function drawLogBridgeTile(tx, ty, h, sx, sy) {
  const br = typeof bridgeAt === 'function' ? bridgeAt(tx, ty) : null;
  let alongX = true, wMask = 0, landMask = 0, laneMode = 0, brokenMask = 0;
  if (br && br.kind === 'deck') {
    alongX = br.alongX;
    if (alongX) {
      wMask = (br.isBackEdge ? 1 : 0) | (br.isFrontEdge ? 4 : 0);
      if (tx === br.x0) landMask |= 1;
      if (tx === br.x1) landMask |= 2;
    } else {
      wMask = (br.isBackEdge ? 8 : 0) | (br.isFrontEdge ? 2 : 0);
      if (ty === br.y0) landMask |= 1;
      if (ty === br.y1) landMask |= 2;
    }
    if (br.brokenStart) brokenMask |= 1;
    if (br.brokenEnd) brokenMask |= 2;
    if (br.main) laneMode = (br.w === 3 && br.lane === 1) ? 1 : 2;
  }

  const colBand = ((alongX ? tx : ty) & 3);
  const detVar = ((alongX ? ty : tx) & 1);
  const spr = logBridgeSprite(alongX, wMask, landMask, colBand, detVar, laneMode, brokenMask);
  const sm = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(spr, RP(sx - spr.ox), RP(sy - spr.oy), spr.lw, spr.lh);
  ctx.imageSmoothingEnabled = sm;
}

// Stone/concrete 1-tile ramp abutment smoothly bridging road (z=0) to elevated bridge deck (z=+4)
function drawBridgeAbutmentTile(br, tx, ty, h, sx, sy) {
  const Z = typeof BRIDGE_Z === 'number' ? BRIDGE_Z : 4;
  // sy already reflects center terrainZ (+Z/2), so ground plane z=0 is at sy0 = sy + Z/2
  const sy0 = sy + Z * 0.5;
  const pt3 = (u, v, z) => [sx + (u - v) * 16, sy0 + (u + v) * 8 - z];
  const zAt = (u, v) => {
    const f = br.alongX ? u : v;
    return Z * (br.endSide < 0 ? f : (1 - f));
  };
  const p00 = pt3(0, 0, zAt(0, 0)), p10 = pt3(1, 0, zAt(1, 0)), p11 = pt3(1, 1, zAt(1, 1)), p01 = pt3(0, 1, zAt(0, 1));
  const INK = '#17110c';

  ctx.save();
  // Tapered concrete side retaining wing-walls on front-facing outer edges (0px at road -> 4px at deck)
  const drawWing = (u0, v0, u1, v1, col) => {
    const aT = pt3(u0, v0, zAt(u0, v0)), bT = pt3(u1, v1, zAt(u1, v1));
    const aB = pt3(u0, v0, 0), bB = pt3(u1, v1, 0);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(aT[0], aT[1]); ctx.lineTo(bT[0], bT[1]); ctx.lineTo(bB[0], bB[1]); ctx.lineTo(aB[0], aB[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.stroke();
  };
  if (br.alongX && br.isFrontEdge) drawWing(0, 1, 1, 1, '#58534c');
  if (!br.alongX && br.isFrontEdge) drawWing(1, 0, 1, 1, '#4a4640');

  // Main sloped stone/concrete abutment slab
  ctx.beginPath(); ctx.moveTo(p00[0], p00[1]); ctx.lineTo(p10[0], p10[1]); ctx.lineTo(p11[0], p11[1]); ctx.lineTo(p01[0], p01[1]); ctx.closePath();
  const gr = ctx.createLinearGradient(p00[0], p00[1], p11[0], p11[1]);
  const shade = ((h & 3) - 1.5) * 4;
  const c0 = `rgb(${(134 + shade) | 0},${(128 + shade) | 0},${(118 + shade) | 0})`;
  const c1 = `rgb(${(110 + shade) | 0},${(105 + shade) | 0},${(97 + shade) | 0})`;
  gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  ctx.fillStyle = gr; ctx.fill();

  ctx.save(); ctx.clip();
  // Stone/concrete expansion joint grooves across the slab
  ctx.strokeStyle = 'rgba(26,22,18,0.42)'; ctx.lineWidth = 0.65;
  for (const frac of [0.33, 0.67]) {
    const a = br.alongX ? pt3(frac, 0, zAt(frac, 0)) : pt3(0, frac, zAt(0, frac));
    const b = br.alongX ? pt3(frac, 1, zAt(frac, 1)) : pt3(1, frac, zAt(1, frac));
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  // Worn wheel tracks on main road abutments
  if (br.main) {
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.strokeStyle = 'rgba(58,52,46,0.30)'; ctx.lineWidth = 2.2;
    const lanes = (br.w === 3 && br.lane === 1) ? [0.18, 0.82] : [br.isBackEdge ? 0.72 : 0.28];
    for (const lp of lanes) {
      const a = br.alongX ? pt3(0, lp, zAt(0, lp)) : pt3(lp, 0, zAt(lp, 0));
      const b = br.alongX ? pt3(1, lp, zAt(1, lp)) : pt3(lp, 1, zAt(lp, 1));
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    ctx.restore();
  }
  // Raised stone curb lip along outer edges of the abutment
  const drawCurb = (u0, v0, u1, v1) => {
    const a = pt3(u0, v0, zAt(u0, v0) + 0.6), b = pt3(u1, v1, zAt(u1, v1) + 0.6);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = '#928c80'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 0.15); ctx.lineTo(b[0], b[1] - 0.15); ctx.stroke();
  };
  if (br.alongX) {
    if (br.isBackEdge) drawCurb(0, 0.05, 1, 0.05);
    if (br.isFrontEdge) drawCurb(0, 0.95, 1, 0.95);
  } else {
    if (br.isBackEdge) drawCurb(0.05, 0, 0.05, 1);
    if (br.isFrontEdge) drawCurb(0.95, 0, 0.95, 1);
  }
  // Dark joint seam where concrete abutment meets the timber deck edge
  const deckEdgeA = br.alongX ? (br.endSide < 0 ? p10 : p00) : (br.endSide < 0 ? p01 : p00);
  const deckEdgeB = br.alongX ? (br.endSide < 0 ? p11 : p01) : (br.endSide < 0 ? p11 : p10);
  ctx.strokeStyle = 'rgba(20,16,12,0.68)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(deckEdgeA[0], deckEdgeA[1]); ctx.lineTo(deckEdgeB[0], deckEdgeB[1]); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// Depth-sorted low wooden guardrails & timber posts along outer edges of bridges
// Back rails sort behind entities; front rails sort in front to occlude lower legs cleanly
function pushBridgeRails(D, toS, tx0, tx1, ty0, ty1) {
  if (typeof bridgeAt !== 'function') return;
  const INK = '#17110c';
  for (let ty = ty0; ty <= ty1; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      const br = bridgeAt(tx, ty);
      if (!br || br.kind !== 'deck' || (!br.isBackEdge && !br.isFrontEdge)) continue;
      const alongX = br.alongX;
      const drawRail = (isFront) => {
        const edgeFrac = isFront ? 0.94 : 0.06;
        const t0 = br.brokenStart ? 0.14 : 0;
        const t1 = br.brokenEnd ? 0.86 : 1;
        const wx0 = (alongX ? (tx + t0) : (tx + edgeFrac)) * 16;
        const wy0 = (alongX ? (ty + edgeFrac) : (ty + t0)) * 16;
        const wx1 = (alongX ? (tx + t1) : (tx + edgeFrac)) * 16;
        const wy1 = (alongX ? (ty + edgeFrac) : (ty + t1)) * 16;
        const [ax, ay] = toS(wx0, wy0);
        const [bx, by] = toS(wx1, wy1);
        const postH = 7.2, rTop = 6.2, rMid = 3.2;
        ctx.save();
        // Horizontal mid & top wooden rails
        for (const rh of [rMid, rTop]) {
          ctx.strokeStyle = INK; ctx.lineWidth = 2.1; ctx.lineCap = 'butt';
          ctx.beginPath(); ctx.moveTo(ax, ay - rh); ctx.lineTo(bx, by - rh); ctx.stroke();
          ctx.strokeStyle = isFront ? '#7e5f40' : '#6c5036'; ctx.lineWidth = 1.15;
          ctx.beginPath(); ctx.moveTo(ax, ay - rh - 0.1); ctx.lineTo(bx, by - rh - 0.1); ctx.stroke();
          ctx.strokeStyle = 'rgba(224,200,164,0.34)'; ctx.lineWidth = 0.45;
          ctx.beginPath(); ctx.moveTo(ax, ay - rh - 0.55); ctx.lineTo(bx, by - rh - 0.55); ctx.stroke();
        }
        // Sturdy vertical railing posts at start of tile (and end on final/broken span tile)
        const posts = [0.06];
        if (br.spanIdx === br.spanLen - 1 || br.brokenEnd) posts.push(0.94);
        for (const pt_ of posts) {
          const px = ax + (bx - ax) * pt_, py = ay + (by - ay) * pt_;
          ctx.fillStyle = INK; ctx.fillRect(px - 1.3, py - postH - 0.5, 2.6, postH + 1.0);
          ctx.fillStyle = isFront ? '#8a6948' : '#74563a'; ctx.fillRect(px - 0.85, py - postH, 1.0, postH);
          ctx.fillStyle = '#4e3722'; ctx.fillRect(px + 0.15, py - postH, 0.7, postH);
          ctx.fillStyle = '#baa078'; ctx.fillRect(px - 0.85, py - postH, 1.7, 0.85);
        }
        ctx.restore();
      };
      if (br.isBackEdge) {
        const keyB = (alongX ? (tx + 0.5) : (tx + 0.04)) * 16 + (alongX ? (ty + 0.04) : (ty + 0.5)) * 16;
        D.push({ y: keyB, f: () => drawRail(false) });
      }
      if (br.isFrontEdge) {
        const keyF = (alongX ? (tx + 0.5) : (tx + 0.96)) * 16 + (alongX ? (ty + 0.96) : (ty + 0.5)) * 16 + 0.6;
        D.push({ y: keyF, f: () => drawRail(true) });
      }
    }
  }
}

// ================= HAND-INKED WATER & RIVERBANK ASSETS =================
// 3x-5x supersampled procedural sprites matching Dustbound's #17110c ink outlines & weathered palette:
//   - reeds (6 variants): layered tapered sedge blades, dry broken stalks, velvet cattails w/ seed fluff & plumes
//   - riverrock (6 variants): multi-stone faceted river boulders, wet sheen, olive river moss & submerged bases
//   - driftwood (6 variants): 3D cylindrical weathered floating logs w/ bark, tree-ring ends, knots, stubs & moss
function riverPropSprite(kind, v) {
  const nVar = 6;
  const idx = ((v | 0) % nVar + nVar) % nVar;
  const key = kind + '_' + idx + '_' + K;
  let c = RPROP_CACHE.get(key);
  if (c) return c;
  const sc = Math.max(3, Math.min(5, Math.ceil(K * 2.0)));
  let lw = 28, lh = 30, pad = 5;
  if (kind === 'reeds') { lw = 28; lh = 30; pad = 5; }
  else if (kind === 'riverrock') { lw = 28; lh = 20; pad = 5; }
  else if (kind === 'driftwood') { lw = 34; lh = 20; pad = 5; }

  c = document.createElement('canvas');
  c.width = Math.ceil(lw * sc);
  c.height = Math.ceil(lh * sc);
  const g = c.getContext('2d');
  g.scale(sc, sc);
  const r = mulberry(idx * 131 + (kind === 'reeds' ? 17 : kind === 'riverrock' ? 53 : 97));
  const INK = '#17110c';

  if (kind === 'reeds') {
    const bx = lw / 2, by = lh - pad;

    // 1. Submerged root shadow + faint water reflection streaks beneath the tuft
    g.fillStyle = 'rgba(14,24,22,0.34)';
    g.beginPath(); g.ellipse(bx, by + 0.8, 7.2, 2.4, 0, 0, 7); g.fill();
    for (let i = 0; i < 6; i++) {
      const rx = bx + (i - 2.5) * 1.8 + (r() - 0.5) * 0.8;
      g.strokeStyle = 'rgba(18,32,26,0.28)';
      g.lineWidth = 0.85;
      g.beginPath(); g.moveTo(rx, by + 0.2); g.lineTo(rx + (r() - 0.5) * 1.2, by + 2.8 + r() * 1.4); g.stroke();
    }
    // Floating duckweed / mossy sediment flecks around base
    for (let i = 0; i < 7; i++) {
      const fx = bx + (r() - 0.5) * 11.5, fy = by + (r() - 0.5) * 2.6;
      g.fillStyle = i % 2 === 0 ? 'rgba(92,110,58,0.58)' : 'rgba(62,78,42,0.50)';
      g.beginPath(); g.ellipse(fx, fy, 0.75 + r() * 0.45, 0.35 + r() * 0.2, r() * 3, 0, 7); g.fill();
    }

    // Helper: draw a true tapered sedge blade polygon with ink outline, midrib highlight & dry tip
    const drawBlade = (sx_, sy_, mx, my, ex, ey, baseW, fillCol, hiCol, tipCol) => {
      const dx1 = mx - sx_, dy1 = my - sy_, l1 = Math.hypot(dx1, dy1) || 1;
      const nx1 = -dy1 / l1, ny1 = dx1 / l1;
      const dx2 = ex - mx, dy2 = ey - my, l2 = Math.hypot(dx2, dy2) || 1;
      const nx2 = -dy2 / l2, ny2 = dx2 / l2;
      const hw0 = baseW * 0.5, hw1 = baseW * 0.32;

      const bladePath = () => {
        g.beginPath();
        g.moveTo(sx_ - nx1 * hw0, sy_ - ny1 * hw0);
        g.quadraticCurveTo(mx - nx2 * hw1, my - ny2 * hw1, ex, ey);
        g.quadraticCurveTo(mx + nx2 * hw1, my + ny2 * hw1, sx_ + nx1 * hw0, sy_ + ny1 * hw0);
        g.closePath();
      };
      bladePath();
      g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 0.72; g.lineJoin = 'round';
      g.stroke();
      g.fillStyle = fillCol;
      g.fill();

      // Sunlit central midrib ridge
      g.strokeStyle = hiCol;
      g.lineWidth = 0.36;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(sx_ - nx1 * hw0 * 0.2, sy_ - ny1 * hw0 * 0.2);
      g.quadraticCurveTo(mx - nx2 * hw1 * 0.15, my - ny2 * hw1 * 0.15, ex * 0.85 + mx * 0.15, ey * 0.85 + my * 0.15);
      g.stroke();

      // Subtle sun-parched golden tip
      if (tipCol) {
        g.strokeStyle = tipCol;
        g.lineWidth = 0.48;
        g.beginPath();
        g.moveTo(mx * 0.35 + ex * 0.65, my * 0.35 + ey * 0.65);
        g.lineTo(ex, ey);
        g.stroke();
      }
    };

    // 2. Back layer: shaded olive reeds + bent/broken parched wasteland stalks
    const backN = 7 + (idx % 3);
    for (let i = 0; i < backN; i++) {
      const f = (i / (backN - 1)) * 2 - 1;
      const sx_ = bx + f * 5.2 + (r() - 0.5) * 1.4;
      const h_ = 11.5 + r() * 8.5 - Math.abs(f) * 2.5;
      const lean = f * (4.2 + r() * 3.2) + (r() - 0.5) * 2.2;
      const isDry = r() < 0.34;
      const mx = sx_ + lean * 0.42, my = by - h_ * 0.62;
      const ex = sx_ + lean, ey = by - h_;
      drawBlade(sx_, by + 0.3, mx, my, ex, ey, 1.35 + r() * 0.4,
        isDry ? '#6b5a3a' : '#3a462a',
        isDry ? '#8c7850' : '#53623c',
        isDry ? '#a48e60' : '#767a4c');

      // Occasional kinked/snapped reed blade drooping over the water
      if (r() < 0.22) {
        const kx = sx_ + lean * 0.62, ky = by - h_ * 0.64;
        const dropX = kx + (f >= 0 ? 1 : -1) * (2.6 + r() * 2.2);
        const dropY = ky + 2.8 + r() * 2.5;
        g.strokeStyle = INK; g.lineWidth = 1.05; g.lineCap = 'round';
        g.beginPath(); g.moveTo(kx, ky); g.lineTo(dropX, dropY); g.stroke();
        g.strokeStyle = '#7e6c46'; g.lineWidth = 0.52;
        g.beginPath(); g.moveTo(kx, ky); g.lineTo(dropX, dropY); g.stroke();
      }
    }

    // 3. Cattail stalks & Phragmites feathery reed plumes (2-4 per clump)
    const numCattails = idx === 3 ? 2 : idx === 5 ? 4 : 3;
    for (let ci = 0; ci < numCattails; ci++) {
      const f = numCattails === 1 ? 0 : (ci / (numCattails - 1)) * 2 - 1;
      const sx_ = bx + f * 3.4 + (r() - 0.5) * 1.2;
      const h_ = 14.5 + r() * 7.2 - Math.abs(f) * 1.4;
      const lean = f * (2.4 + r() * 1.8) + (r() - 0.5) * 1.4;
      const mx = sx_ + lean * 0.45, my = by - h_ * 0.55;
      const ex = sx_ + lean, ey = by - h_;

      // Rigid reed stalk
      g.lineCap = 'round';
      g.strokeStyle = INK; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(sx_, by + 0.2); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      g.strokeStyle = '#56643a'; g.lineWidth = 0.78;
      g.beginPath(); g.moveTo(sx_, by + 0.2); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();

      const isPlume = (idx >= 2 && ci === numCattails - 1 && r() < 0.65);
      const tHead = 0.77;
      const hx = (1 - tHead) * (1 - tHead) * sx_ + 2 * (1 - tHead) * tHead * mx + tHead * tHead * ex;
      const hy = (1 - tHead) * (1 - tHead) * (by + 0.2) + 2 * (1 - tHead) * tHead * my + tHead * tHead * ey;
      const ang = Math.atan2(ey - my, ex - mx);

      if (isPlume) {
        // Feathery golden-tan Phragmites reed seed panicle
        g.save();
        g.translate(hx, hy);
        g.rotate(ang + Math.PI / 2);
        for (let p = -3; p <= 3; p++) {
          const py = p * 0.65;
          const sp = (3.4 - Math.abs(p) * 0.55) * 0.65;
          g.strokeStyle = INK; g.lineWidth = 0.9;
          g.beginPath(); g.moveTo(0, py); g.lineTo(-sp, py - 1.2); g.moveTo(0, py); g.lineTo(sp, py - 1.2); g.stroke();
          g.strokeStyle = p % 2 === 0 ? '#a8966a' : '#8a7852'; g.lineWidth = 0.48;
          g.beginPath(); g.moveTo(0, py); g.lineTo(-sp, py - 1.2); g.moveTo(0, py); g.lineTo(sp, py - 1.2); g.stroke();
        }
        g.restore();
      } else {
        // Detailed velvet cylindrical cattail spike
        g.save();
        g.translate(hx, hy);
        g.rotate(ang + Math.PI / 2);
        // Protruding slender male flower spike tip above cylinder
        g.strokeStyle = INK; g.lineWidth = 0.85;
        g.beginPath(); g.moveTo(0, -2.6); g.lineTo(0, -4.6); g.stroke();
        g.strokeStyle = '#9e8c62'; g.lineWidth = 0.42;
        g.beginPath(); g.moveTo(0, -2.6); g.lineTo(0, -4.5); g.stroke();

        // Inked cylindrical velvet head
        g.fillStyle = INK;
        g.beginPath(); g.roundRect(-1.45, -2.9, 2.9, 5.6, 1.2); g.fill();
        const cGr = g.createLinearGradient(-1.1, 0, 1.1, 0);
        cGr.addColorStop(0, '#784c2e');
        cGr.addColorStop(0.42, '#52311c');
        cGr.addColorStop(1, '#2b180d');
        g.fillStyle = cGr;
        g.beginPath(); g.roundRect(-1.02, -2.45, 2.04, 4.7, 0.85); g.fill();

        // Subtle horizontal velvet texture rings
        g.strokeStyle = 'rgba(20,10,6,0.34)'; g.lineWidth = 0.3;
        for (let ry = -1.6; ry <= 1.6; ry += 0.8) {
          g.beginPath(); g.moveTo(-0.9, ry); g.lineTo(0.9, ry); g.stroke();
        }
        // Sunlit warm left highlight
        g.fillStyle = 'rgba(210,164,118,0.28)';
        g.beginPath(); g.ellipse(-0.45, -0.5, 0.28, 1.5, 0, 0, 7); g.fill();

        // Bursting pale cottony seed fluff tuft on select mature cattails
        if ((idx + ci) % 3 === 0) {
          g.fillStyle = INK;
          g.beginPath(); g.arc(0.95, -0.6, 0.95, 0, 7); g.arc(1.25, 0.1, 0.72, 0, 7); g.fill();
          g.fillStyle = '#d4cab2';
          g.beginPath(); g.arc(0.92, -0.6, 0.68, 0, 7); g.arc(1.22, 0.1, 0.48, 0, 7); g.fill();
        }
        g.restore();
      }
    }

    // 4. Front layer: bright sunlit olive-sage blades catching top-left light
    const frontN = 7 + (idx % 2);
    for (let i = 0; i < frontN; i++) {
      const f = (i / (frontN - 1)) * 2 - 1;
      const sx_ = bx + f * 4.5 + (r() - 0.5) * 1.1;
      const h_ = 8.5 + r() * 7.5 - Math.abs(f) * 1.8;
      const lean = f * (4.6 + r() * 2.8) + (r() - 0.5) * 1.6;
      const mx = sx_ + lean * 0.48, my = by - h_ * 0.6;
      const ex = sx_ + lean, ey = by - h_;
      const pal = i % 3 === 0 ? ['#647044', '#8b985e', '#b4a46e'] : i % 3 === 1 ? ['#526038', '#76844e', '#9e9262'] : ['#767848', '#989a60', '#baa872'];
      drawBlade(sx_, by + 0.4, mx, my, ex, ey, 1.3 + r() * 0.35, pal[0], pal[1], pal[2]);
    }

    // Crisp wet waterline collar across reed stems
    g.strokeStyle = 'rgba(204,232,238,0.34)';
    g.lineWidth = 0.55;
    g.beginPath(); g.ellipse(bx, by + 0.5, 5.8, 1.6, 0, 0.2, Math.PI - 0.2); g.stroke();

  } else if (kind === 'riverrock') {
    const bx = lw / 2, by = lh - pad - 1.2;

    // Helper: draw a richly faceted, mossy, wet river boulder
    const drawBoulder = (cx, cy, rx, ry, bSeed, mossAmt, flatTop) => {
      const rb = mulberry(bSeed);
      // Submerged dark stone silhouette beneath water surface
      g.fillStyle = 'rgba(14,28,34,0.40)';
      g.beginPath(); g.ellipse(cx + 0.3, cy + ry * 0.62, rx + 1.5, ry * 0.62, 0, 0, 7); g.fill();

      // Organic craggy yet water-smoothed boulder silhouette
      const pts = [];
      const N = 14;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * 6.28318;
        const sinA = Math.sin(a), cosA = Math.cos(a);
        let radX = rx, radY = ry;
        if (sinA > 0) radY *= 0.64; // flattened water-line base
        else if (flatTop && sinA < -0.5) radY *= 0.86; // stepping-stone shelf
        const jag = 0.86 + 0.16 * Math.sin(a * 3 + bSeed * 1.7) + 0.08 * Math.cos(a * 5 - bSeed);
        pts.push([cx + cosA * radX * jag, cy + sinA * radY * jag]);
      }
      const path = () => {
        g.beginPath();
        g.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < N; i++) g.lineTo(pts[i][0], pts[i][1]);
        g.closePath();
      };

      // Hand-inked outer contour
      path();
      g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 1.45; g.lineJoin = 'round';
      g.stroke(); g.fill();

      g.save();
      path();
      g.clip();

      // Base mineral gradient (warm sun-bleached limestone/sandstone -> cool wet slate)
      const gr = g.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry * 0.8);
      gr.addColorStop(0.0, '#b0a99a');
      gr.addColorStop(0.32, '#8b877d');
      gr.addColorStop(0.68, '#5f625e');
      gr.addColorStop(1.0, '#363c3e');
      g.fillStyle = gr;
      g.fillRect(cx - rx - 3, cy - ry - 3, rx * 2 + 6, ry * 2 + 6);

      // Sunlit upper-left sculpted rock facet
      g.fillStyle = 'rgba(232,224,204,0.34)';
      g.beginPath();
      g.moveTo(cx - rx * 0.82, cy - ry * 0.05);
      g.lineTo(cx - rx * 0.42, cy - ry * 0.88);
      g.lineTo(cx + rx * 0.38, cy - ry * 0.72);
      g.lineTo(cx + rx * 0.12, cy - ry * 0.08);
      g.lineTo(cx - rx * 0.35, cy + ry * 0.08);
      g.closePath();
      g.fill();

      // Shadowed right-side rock plane
      g.fillStyle = 'rgba(24,30,34,0.32)';
      g.beginPath();
      g.moveTo(cx + rx * 0.15, cy - ry * 0.65);
      g.lineTo(cx + rx * 1.1, cy - ry * 0.1);
      g.lineTo(cx + rx * 1.1, cy + ry);
      g.lineTo(cx - rx * 0.1, cy + ry * 0.45);
      g.closePath();
      g.fill();

      // Stratified fissure cracks & mineral grit speckles
      g.strokeStyle = 'rgba(22,18,14,0.52)';
      g.lineWidth = 0.46;
      const crX = cx + (rb() - 0.5) * rx * 0.5, crY = cy - ry * 0.35;
      g.beginPath();
      g.moveTo(crX - rx * 0.45, crY + ry * 0.25);
      g.lineTo(crX, crY + ry * 0.05);
      g.lineTo(crX + rx * 0.38, crY + ry * 0.32);
      g.stroke();
      g.strokeStyle = 'rgba(230,222,204,0.22)';
      g.lineWidth = 0.35;
      g.beginPath();
      g.moveTo(crX - rx * 0.45, crY + ry * 0.18);
      g.lineTo(crX, crY - ry * 0.03);
      g.stroke();

      for (let sp = 0; sp < 8; sp++) {
        g.fillStyle = sp % 2 === 0 ? 'rgba(30,28,24,0.28)' : 'rgba(236,230,214,0.26)';
        g.fillRect(cx + (rb() - 0.5) * rx * 1.4, cy + (rb() - 0.5) * ry * 1.2, 0.55, 0.45);
      }

      // Damp olive-green river moss & algae clinging to damp crevices
      if (mossAmt > 0) {
        const mn = Math.ceil(mossAmt * 3);
        for (let m = 0; m < mn; m++) {
          const mx = cx + (rb() - 0.6) * rx * 0.85;
          const my = cy + (rb() - 0.15) * ry * 0.55;
          const mrx = rx * (0.22 + rb() * 0.18), mry = ry * (0.16 + rb() * 0.14);
          g.fillStyle = '#384a26';
          g.beginPath(); g.ellipse(mx, my, mrx, mry, (rb() - 0.5) * 0.8, 0, 7); g.fill();
          g.fillStyle = '#5c723c';
          g.beginPath(); g.ellipse(mx - 0.3, my - 0.2, mrx * 0.65, mry * 0.62, 0, 0, 7); g.fill();
        }
      }

      // Dark glossy wet waterline band on the lower 30% of the stone
      const wY = cy + ry * 0.16;
      const wGr = g.createLinearGradient(0, wY - 0.6, 0, cy + ry * 0.85);
      wGr.addColorStop(0, 'rgba(20,36,40,0)');
      wGr.addColorStop(0.25, 'rgba(18,34,40,0.46)');
      wGr.addColorStop(1, 'rgba(12,24,30,0.68)');
      g.fillStyle = wGr;
      g.fillRect(cx - rx - 2, wY - 1, rx * 2 + 4, ry + 3);

      // Crisp specular wet-sheen glints along the damp upper-left shoulder
      g.strokeStyle = 'rgba(222,240,246,0.48)';
      g.lineWidth = 0.55;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(cx - rx * 0.55, cy - ry * 0.32);
      g.quadraticCurveTo(cx - rx * 0.2, cy - ry * 0.56, cx + rx * 0.1, cy - ry * 0.44);
      g.stroke();

      g.restore();

      // Delicate pale water meniscus lap line hugging the front base
      g.strokeStyle = 'rgba(208,236,242,0.42)';
      g.lineWidth = 0.52;
      g.beginPath();
      g.ellipse(cx, cy + ry * 0.56, rx * 0.96, ry * 0.36, 0, 0.25, Math.PI - 0.25);
      g.stroke();
    };

    // 6 distinct natural river rock formations
    if (idx === 0) {
      drawBoulder(bx - 4.8, by + 1.0, 2.7, 1.7, 101, 0.4, false);
      drawBoulder(bx + 0.5, by - 0.4, 5.8, 3.6, 102, 0.9, true);
      drawBoulder(bx + 5.6, by + 1.4, 2.4, 1.5, 103, 0.3, false);
    } else if (idx === 1) {
      drawBoulder(bx - 3.2, by - 0.8, 4.6, 3.3, 201, 0.8, false);
      drawBoulder(bx + 3.4, by + 0.5, 4.2, 2.8, 202, 0.6, true);
      drawBoulder(bx - 0.6, by + 2.1, 2.2, 1.3, 203, 0.2, false);
    } else if (idx === 2) {
      drawBoulder(bx + 0.4, by - 0.2, 6.4, 3.1, 301, 0.7, true);
      drawBoulder(bx - 5.2, by + 1.3, 2.6, 1.5, 302, 0.5, false);
    } else if (idx === 3) {
      drawBoulder(bx - 4.0, by + 0.2, 3.5, 2.3, 401, 0.5, false);
      drawBoulder(bx + 3.6, by - 0.3, 3.8, 2.5, 402, 0.7, false);
      drawBoulder(bx + 0.2, by + 1.6, 3.2, 2.0, 403, 0.3, true);
    } else if (idx === 4) {
      drawBoulder(bx - 0.5, by - 1.2, 4.8, 4.2, 501, 1.0, false);
      drawBoulder(bx + 4.4, by + 1.2, 2.8, 1.7, 502, 0.4, false);
      drawBoulder(bx - 4.8, by + 1.5, 2.1, 1.3, 503, 0.2, false);
    } else {
      drawBoulder(bx - 1.4, by - 0.3, 5.2, 3.2, 601, 0.9, true);
      drawBoulder(bx + 4.2, by + 0.9, 3.0, 1.9, 602, 0.5, false);
      // Tiny river reed tuft sprouting beside the mossy boulder
      for (let k = 0; k < 3; k++) {
        const sx_ = bx + 2.0 + k * 0.9, sy_ = by + 0.4;
        g.strokeStyle = INK; g.lineWidth = 1.1; g.lineCap = 'round';
        g.beginPath(); g.moveTo(sx_, sy_); g.quadraticCurveTo(sx_ + k * 0.5, sy_ - 3.5, sx_ + (k - 1) * 1.4, sy_ - 5.8); g.stroke();
        g.strokeStyle = '#627242'; g.lineWidth = 0.55;
        g.beginPath(); g.moveTo(sx_, sy_); g.quadraticCurveTo(sx_ + k * 0.5, sy_ - 3.5, sx_ + (k - 1) * 1.4, sy_ - 5.8); g.stroke();
      }
    }

  } else {
    // ================= HIGH-DETAIL 3D CYLINDRICAL WATER LOGS (DRIFTWOOD) =================
    const cx = lw / 2, cy = lh - pad - 1.5;
    const angles = [-0.42, 0.40, -0.34, 0.32, -0.46, 0.45];
    const halfLens = [10.8, 10.2, 11.6, 9.6, 11.2, 10.5];
    const radii = [2.45, 2.25, 2.55, 2.15, 2.4, 2.3];
    const ang = angles[idx];
    const hl = halfLens[idx];
    const rad = radii[idx];
    const splinterLeft = (idx % 2 === 1);
    const splinterRight = (idx === 2 || idx === 5);

    g.save();
    g.translate(cx, cy);
    g.rotate(ang);

    // 1. Submerged water shadow & dark reflection beneath the floating log
    g.fillStyle = 'rgba(12,26,34,0.44)';
    g.beginPath();
    g.ellipse(0.4, rad * 0.72, hl + 1.8, rad * 0.92, 0, 0, 7);
    g.fill();

    // 2. Protruding snapped branch stub behind/above the log on select variants
    const drawStub = (sx_, sy_, len, sAng, sRad) => {
      g.save();
      g.translate(sx_, sy_);
      g.rotate(sAng);
      g.fillStyle = INK;
      g.beginPath(); g.roundRect(-sRad - 0.5, -len - 0.5, sRad * 2 + 1.0, len + 1.2, 0.8); g.fill();
      const sGr = g.createLinearGradient(-sRad, 0, sRad, 0);
      sGr.addColorStop(0, '#967c5c'); sGr.addColorStop(0.55, '#644c34'); sGr.addColorStop(1, '#322418');
      g.fillStyle = sGr;
      g.beginPath(); g.roundRect(-sRad, -len, sRad * 2, len + 0.5, 0.6); g.fill();
      // Tiny cut ring tip on branch stub
      g.fillStyle = '#b49872';
      g.beginPath(); g.ellipse(0, -len, sRad * 0.82, sRad * 0.45, 0, 0, 7); g.fill();
      g.restore();
    };
    if (idx === 0 || idx === 3) drawStub(-hl * 0.25, -rad * 0.55, 3.8, -0.55, 0.85);
    if (idx === 1 || idx === 4) drawStub(hl * 0.32, -rad * 0.5, 4.2, 0.62, 0.9);
    if (idx === 4) drawStub(-hl * 0.48, rad * 0.1, 3.2, -2.35, 0.75);

    // 3. Organic slightly-tapered cylindrical log body path
    const bend = (idx % 3 - 1) * 0.55;
    const logBody = () => {
      g.beginPath();
      if (splinterLeft) {
        g.moveTo(-hl - 1.2, -rad * 0.7);
        g.lineTo(-hl + 0.4, -rad * 0.95);
      } else {
        g.moveTo(-hl, -rad * 0.92);
      }
      g.quadraticCurveTo(0, -rad + bend, hl, -rad * 0.88);
      if (splinterRight) {
        g.lineTo(hl + 1.5, -rad * 0.35);
        g.lineTo(hl + 0.2, 0.15);
        g.lineTo(hl + 1.3, rad * 0.68);
        g.lineTo(hl - 0.2, rad * 0.92);
      } else {
        g.lineTo(hl, rad * 0.88);
      }
      g.quadraticCurveTo(0, rad + bend, -hl, rad * 0.92);
      if (splinterLeft) {
        g.lineTo(-hl - 1.4, rad * 0.35);
        g.lineTo(-hl - 0.3, -0.1);
      }
      g.closePath();
    };

    // Bold hand-inked silhouette
    logBody();
    g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 1.45; g.lineJoin = 'round';
    g.stroke(); g.fill();

    // Clip to cylindrical log interior for rich 3D wood shading, bark, grain, knots & moss
    g.save();
    logBody();
    g.clip();

    // 5-stop cylindrical lighting gradient (sun-bleached driftwood top -> warm cedar -> submerged dark belly)
    const gr = g.createLinearGradient(0, -rad - 0.5, 0, rad + 0.8);
    gr.addColorStop(0.0, '#b29e80');
    gr.addColorStop(0.24, '#927858');
    gr.addColorStop(0.55, '#685038');
    gr.addColorStop(0.80, '#3e2d1e');
    gr.addColorStop(1.0, '#22170e');
    g.fillStyle = gr;
    g.fillRect(-hl - 3, -rad - 3, hl * 2 + 6, rad * 2 + 6);

    // Sun-bleached driftwood highlight streak along upper crest
    g.strokeStyle = 'rgba(232,220,196,0.34)';
    g.lineWidth = 0.85;
    g.beginPath();
    g.moveTo(-hl * 0.88, -rad * 0.52);
    g.quadraticCurveTo(0, -rad * 0.56 + bend, hl * 0.86, -rad * 0.48);
    g.stroke();

    // Peeling dark bark patches contrasting with pale exposed sapwood
    for (let b = 0; b < 3; b++) {
      const bx0 = -hl * 0.78 + b * hl * 0.58 + (r() - 0.5) * 2.0;
      const bw = 3.2 + r() * 3.8;
      const by0 = -rad * 0.4 + (r() - 0.5) * rad * 0.8;
      g.fillStyle = b % 2 === 0 ? 'rgba(42,28,18,0.46)' : 'rgba(182,164,136,0.24)';
      g.beginPath();
      g.roundRect(bx0, by0, bw, 1.15 + r() * 0.65, 0.4);
      g.fill();
    }

    // Wavy organic wood-grain grooves & deep drying split
    for (let k = 0; k < 4; k++) {
      const gy_ = -rad * 0.62 + k * (rad * 0.42);
      g.strokeStyle = k === 1 ? 'rgba(24,16,10,0.62)' : 'rgba(34,22,14,0.42)';
      g.lineWidth = k === 1 ? 0.52 : 0.36;
      g.beginPath();
      g.moveTo(-hl * 0.92, gy_);
      g.quadraticCurveTo(-hl * 0.25, gy_ + (r() - 0.5) * 0.7 + bend * 0.5, hl * 0.9, gy_ + (r() - 0.5) * 0.5);
      g.stroke();
    }

    // Dark elliptical knot with swirling grain ring
    const kx = (r() - 0.5) * hl * 0.85, ky = (r() - 0.5) * rad * 0.55;
    g.fillStyle = '#2a1c11';
    g.beginPath(); g.ellipse(kx, ky, 1.55, 0.72, 0.1, 0, 7); g.fill();
    g.strokeStyle = 'rgba(206,184,148,0.34)'; g.lineWidth = 0.36;
    g.beginPath(); g.ellipse(kx, ky, 2.0, 1.0, 0.1, 0, 7); g.stroke();

    // Wet olive-green river moss & algae patches along the damp side
    for (let m = 0; m < 2; m++) {
      const mx = (m === 0 ? -1 : 1) * (hl * 0.28 + r() * hl * 0.32);
      const my = rad * (0.15 + r() * 0.35);
      g.fillStyle = '#3b4e28';
      g.beginPath(); g.ellipse(mx, my, 2.4 + r() * 1.4, 0.85 + r() * 0.35, 0, 0, 7); g.fill();
      g.fillStyle = '#5e7640';
      g.beginPath(); g.ellipse(mx - 0.3, my - 0.15, 1.4 + r() * 0.8, 0.45, 0, 0, 7); g.fill();
    }

    // Dark waterlogged waterline band along submerged bottom edge
    g.fillStyle = 'rgba(14,28,34,0.52)';
    g.fillRect(-hl - 2, rad * 0.35, hl * 2 + 4, rad);

    g.restore();

    // 4. Visible elliptical cut cross-section end with concentric tree rings!
    const drawEndRings = (ex) => {
      g.fillStyle = INK;
      g.beginPath(); g.ellipse(ex, 0, 1.45, rad * 0.98, 0, 0, 7); g.fill();
      g.fillStyle = '#b69972';
      g.beginPath(); g.ellipse(ex, 0, 1.02, rad * 0.72, 0, 0, 7); g.fill();
      g.strokeStyle = '#6c4d30'; g.lineWidth = 0.34;
      g.beginPath(); g.ellipse(ex, 0, 0.65, rad * 0.44, 0, 0, 7); g.stroke();
      g.fillStyle = '#543920';
      g.beginPath(); g.ellipse(ex, 0, 0.28, rad * 0.2, 0, 0, 7); g.fill();
      // Tiny radial check crack
      g.strokeStyle = INK; g.lineWidth = 0.3;
      g.beginPath(); g.moveTo(ex, 0); g.lineTo(ex + 0.7, rad * 0.48); g.stroke();
    };
    if (!splinterRight) drawEndRings(hl);
    if (!splinterLeft) drawEndRings(-hl);

    // 5. Crisp pale water-lap foam meniscus hugging the lower waterline of the floating log
    g.strokeStyle = 'rgba(212,238,244,0.48)';
    g.lineWidth = 0.58;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-hl * 0.92, rad * 0.88);
    g.quadraticCurveTo(0, rad * 1.12 + bend, hl * 0.92, rad * 0.84);
    g.stroke();

    g.restore();
  }

  c.lw = lw; c.lh = lh; c.pad = pad;
  RPROP_CACHE.set(key, c);
  return c;
}

function drawRiverProp(o, sx, sy, alpha) {
  const s = riverPropSprite(o.t, o.v);
  if (!s) return null;
  const tm = performance.now() / 1000;
  const inWater = isWaterTile(tileW(o.x, o.y));

  ctx.save();
  if (alpha !== undefined && alpha < 1) ctx.globalAlpha = alpha;

  // Animated concentric waterline ripple rings around rocks, driftwood, and wet reeds
  if (inWater) {
    const ph = (tm * 0.68 + (o.v & 15) * 0.13) % 1;
    const baseR = o.t === 'driftwood' ? 10.5 : o.t === 'riverrock' ? 7.4 : 5.6;
    const r = baseR + ph * 4.8;
    const rot = o.t === 'driftwood' ? ([-0.42, 0.40, -0.34, 0.32, -0.46, 0.45][((o.v | 0) % 6 + 6) % 6]) : 0;
    const aspect = o.t === 'driftwood' ? 0.32 : 0.45;
    ctx.strokeStyle = `rgba(206,232,238,${((1 - ph) * 0.40).toFixed(3)})`;
    ctx.lineWidth = 0.62;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 1.2, r, r * aspect, rot, 0, 7);
    ctx.stroke();
    // Inner static meniscus ring
    ctx.strokeStyle = 'rgba(210,236,242,0.28)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 1.0, baseR * 0.86, baseR * aspect * 0.92, rot, 0, 7);
    ctx.stroke();
  }

  const bob = o.t === 'driftwood' ? Math.sin(tm * 1.85 + o.v) * 0.6 : 0;
  const x = RP(sx - s.lw / 2), y = RP(sy - s.lh + s.pad + bob);
  const sm = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  if (o.t === 'reeds' && typeof drawSway === 'function') drawSway(s, x, y, 0.95, o);
  else ctx.drawImage(s, x, y, s.lw, s.lh);
  ctx.imageSmoothingEnabled = sm;
  ctx.restore();
  return { top: y };
}

// ================= DYNAMIC RIPPLES, WAKE & SPLASH VFX =================
function addWaterRipple(wx, wy, r0, r1, life, col, lw) {
  if (WATER_FX.length > 90) WATER_FX.shift();
  WATER_FX.push({ k: 'ripple', x: wx, y: wy, r0: r0 || 1.8, r1: r1 || 11, life: life || 0.75, maxLife: life || 0.75, col: col || '#d4eef6', lw: lw || 0.85 });
}

function addWaterFoam(wx, wy, vx, vy, r, life) {
  if (WATER_FX.length > 90) WATER_FX.shift();
  WATER_FX.push({ k: 'foam', x: wx, y: wy, vx: vx || 0, vy: vy || 0, r0: r || 1.6, life: life || 0.55, maxLife: life || 0.55, col: '#ddf2f8' });
}

function addWaterSplash(wx, wy, big) {
  addWaterRipple(wx, wy, big ? 2.5 : 1.5, big ? 16 : 9, big ? 0.95 : 0.6, '#eaf8ff', big ? 1.25 : 0.75);
  if (big) {
    addWaterRipple(wx, wy, 1.0, 11.5, 0.7, '#bfe4f0', 0.9);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283 + rand(-0.3, 0.3);
      addWaterFoam(wx + Math.cos(a) * rand(2, 5), wy + Math.sin(a) * rand(2, 5), Math.cos(a) * rand(4, 10), Math.sin(a) * rand(4, 10), rand(1.1, 2.2), rand(0.45, 0.85));
    }
  }
  const count = big ? 18 : 6;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * 6.283;
    const sp = big ? rand(14, 42) : rand(8, 22);
    parts.push({
      x: wx + rand(-2, 2),
      y: wy + rand(-2, 2),
      z: big ? rand(1, 4) : 1,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      vz: big ? rand(32, 68) : rand(14, 30),
      life: big ? rand(0.35, 0.68) : rand(0.22, 0.42),
      col: i % 3 === 0 ? '#eef9ff' : i % 3 === 1 ? '#b4dce8' : '#7ab2c4',
      g: 155
    });
  }
}

function updateWaterFX(dt) {
  for (let i = WATER_FX.length - 1; i >= 0; i--) {
    const f = WATER_FX[i];
    f.life -= dt;
    if (f.life <= 0) { WATER_FX.splice(i, 1); continue; }
    if (f.k === 'foam') {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vx *= Math.exp(-dt * 3.5);
      f.vy *= Math.exp(-dt * 3.5);
    }
  }
}

function drawWaterFX(toS) {
  if (!WATER_FX.length) return;
  ctx.save();
  for (const f of WATER_FX) {
    const [sx, sy] = toS(f.x, f.y);
    if (sx < -24 || sx > W + 24 || sy < -24 || sy > H + 24) continue;
    const t = 1 - f.life / f.maxLife;
    if (f.k === 'ripple') {
      const r = f.r0 + (f.r1 - f.r0) * (1 - Math.pow(1 - t, 2));
      const a = Math.sin((1 - t) * Math.PI * 0.5) * 0.65;
      ctx.globalAlpha = a;
      ctx.strokeStyle = f.col;
      ctx.lineWidth = Math.max(0.4, f.lw * (1 - t * 0.5));
      ctx.beginPath();
      ctx.ellipse(sx, sy + 0.5, r, r * 0.48, 0, 0, 7);
      ctx.stroke();
    } else if (f.k === 'foam') {
      const a = (1 - t) * 0.55;
      const r = f.r0 * (1 - t * 0.35);
      ctx.globalAlpha = a;
      ctx.fillStyle = f.col;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 0.5, r, r * 0.5, 0, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ================= WATER AUDIO (PLUNGE, SWIM STROKE, WADE, CLIMB) =================
function sfxWaterPlunge() {
  if (!AC || muted) return;
  if (typeof sfxSample === 'function') sfxSample('drink', 1.65, 0);
  try {
    const t = AC.currentTime + 0.002;
    toneHit(t, 140, 48, 0.22, 0.14, 'sine');
    noiseHit(t, 0.34, 'bandpass', 720, 0.7, 0.13, 0.9, 0.012, 260);
    noiseHit(t + 0.03, 0.42, 'highpass', 1400, 0.6, 0.075, 1.1, 0.025, 650);
  } catch (e) {}
}

function sfxSwimStroke(fast) {
  if (!AC || muted) return;
  try {
    const t = AC.currentTime + 0.002;
    const p = 0.9 + Math.random() * 0.2;
    noiseHit(t, fast ? 0.22 : 0.28, 'bandpass', (fast ? 680 : 520) * p, 0.9, fast ? 0.075 : 0.055, p * 0.85, 0.03, 240);
    if (fast) noiseHit(t + 0.04, 0.16, 'highpass', 1350 * p, 0.8, 0.035, p, 0.02, 700);
  } catch (e) {}
}

function sfxWaterClimb() {
  if (!AC || muted) return;
  try {
    const t = AC.currentTime + 0.002;
    noiseHit(t, 0.22, 'bandpass', 580, 0.9, 0.07, 0.85, 0.02, 260);
    noiseHit(t + 0.08, 0.14, 'lowpass', 420, 0.7, 0.05, 0.8, 0.015);
  } catch (e) {}
}

function sfxWadeStep(sprint) {
  if (!AC || muted) return;
  try {
    const t = AC.currentTime + 0.002;
    const p = 0.92 + Math.random() * 0.18;
    noiseHit(t, sprint ? 0.18 : 0.22, 'bandpass', (sprint ? 820 : 640) * p, 0.85, sprint ? 0.065 : 0.045, p * 0.9, 0.018, 280);
  } catch (e) {}
}

function sfxJump() {
  if (!AC || muted) return;
  try {
    const t = AC.currentTime + 0.002;
    const p = 0.94 + Math.random() * 0.12;
    // Soft cloth rustle + muted boot push-off
    noiseHit(t, 0.11, 'bandpass', 520 * p, 1.1, 0.042, p, 0.012, 260);
    toneHit(t, 125 * p, 185 * p, 0.09, 0.032, 'sine');
  } catch (e) {}
}

function sfxLand(tile, hard) {
  if (!AC || muted) return;
  try {
    if (tile === T.SHALLOW) { sfxWadeStep(!!hard); return; }
    const t = AC.currentTime + 0.002;
    const p = 0.92 + Math.random() * 0.16;
    const vol = hard ? 0.075 : 0.052;
    // Soft muffled boot thump + surface grit
    toneHit(t, 115 * p, 52 * p, 0.11, vol * 0.85, 'sine');
    const freq = (tile === T.WOOD) ? 380 : (tile === T.ASPH || tile === T.WALK || tile === T.TILE || tile === T.CONC) ? 540 : 440;
    noiseHit(t, 0.13, 'bandpass', freq * p, 0.95, vol, p * 0.9, 0.008, 200);
  } catch (e) {}
}
