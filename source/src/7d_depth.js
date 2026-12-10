// ================= v10.102 GRAPHICAL DEPTH SYSTEMS =================
// Slope shading, cliff skirts, rain puddles, contact AO, ground mist, atmospheric haze,
// sunbeams & indoor light shafts, interior focus darkening, wall-occluded light polygons,
// persistent decals (footprints, combat splatters, scorch rings), and wind-bent smoke plumes.

let WETNESS = 0;
let MIST_SPR = null, SMOKE_SPR = null;

function updateWetness(dt) {
  const raining = (typeof WX !== 'undefined' && WX.rain > 0.25) || (typeof stormNow === 'function' && stormNow());
  if (raining) WETNESS = Math.min(1, WETNESS + dt * 0.14);
  else WETNESS = Math.max(0, WETNESS - dt * 0.022);
}

// ---- 1. Terrain slope shading & darkened cliff skirts ----
function drawCliffSkirt(sx, sy, dzS, dzE) {
  if (dzS > 0.35) {
    const d = Math.min(56, Math.ceil(dzS));
    ctx.fillStyle = 'rgba(26,18,12,0.34)';
    ctx.beginPath();
    ctx.moveTo(sx - 16, sy + 8);
    ctx.lineTo(sx, sy + 16);
    ctx.lineTo(sx, sy + 16 + d);
    ctx.lineTo(sx - 16, sy + 8 + d);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,218,178,0.12)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(sx - 16, sy + 8.3);
    ctx.lineTo(sx, sy + 16.3);
    ctx.stroke();
  }
  if (dzE > 0.35) {
    const d = Math.min(56, Math.ceil(dzE));
    ctx.fillStyle = 'rgba(12,14,24,0.46)';
    ctx.beginPath();
    ctx.moveTo(sx, sy + 16);
    ctx.lineTo(sx + 16, sy + 8);
    ctx.lineTo(sx + 16, sy + 8 + d);
    ctx.lineTo(sx, sy + 16 + d);
    ctx.closePath();
    ctx.fill();
  }
}

function drawSlopeShade(tx, ty, sx, sy) {
  const sh = terrainShade(tx, ty);
  if (sh > -0.22 && sh < 0.22) return;
  const dk = typeof darkness === 'function' ? darkness() : 0;
  const cloud = typeof WX !== 'undefined' ? WX.cloud : 0;
  const sunK = Math.max(0.25, (1 - dk * 0.85) * (1 - cloud * 0.45));
  if (sh > 0) {
    const a = Math.min(0.15, sh * 0.028) * sunK;
    if (a < 0.008) return;
    ctx.fillStyle = `rgba(255,232,188,${a.toFixed(3)})`;
  } else {
    const a = Math.min(0.24, -sh * 0.04) * (0.45 + 0.55 * sunK);
    if (a < 0.008) return;
    ctx.fillStyle = `rgba(14,18,34,${a.toFixed(3)})`;
  }
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx + 16, sy + 8);
  ctx.lineTo(sx, sy + 16);
  ctx.lineTo(sx - 16, sy + 8);
  ctx.closePath();
  ctx.fill();
}

// ---- 2. Rain puddles & wet surface sheen ----
function drawPuddle(id, tx, ty, h, sx, sy) {
  if (WETNESS < 0.04) return;
  if (id !== T.ASPH && id !== T.WALK && id !== T.DIRT && id !== T.LINEH && id !== T.LINEV && id !== T.CROSSH && id !== T.CROSSV && id !== T.TRAIL && id !== T.ROCKY) return;
  if ((h & 31) > 6) return;
  if (typeof roofOver === 'function' && roofOver(tx, ty)) return;
  const ox = ((h >> 5) & 7) - 3.5, oy = ((h >> 8) & 3) - 1.5;
  const rx = 4.2 + ((h >> 10) & 3) * 1.15, ry = rx * 0.44;
  const cx = sx + ox, cy = sy + 8 + oy;
  const dk = typeof darkness === 'function' ? darkness() : 0;
  const rad = typeof stormNow === 'function' && stormNow();
  // dark wet basin
  ctx.fillStyle = `rgba(14,20,30,${(0.32 * WETNESS).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, 7);
  ctx.fill();
  // subtle sky / storm sheen inside the puddle
  const sheen = rad ? `rgba(145,215,105,${(0.18 * WETNESS).toFixed(3)})`
    : dk > 0.45 ? `rgba(95,125,175,${(0.14 * WETNESS).toFixed(3)})`
    : `rgba(165,188,212,${(0.2 * WETNESS * (1 - dk * 0.5)).toFixed(3)})`;
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.ellipse(cx - rx * 0.14, cy - ry * 0.14, rx * 0.62, ry * 0.52, 0, 0, 7);
  ctx.fill();
  // animated raindrop ripples during active rain or radstorm
  const activeRain = (typeof WX !== 'undefined' && WX.rain > 0.2) || rad;
  if (activeRain) {
    const tm = performance.now() / 1000;
    const ph = (tm * 1.15 + ((h >> 12) & 15) / 16) % 1;
    if (ph < 0.72) {
      const k = ph / 0.72;
      const r = 0.6 + k * Math.min(rx * 0.78, 4.2);
      ctx.strokeStyle = rad ? `rgba(180,255,140,${((1 - k) * 0.42).toFixed(3)})` : `rgba(195,218,240,${((1 - k) * 0.45).toFixed(3)})`;
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.ellipse(cx + ((h >> 16) & 3) - 1.5, cy + (((h >> 18) & 1) ? 0.5 : -0.5), r, r * 0.44, 0, 0, 7);
      ctx.stroke();
    }
  }
}

// ---- 3. Universal Contact Ambient Occlusion ----
function drawContactAO(sx, sy, rx, ry, alpha) {
  if (SHMODE) return;
  const a = (alpha === undefined ? 1 : alpha) * 0.26;
  if (a < 0.02) return;
  ctx.fillStyle = `rgba(10,12,20,${a.toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(sx, sy, rx, ry, 0, 0, 7);
  ctx.fill();
}

// ---- 4. Elevation-Based Ground Mist & Top-of-Screen Atmospheric Haze ----
function mistSpr() {
  if (MIST_SPR) return MIST_SPR;
  const c = document.createElement('canvas');
  c.width = 96; c.height = 36;
  const g = c.getContext('2d');
  g.translate(48, 18); g.scale(1, 0.36);
  const gr = g.createRadialGradient(0, 0, 4, 0, 0, 46);
  gr.addColorStop(0, 'rgba(225,222,208,0.52)');
  gr.addColorStop(0.55, 'rgba(205,205,196,0.22)');
  gr.addColorStop(1, 'rgba(205,205,196,0)');
  g.fillStyle = gr;
  g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill();
  return MIST_SPR = c;
}

function pushMist(D, toS, tx0, tx1, ty0, ty1) {
  if (!G || G.time === undefined) return;
  const h = hour(), dk = darkness();
  const dawnDusk = (h >= 4.5 && h <= 8.8) ? Math.sin(((h - 4.5) / 4.3) * Math.PI)
    : (h >= 17.5 && h <= 21.5) ? Math.sin(((h - 17.5) / 4.0) * Math.PI) * 0.75 : 0;
  const wxBoost = (typeof WX !== 'undefined' ? (WX.rain * 0.55 + WX.cloud * 0.25) : 0);
  const baseStr = Math.min(1, dawnDusk * 0.85 + wxBoost);
  const tm = performance.now() / 1000;
  const windSp = (typeof WX !== 'undefined' ? 3 + WX.wind * 7 : 4);
  const spr = mistSpr();
  const step = 4;
  const bx0 = Math.floor(tx0 / step) * step, by0 = Math.floor(ty0 / step) * step;
  let count = 0;
  for (let ty = by0; ty <= ty1 && count < 34; ty += step) {
    for (let tx = bx0; tx <= tx1 && count < 34; tx += step) {
      const hh = ihash(tx, ty, SEED + 4321);
      if ((hh & 3) !== 0) continue;
      const b = biomeRaw(tx, ty);
      const isSwamp = b === 4 || b === 6;
      const str = isSwamp ? Math.max(baseStr, 0.58) : baseStr;
      if (str < 0.08) continue;
      const wx = tx * 16 + 8, wy = ty * 16 + 8;
      if (terrainZ(wx, wy) > (isSwamp ? 5.5 : 2.6)) continue;
      if (SOLIDT[tileW(tx, ty)]) continue;
      const drift = ((tm * windSp + (hh & 255)) % 64) - 32;
      const [sx, sy] = toS(wx + drift * 0.6, wy - drift * 0.3);
      if (sx < -60 || sx > W + 60 || sy < -30 || sy > H + 30) continue;
      count++;
      const sc = 0.7 + ((hh >> 4) & 7) * 0.11;
      const pulse = 0.72 + 0.28 * Math.sin(tm * 0.55 + hh);
      const alpha = Math.min(0.42, str * 0.32 * pulse * (1 - dk * 0.35));
      const key = wx + wy + 2;
      D.push({
        y: key,
        f: () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          if (isSwamp) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(136,194,96,0.22)';
            ctx.beginPath();
            ctx.ellipse(sx, sy + 2, 30 * sc, 9 * sc, 0, 0, 7);
            ctx.fill();
          } else {
            ctx.drawImage(spr, RP(sx - 48 * sc), RP(sy - 18 * sc), 96 * sc, 36 * sc);
          }
          ctx.restore();
        }
      });
    }
  }
}

function drawAtmoHaze(dark, demo) {
  const h = hour();
  const storm = typeof stormNow === 'function' && stormNow();
  const b = (!demo && typeof P !== 'undefined') ? biomeRaw(Math.floor(P.x / 16), Math.floor(P.y / 16)) : 0;
  let col;
  if (storm || b === 4 || b === 6) col = 'rgba(110,152,78,0.16)';
  else if (dark > 0.45) col = 'rgba(26,40,72,0.18)';
  else if ((h >= 5.5 && h < 8.5) || (h >= 17 && h < 20.5)) col = 'rgba(222,148,92,0.16)';
  else if (typeof WX !== 'undefined' && WX.cloud > 0.55) col = 'rgba(132,146,162,0.15)';
  else col = 'rgba(214,184,136,0.13)';
  const gr = ctx.createLinearGradient(0, 0, 0, H * 0.38);
  gr.addColorStop(0, col);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, W, H * 0.38);
}

// ---- 5. Volumetric Sunbeams & Indoor Window / Collapsed-Roof Light Shafts ----
function drawSunbeams(dark, demo) {
  if (dark > 0.38 || (typeof WX !== 'undefined' && (WX.kind === 'rain' || WX.kind === 'rad'))) return;
  if (!demo && indoors) return;
  const S = typeof sunState === 'function' ? sunState() : null;
  if (!S) return;
  const h = hour();
  const golden = (h >= 6 && h <= 9.5) ? Math.sin(((h - 6) / 3.5) * Math.PI)
    : (h >= 15.5 && h <= 19.5) ? Math.sin(((h - 15.5) / 4.0) * Math.PI) : 0.28;
  const dustK = typeof WX !== 'undefined' ? (0.45 + WX.dust * 0.8 + WX.cloud * 0.35) : 0.5;
  const str = golden * dustK * (1 - dark / 0.38);
  if (str < 0.08) return;
  const tm = performance.now() / 1000;
  const slant = clamp(-S.dx * 0.65, -0.7, 0.7);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const bw = 26 + (i % 3) * 16;
    const bx = (((i * 117 + tm * (4 + i * 1.1) - camX * 0.18) % (W + 180)) + (W + 180)) % (W + 180) - 90;
    const pulse = 0.65 + 0.35 * Math.sin(tm * 0.4 + i * 2.1);
    const a = Math.min(0.085, str * 0.055 * pulse);
    const gr = ctx.createLinearGradient(bx, 0, bx + slant * H, H * 0.85);
    gr.addColorStop(0, `rgba(255,232,182,${a.toFixed(3)})`);
    gr.addColorStop(0.65, `rgba(255,214,152,${(a * 0.45).toFixed(3)})`);
    gr.addColorStop(1, 'rgba(255,210,145,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx + bw, 0);
    ctx.lineTo(bx + bw + slant * H * 0.9, H * 0.88);
    ctx.lineTo(bx + slant * H * 0.9, H * 0.88);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawIndoorShafts(activeBlds, toS) {
  if (!activeBlds || !activeBlds.length) return;
  const dk = typeof darkness === 'function' ? darkness() : 0;
  const isNight_ = dk > 0.48;
  const mk = typeof moonLight === 'function' ? moonLight() : 0.6;
  const str = isNight_ ? mk * 0.55 : (1 - dk * 0.65) * (typeof WX !== 'undefined' ? (1 - WX.cloud * 0.45) : 1);
  if (str < 0.08) return;
  const colFloor = isNight_ ? 'rgba(135,175,235,' : 'rgba(255,232,175,';
  const colBeam = isNight_ ? 'rgba(145,185,245,' : 'rgba(255,236,190,';
  const S = typeof sunState === 'function' ? sunState() : null;
  const dx = S ? -S.dx * 10 : 8, dy = S ? -S.dy * 6 : 4;
  const tm = performance.now() / 1000;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [b, invA] of activeBlds) {
    if (invA < 0.15) continue;
    // Collapsed roof holes cast diagonal light beams onto the floor
    if (b.roof) {
      let drawn = 0;
      for (let j = 1; j < b.h - 1 && drawn < 10; j++) {
        for (let i = 1; i < b.w - 1 && drawn < 10; i++) {
          if (roofCell(b, i, j) || (b.g && !b.g[j * b.w + i])) continue;
          drawn++;
          const [sx, sy] = toS((b.x0 + i) * 16, (b.y0 + j) * 16);
          const a = 0.16 * str * invA;
          // floor light diamond
          ctx.fillStyle = colFloor + a.toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(sx + dx * 0.4, sy + dy * 0.4);
          ctx.lineTo(sx + 16 + dx * 0.4, sy + 8 + dy * 0.4);
          ctx.lineTo(sx + dx * 0.4, sy + 16 + dy * 0.4);
          ctx.lineTo(sx - 16 + dx * 0.4, sy + 8 + dy * 0.4);
          ctx.closePath();
          ctx.fill();
          // rising dusty beam shaft
          const gr = ctx.createLinearGradient(sx, sy + 8, sx - dx * 2.2, sy - 26);
          gr.addColorStop(0, colBeam + (a * 0.55).toFixed(3) + ')');
          gr.addColorStop(1, colBeam + '0)');
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.moveTo(sx - 10 + dx * 0.4, sy + 8 + dy * 0.4);
          ctx.lineTo(sx + 10 + dx * 0.4, sy + 8 + dy * 0.4);
          ctx.lineTo(sx + 8 - dx * 2.0, sy - 24);
          ctx.lineTo(sx - 8 - dx * 2.0, sy - 24);
          ctx.closePath();
          ctx.fill();
          // tiny motes floating inside the shaft
          ctx.fillStyle = colBeam + (a * 2.2).toFixed(3) + ')';
          for (let m = 0; m < 2; m++) {
            const p = (tm * 0.35 + i * 0.37 + j * 0.61 + m * 0.5) % 1;
            const mx = sx + Math.sin(tm * 1.4 + i + m * 3) * 5 - dx * p * 1.3;
            const my = sy + 8 - p * 24;
            ctx.fillRect(mx, my, 0.8, 0.8);
          }
        }
      }
    }
  }
  ctx.restore();
}

// ---- 6. Interior Focus Darkening ----
function drawInteriorFocus(activeBlds, toS) {
  if (!activeBlds || !activeBlds.length) return;
  // Pick the building the player is most inside
  let best = null, bestA = 0;
  for (const [b, invA] of activeBlds) {
    if (invA > bestA) { bestA = invA; best = b; }
  }
  if (!best || bestA < 0.06) return;
  const [ax, ay] = toS(best.x0 * 16, best.y0 * 16);
  const [bx, by] = toS((best.x0 + best.w) * 16, best.y0 * 16);
  const [cx, cy] = toS((best.x0 + best.w) * 16, (best.y0 + best.h) * 16);
  const [dx, dy] = toS(best.x0 * 16, (best.y0 + best.h) * 16);
  ctx.save();
  ctx.fillStyle = `rgba(8,7,11,${(bestA * 0.38).toFixed(3)})`;
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  // cut out the building footprint (expanded slightly upward to include interior walls)
  ctx.moveTo(ax, ay - 28);
  ctx.lineTo(bx + 4, by - 12);
  ctx.lineTo(bx + 4, by + 4);
  ctx.lineTo(cx, cy + 8);
  ctx.lineTo(dx - 4, dy + 4);
  ctx.lineTo(dx - 4, dy - 12);
  ctx.closePath();
  ctx.fill('evenodd');
  ctx.restore();
}

// ---- 7. Wall-Occluded 2D Lighting Visibility Polygon ----
function lightPoly(wx, wy, rad, rays) {
  const tx0 = Math.floor(wx / 16), ty0 = Math.floor(wy / 16);
  // If the light originates inside a solid wall (e.g. exterior window glow), skip occlusion
  if (SOLIDT[tileW(tx0, ty0)]) return null;
  const N = rays || 44;
  const pts = [];
  const step = 4;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 6.283185;
    const ca = Math.cos(a), sa = Math.sin(a);
    let dist = rad;
    for (let d = 6; d <= rad; d += step) {
      const rx = wx + ca * d, ry = wy + sa * d;
      const t = tileW(Math.floor(rx / 16), Math.floor(ry / 16));
      if (SOLIDT[t]) {
        // let light graze 6px into the wall face so walls themselves look lit
        dist = Math.min(rad, d + 6);
        break;
      }
    }
    const ex = wx + ca * dist, ey = wy + sa * dist;
    pts.push([isoX(ex, ey) - camX, isoY(ex, ey) - camY - 6]);
  }
  return pts;
}

// ---- 8. Persistent Fading Decals (footprints, combat splatters, scorch rings) ----
const DECALS = [];
const MAX_DECALS = 120;

function addDecal(k, x, y, opts) {
  if (DECALS.length >= MAX_DECALS) DECALS.shift();
  const o = opts || {};
  DECALS.push({
    k, x, y,
    a: o.a || 0,
    side: o.side || 0,
    col: o.col || '#2a221a',
    r: o.r || 2.2,
    seed: o.seed || ((Math.random() * 9999) | 0),
    t: o.life || 14,
    maxT: o.life || 14
  });
}

function drawDecals(dt, toS) {
  if (!DECALS.length) return;
  for (let i = DECALS.length - 1; i >= 0; i--) {
    const d = DECALS[i];
    d.t -= dt;
    if (d.t <= 0) { DECALS.splice(i, 1); continue; }
    const [sx, sy] = toS(d.x, d.y);
    if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) continue;
    const fade = Math.min(1, d.t / Math.min(4, d.maxT * 0.4));
    ctx.save();
    if (d.k === 'step') {
      ctx.globalAlpha = fade * 0.34;
      ctx.fillStyle = d.col;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 0.5, 1.45, 0.72, d.a, 0, 7);
      ctx.fill();
    } else if (d.k === 'blood') {
      const r = mulberry(d.seed);
      ctx.globalAlpha = fade * 0.62;
      ctx.fillStyle = d.col;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 0.5, d.r, d.r * 0.48, 0, 0, 7);
      ctx.fill();
      for (let q = 0; q < 4; q++) {
        const ang = r() * 6.283, dd = d.r * (0.7 + r() * 1.1);
        const dr = 0.5 + r() * 0.9;
        ctx.beginPath();
        ctx.ellipse(sx + Math.cos(ang) * dd, sy + 0.5 + Math.sin(ang) * dd * 0.5, dr, dr * 0.5, 0, 0, 7);
        ctx.fill();
      }
    } else if (d.k === 'scorch') {
      ctx.globalAlpha = fade * 0.45;
      ctx.fillStyle = '#14110e';
      ctx.beginPath();
      ctx.ellipse(sx, sy + 1, d.r, d.r * 0.46, 0, 0, 7);
      ctx.fill();
      ctx.globalAlpha = fade * 0.25;
      ctx.fillStyle = '#4a4640';
      ctx.beginPath();
      ctx.ellipse(sx, sy + 1, d.r * 0.6, d.r * 0.26, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }
}

// ---- 9. Wind-Bent Smoke Plumes ----
const SMOKE = [];
const MAX_SMOKE = 85;
let SMOKE_ACC = 0;

function smokeSpr() {
  if (SMOKE_SPR) return SMOKE_SPR;
  const c = document.createElement('canvas');
  c.width = 24; c.height = 24;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(12, 12, 1, 12, 12, 12);
  gr.addColorStop(0, 'rgba(185,178,168,0.62)');
  gr.addColorStop(0.55, 'rgba(135,130,124,0.28)');
  gr.addColorStop(1, 'rgba(110,106,102,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 24, 24);
  return SMOKE_SPR = c;
}

function emitSmoke(x, y, z, big) {
  if (SMOKE.length >= MAX_SMOKE) SMOKE.shift();
  SMOKE.push({
    x: x + rand(-2, 2),
    y: y + rand(-2, 2),
    z: z || 6,
    vz: big ? rand(11, 16) : rand(8, 12),
    r0: big ? 3.2 : 2.1,
    r1: big ? 11.5 : 7.5,
    life: big ? rand(2.2, 3.4) : rand(1.5, 2.4),
    maxLife: 0,
    ph: Math.random() * 6.28
  });
  SMOKE[SMOKE.length - 1].maxLife = SMOKE[SMOKE.length - 1].life;
}

function updateAndDrawSmoke(dt, toS) {
  SMOKE_ACC += dt;
  if (SMOKE_ACC >= 0.22) {
    SMOKE_ACC = 0;
    if (G && G.fires) {
      for (const f of G.fires) {
        if (f.burn > 0) emitSmoke(f.x, f.y, f.k === 'brazier' ? 14 : 7, f.burn > HOUR * 0.5);
        else if (f.embers > 0 && Math.random() < 0.45) emitSmoke(f.x, f.y, 6, false);
      }
    }
    // Home shelter chimney smoke when stove is built
    if (G && G.F && G.F.stove > 0) {
      emitSmoke(0, -40, 38, false);
    }
  }
  if (!SMOKE.length) return;
  const w = typeof WX !== 'undefined' ? WX.wind : 0.4;
  const spr = smokeSpr();
  const tm = performance.now() / 1000;
  for (let i = SMOKE.length - 1; i >= 0; i--) {
    const p = SMOKE[i];
    p.life -= dt;
    if (p.life <= 0) { SMOKE.splice(i, 1); continue; }
    const age = 1 - p.life / p.maxLife;
    p.z += p.vz * dt * (1 - age * 0.35);
    // wind bends smoke down-right in iso screen space (world +x, -y)
    const drift = (4 + w * 18) * (0.3 + age * 1.1);
    p.x += (drift * 0.7 + Math.sin(tm * 1.8 + p.ph) * 2.5) * dt;
    p.y += (-drift * 0.45 + Math.cos(tm * 1.4 + p.ph) * 1.5) * dt;
    const [sx, sy] = toS(p.x, p.y);
    const syz = sy - p.z;
    if (sx < -24 || sx > W + 24 || syz < -24 || syz > H + 24) continue;
    const r = p.r0 + (p.r1 - p.r0) * age;
    const a = Math.sin(age * Math.PI) * (0.55 - age * 0.2);
    if (a <= 0.01) continue;
    ctx.globalAlpha = a;
    ctx.drawImage(spr, RP(sx - r), RP(syz - r), r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
}

// ---- 10. v10.103 Mob Special VFX: Searchlight Cones, Arc Lightning, Acid Globs & Spore Hazards ----
function drawEnemyGroundVFX(e, sx, sy, toS) {
  if (e.t === 'drone') {
    const fa = e.faceA || 0, len = 76, halfA = 0.34;
    const [ax, ay] = toS(e.x, e.y);
    const [bx, by] = toS(e.x + Math.cos(fa - halfA) * len, e.y + Math.sin(fa - halfA) * len);
    const [cx, cy] = toS(e.x + Math.cos(fa + halfA) * len, e.y + Math.sin(fa + halfA) * len);
    const [mx, my] = toS(e.x + Math.cos(fa) * len, e.y + Math.sin(fa) * len);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createLinearGradient(ax, ay, mx, my);
    if (e.aggro) {
      gr.addColorStop(0, 'rgba(255,86,62,0.34)');
      gr.addColorStop(0.65, 'rgba(240,68,46,0.14)');
      gr.addColorStop(1, 'rgba(220,50,36,0)');
    } else {
      gr.addColorStop(0, 'rgba(255,218,120,0.28)');
      gr.addColorStop(0.65, 'rgba(245,190,92,0.10)');
      gr.addColorStop(1, 'rgba(235,175,78,0)');
    }
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.lineTo(cx, cy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (e.t === 'crawler' && e.chgWind > 0) {
    const p = 1 - e.chgWind / 0.45;
    ctx.save();
    ctx.strokeStyle = `rgba(255,180,74,${(0.35 + p * 0.45).toFixed(3)})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 1, 7 + p * 6, (7 + p * 6) * 0.42, 0, 0, 7);
    ctx.stroke();
    ctx.restore();
  }
}

function drawEnemyOverlayVFX(e, sx, sy, z, toS) {
  // Security Drone electric arc lightning bolt to player
  if (e.t === 'drone' && e.zapT > 0 && !dead) {
    const [px, py] = toS(P.x, P.y);
    const x0 = sx, y0 = sy - 7 * z, x1 = px, y1 = py - 8;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass === 0 ? 'rgba(104,220,255,0.65)' : '#f0ffff';
      ctx.lineWidth = pass === 0 ? 2.4 : 0.9;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      for (let k = 1; k < 6; k++) {
        const t = k / 6;
        ctx.lineTo(x0 + (x1 - x0) * t + rand(-3.5, 3.5), y0 + (y1 - y0) * t + rand(-3.5, 3.5));
      }
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Night Stalker piercing cyan eye glint in low light
  if (e.t === 'stalker' && typeof darkness === 'function' && darkness() > 0.25) {
    const fa = e.faceA || 0;
    const fx = Math.cos(fa) - Math.sin(fa), fy = (Math.cos(fa) + Math.sin(fa)) * 0.5;
    const ex = sx + fx * 3.2 * z, ey = sy - 11.5 * z + fy * 1.4 * z;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(ex, ey, 0, ex, ey, 5.5 * z);
    gr.addColorStop(0, 'rgba(190,255,255,0.65)');
    gr.addColorStop(1, 'rgba(120,220,240,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(ex - 6 * z, ey - 6 * z, 12 * z, 12 * z);
    ctx.restore();
  }
}

function drawProjAndHaz(D, toS, lights) {
  const tm = performance.now() / 1000;
  if (typeof HAZ !== 'undefined' && HAZ.length) {
    for (const hz of HAZ) {
      const [sx, sy] = toS(hz.x, hz.y);
      if (sx < -40 || sx > W + 40 || sy < -40 || sy > H + 40) continue;
      const fade = Math.max(0, Math.min(1, hz.life / 1.5));
      if (lights) lights.push({ x: hz.x, y: hz.y, r: hz.r * 1.6, col: `rgba(148,235,76,${(0.24 * fade).toFixed(3)})` });
      D.push({
        y: hz.x + hz.y - 4,
        f: () => {
          ctx.save();
          if (hz.k === 'acid') {
            ctx.globalAlpha = fade * 0.65;
            ctx.fillStyle = '#549c24';
            ctx.beginPath();
            ctx.ellipse(sx, sy + 1, hz.r * 0.95, hz.r * 0.44, 0, 0, 7);
            ctx.fill();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = fade * 0.45;
            ctx.fillStyle = '#b4ff5a';
            ctx.beginPath();
            ctx.ellipse(sx, sy + 1, hz.r * 0.58, hz.r * 0.25, 0, 0, 7);
            ctx.fill();
            // bubbling ring
            const ph = (((tm * 1.4 + hz.x) % 1) + 1) % 1;
            const br = Math.max(0.5, 1 + ph * hz.r * 0.5);
            ctx.strokeStyle = '#e0ff9a';
            ctx.lineWidth = 0.6;
            ctx.globalAlpha = fade * (1 - ph) * 0.7;
            ctx.beginPath();
            ctx.ellipse(sx + Math.sin(hz.x) * 3, sy + 1, br, br * 0.44, 0, 0, 7);
            ctx.stroke();
          } else {
            // Spore Bloater toxic cloud
            ctx.globalCompositeOperation = 'lighter';
            const gr = ctx.createRadialGradient(sx, sy - 4, 2, sx, sy - 4, hz.r * 1.1);
            gr.addColorStop(0, `rgba(176,245,98,${(0.32 * fade).toFixed(3)})`);
            gr.addColorStop(0.55, `rgba(116,184,56,${(0.18 * fade).toFixed(3)})`);
            gr.addColorStop(1, 'rgba(84,132,42,0)');
            ctx.fillStyle = gr;
            ctx.beginPath();
            ctx.ellipse(sx, sy - 3, hz.r * 1.15, hz.r * 0.65, 0, 0, 7);
            ctx.fill();
          }
          ctx.restore();
        }
      });
    }
  }
  if (typeof PROJ !== 'undefined' && PROJ.length) {
    for (const p of PROJ) {
      const [sx, sy] = toS(p.x, p.y);
      if (sx < -24 || sx > W + 24 || sy < -24 || sy > H + 24) continue;
      if (lights) lights.push({ x: p.x, y: p.y, r: 22, col: 'rgba(165,255,80,0.3)' });
      D.push({
        y: p.x + p.y + 2,
        f: () => {
          // ground shadow under arcing acid glob so player can read trajectory
          ctx.fillStyle = 'rgba(12,16,20,0.32)';
          ctx.beginPath();
          ctx.ellipse(sx, sy + 1, 3.0, 1.3, 0, 0, 7);
          ctx.fill();
          const py = RP(sy - Math.max(0, p.z));
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const gr = ctx.createRadialGradient(sx, py, 0, sx, py, 6.5);
          gr.addColorStop(0, 'rgba(225,255,140,0.92)');
          gr.addColorStop(0.45, 'rgba(145,235,62,0.55)');
          gr.addColorStop(1, 'rgba(100,190,40,0)');
          ctx.fillStyle = gr;
          ctx.fillRect(sx - 6.5, py - 6.5, 13, 13);
          ctx.restore();
          ctx.fillStyle = '#e8ff9a';
          ctx.beginPath();
          ctx.arc(sx, py, 1.9, 0, 7);
          ctx.fill();
        }
      });
    }
  }
}
