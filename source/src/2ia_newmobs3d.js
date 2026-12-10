// ================= v10.103 NEW MOBS: 9 ARTICULATED 3D SDF RIGS & CORPSES =================
// Bile Spitter, Spore Bloater, Feral Mongrel, Ash Lurker (with burrowed ambush pose),
// Night Stalker, Security Drone (spinning rotors + optic), Ironback Crawler, Dustbuck (antlered stag),
// and Ash Hare (bounding hop). Rendered through Dustbound's 16-direction SDF pixel-art pipeline.

Object.assign(ECFG, {
  spitter: { S: .54, LW: 40, LH: 30, AX: 20, AY: 22, cap: 5 },
  bloater: { S: .54, LW: 38, LH: 42, AX: 19, AY: 36, cap: 5 },
  mongrel: { S: .54, LW: 42, LH: 30, AX: 21, AY: 24, cap: 5 },
  lurker:  { S: .54, LW: 42, LH: 28, AX: 21, AY: 21, cap: 5 },
  stalker: { S: .54, LW: 38, LH: 40, AX: 19, AY: 34, cap: 5 },
  drone:   { S: .54, LW: 38, LH: 40, AX: 19, AY: 34, cap: 5 },
  crawler: { S: .54, LW: 46, LH: 32, AX: 23, AY: 24, cap: 5 },
  stag:    { S: .54, LW: 46, LH: 44, AX: 23, AY: 38, cap: 5 },
  hare:    { S: .54, LW: 30, LH: 24, AX: 15, AY: 19, cap: 5 }
});

Object.assign(CCFG, {
  spitter: { S: .54, LW: 36, LH: 22, AX: 18, AY: 12, cap: 4 },
  bloater: { S: .54, LW: 42, LH: 28, AX: 21, AY: 16, cap: 4 },
  mongrel: { S: .54, LW: 38, LH: 22, AX: 19, AY: 12, cap: 4 },
  lurker:  { S: .54, LW: 38, LH: 22, AX: 19, AY: 12, cap: 4 },
  stalker: { S: .54, LW: 42, LH: 26, AX: 21, AY: 15, cap: 4 },
  drone:   { S: .54, LW: 36, LH: 24, AX: 18, AY: 14, cap: 4 },
  crawler: { S: .54, LW: 44, LH: 26, AX: 22, AY: 15, cap: 4 },
  stag:    { S: .54, LW: 46, LH: 28, AX: 23, AY: 16, cap: 4 },
  hare:    { S: .54, LW: 26, LH: 16, AX: 13, AY: 9,  cap: 4 }
});

Object.assign(CPOOL, {
  spitter: ['rgba(128,210,58,0.52)', 'rgba(68,118,28,0.52)'],
  bloater: ['rgba(134,205,62,0.54)', 'rgba(72,115,34,0.50)'],
  mongrel: ['rgba(94,16,10,0.58)',   'rgba(58,9,5,0.52)'],
  lurker:  ['rgba(116,124,42,0.50)', 'rgba(68,72,22,0.48)'],
  stalker: ['rgba(54,32,58,0.56)',   'rgba(32,16,36,0.52)'],
  drone:   ['rgba(24,26,30,0.62)',   'rgba(48,42,32,0.46)'],
  crawler: ['rgba(104,116,44,0.52)', 'rgba(62,68,26,0.50)'],
  stag:    ['rgba(96,16,10,0.58)',   'rgba(60,8,4,0.52)'],
  hare:    ['rgba(92,16,10,0.52)',   'rgba(58,8,5,0.46)']
});

const SPITV = [
  { sh: ['#5a6e3e', '#3e4e2a', '#263218'], sac: ['#a6df52', '#7ab834', '#4e7c20'], leg: '#363c24' },
  { sh: ['#4e6656', '#34483c', '#202e26'], sac: ['#b8ea62', '#82c23c', '#508222'], leg: '#2e3832' },
  { sh: ['#6a683a', '#4c4a26', '#2e2e16'], sac: ['#c6e458', '#90b832', '#5c7a1c'], leg: '#3c3a22' }
];
const BLOATV = [
  { sk: ['#86926a', '#64704e', '#404a32'], sac: ['#c6ee68', '#90c23a', '#5a8020'], rag: '#4a4236' },
  { sk: ['#8a7c76', '#665a56', '#423836'], sac: ['#d4e462', '#9ab436', '#647820'], rag: '#3e3a38' },
  { sk: ['#8c845e', '#6a6242', '#443e28'], sac: ['#b8f06a', '#80be3a', '#4e7c22'], rag: '#4e3e2e' }
];
const MONGV = [
  { fur: ['#9c6e46', '#764e2e', '#4c301a'], bel: '#c2a078', ear: '#5a3822', eye: '#f2b840' },
  { fur: ['#78726a', '#56504a', '#36322e'], bel: '#a49c90', ear: '#3e3a36', eye: '#f0a63a' },
  { fur: ['#8a6a4e', '#624834', '#3c2c1e'], bel: '#b0987c', ear: '#483424', eye: '#ffd058' }
];
const LURKV = [
  { sh: ['#7c7468', '#5c544a', '#3a342e'], pl: ['#9c9282', '#766e60', '#4e483e'], leg: '#4a4238', eye: '#f0b848' },
  { sh: ['#988468', '#74624a', '#4c3e2e'], pl: ['#b8a282', '#8e7a5e', '#60503c'], leg: '#5a4a36', eye: '#ffaa38' },
  { sh: ['#5c5a58', '#42403e', '#282626'], pl: ['#787470', '#585450', '#383634'], leg: '#343230', eye: '#e8c454' }
];
const STALKV = [
  { sk: ['#72747a', '#505258', '#303238'], sp: '#989ca4', eye: '#c8ffff' },
  { sk: ['#625e66', '#444048', '#28242c'], sp: '#86808e', eye: '#b8f4ff' },
  { sk: ['#78706a', '#544e4a', '#34302c'], sp: '#9a928a', eye: '#d8fff4' }
];
const DRONEV = [
  { bd: ['#6c7462', '#4c5444', '#2e342a'], trim: ['#c89638', '#986e22', '#644612'], st: '#8e969c' },
  { bd: ['#787c82', '#565a60', '#36383e'], trim: ['#b85430', '#86381c', '#562210'], st: '#9aa0a6' },
  { bd: ['#8e7c44', '#685a2e', '#42381c'], trim: ['#464a4e', '#2e3236', '#1a1c1e'], st: '#868c90' }
];
const CRAWLV = [
  { rk: ['#7e7c76', '#5e5c56', '#3c3a36'], pl: ['#98948c', '#726e68', '#4a4844'], leg: '#464038', seam: '#d89a42' },
  { rk: ['#7c6658', '#5c4a3e', '#3a2e26'], pl: ['#967c6a', '#705a4c', '#483a30'], leg: '#44362e', seam: '#e08638' },
  { rk: ['#64686e', '#484c52', '#2c3034'], pl: ['#7e848c', '#5c626a', '#3c4046'], leg: '#363a3e', seam: '#c8a852' }
];
const STAGV = [
  { fur: ['#9c8062', '#785e46', '#4e3c2c'], bel: '#d2c2a8', ant: ['#b8a88c', '#8e7e64', '#5e523e'] },
  { fur: ['#aa9272', '#846e54', '#584836'], bel: '#ded0b8', ant: ['#c6b698', '#9a8a6e', '#685c48'] },
  { fur: ['#827a72', '#605a54', '#3e3a36'], bel: '#c2bab0', ant: ['#a8a092', '#80786c', '#565046'] }
];
const HAREV = [
  { fur: ['#b09c82', '#8a7860', '#5c4e3e'], bel: '#dfd2be', ear: '#c88c7e' },
  { fur: ['#968878', '#726658', '#4c4238'], bel: '#ccc2b4', ear: '#b88276' },
  { fur: ['#a48868', '#7e664c', '#544230'], bel: '#d6c4aa', ear: '#c48676' }
];

// ---------- 1. Bile Spitter ----------
function spitterPose(theta, mode, ph, V, vi) {
  const TAU = 6.2832, P = [], { f, r, B } = frameB(theta);
  const atk = mode === 4, spit = atk ? Math.sin(Math.PI * Math.min(1, ph * 1.25)) : 0;
  const sh = MC(V.sh[0], V.sh[1], V.sh[2]), shD = MC(V.sh[1], V.sh[2], dk(V.sh[2], .7));
  const sac = MC(V.sac[0], V.sac[1], V.sac[2]), glow = MC('#e8ff90', '#a8ff48', null, 1);
  const leg = MC(V.leg), eye = MC('#f0ff88', '#b8ff40', null, 1);
  const bob = atk ? 0 : .32 * Math.abs(Math.sin(TAU * ph * 2));
  const rear = atk ? spit * 3.0 : 0;
  // swollen luminous acid abdomen (contracts & pitches forward during spit)
  const sacPulse = 1 + .06 * Math.sin(TAU * ph) + (atk ? -.14 * spit : 0);
  const ab = B(-4.2 + spit * 1.1, 0, 5.8 + bob + spit * .9);
  P.push(pEll(ab, f, r, [0, 0, 1], [4.6 * sacPulse, 3.8 * sacPulse, 3.3 * sacPulse], sac, (p, n) => {
    const q = vsub(p, ab);
    if (hnoise(q[0] * 1.8, q[1] * 1.8, q[2] * 1.8) > .95) return glow;
    if (Math.abs(vdot(q, r)) < .25 && q[2] > 1.2) return shD;
    return sac;
  }));
  // dorsal acid nodules along the sac
  for (const [a, b, z, rr] of [[-5.6, -1.6, 8.2, .9], [-5.2, 1.5, 8.1, .85], [-2.8, 0, 8.6, 1.0]]) {
    P.push(pSph(B(a + spit * .8, b, z + bob + spit * .7), rr, glow, null));
  }
  // armored thorax
  const th = B(1.2 + spit * .7, 0, 4.9 + bob + rear * .5);
  P.push(pEll(th, f, r, [0, 0, 1], [2.4, 2.6, 1.9], sh, (p) => Math.abs(vdot(vsub(p, th), f)) < .25 ? shD : sh));
  // head with 4 glowing eyes & glowing spit maw
  const hc = B(4.3 + spit * 1.3, 0, 4.3 + bob + rear);
  P.push(pSph(hc, 1.8, shD, null));
  if (atk && spit > .2) P.push(pSph(vadd(hc, B(1.5, 0, -.3)), .95 * spit, glow, null));
  for (const s of [-1, 1]) {
    P.push(pSph(vadd(hc, B(.9, s * .95, .6)), .48, eye, null));
    P.push(pSph(vadd(hc, B(.4, s * 1.35, .35)), .34, eye, null));
    const open = atk ? .85 * spit : .15;
    const m0 = vadd(hc, B(1.1, s * .8, -.55)), m1 = vadd(hc, B(2.6, s * (.35 + open), -.8));
    P.push(pCap(m0, m1, .34, leg, null));
  }
  // 6 tripod legs with glowing knee joints
  const LEGS = [[2.0, -1, 0], [2.0, 1, .5], [.6, -1, .5], [.6, 1, 0], [-1.0, -1, 0], [-1.0, 1, .5]];
  LEGS.forEach(([a0, s, pp], i) => {
    const phi = ph + pp, c = Math.cos(TAU * phi), front = i < 2;
    const st = atk ? 0 : 2.1 * Math.sin(TAU * phi), lift = atk ? 0 : 1.0 * Math.max(0, c);
    const att = vadd(th, B(a0 - 1.1, s * 2.1, -.6)), splay = [1.8, .1, -1.9][i >> 1];
    let foot = B(a0 + splay * 1.3 + st, s * 6.4, .25 + lift);
    if (atk && front) foot = vadd(hc, B(1.3, s * 2.8, -.4 + spit * 2.2));
    const knee = vadd(att, B(splay * .45 + st * .3, s * 2.9, 3.2));
    P.push(pCap(att, knee, .48, leg, null));
    P.push(pCap(knee, foot, .34, leg, null));
    P.push(pSph(knee, .55, i === 2 || i === 3 ? glow : sh, null));
  });
  return P;
}

// ---------- 2. Spore Bloater ----------
function bloaterPose(theta, mode, ph, V, vi) {
  const TAU = 6.2832, P = [], { f, r, B } = frameB(theta);
  const atk = mode === 4, heave = atk ? Math.sin(Math.PI * Math.min(1, ph * 1.25)) : 0;
  const sk = MC(V.sk[0], V.sk[1], V.sk[2]), sac = MC(V.sac[0], V.sac[1], V.sac[2]);
  const glow = MC('#ebff96', '#b0ff4a', null, 1), rag = MC(V.rag), dark = MC('#262218');
  const s2 = Math.sin(TAU * ph), sway = atk ? 0 : 1.1 * s2, hipC = 11.4 - .6 * Math.abs(s2);
  const up = vnorm([f[0] * (.28 + (atk ? .28 * heave : 0)), f[1] * (.28 + (atk ? .28 * heave : 0)), .94]);
  const pelvis = vadd(B(atk ? heave * 2.2 : 0, sway, 0), [0, 0, hipC]);
  const at = (u, a, b) => vadd(vadd(vadd(pelvis, vmul(up, u)), vmul(f, a)), vmul(r, b));
  // thick splayed legs
  for (let i = 0; i < 2; i++) {
    const sd = i ? 1 : -1, phi = ph + (i ? .5 : 0), c = Math.cos(TAU * phi);
    const fa = atk ? (i ? -2.2 : 2.0) : 2.6 * Math.sin(TAU * phi), fl = atk ? 0 : 1.1 * Math.max(0, c);
    const hip = vadd(pelvis, vadd(vmul(r, sd * 2.6), [0, 0, -.5]));
    const [knee, ank] = ik2(hip, vadd(B(fa, sd * 3.1, 0), [0, 0, 1 + fl]), 6.2, 5.8, f);
    P.push(pCap(hip, knee, 1.95, rag, null));
    P.push(pCap(knee, ank, 1.65, sk, null));
    P.push(pSph(ank, 1.5, dark, null));
  }
  // huge distended belly & swollen asymmetrical chest
  const belly = at(3.8, 1.8, .3);
  P.push(pEll(belly, f, r, up, [4.6, 5.4, 4.9], sac, (p) => {
    const q = vsub(p, belly);
    if (hnoise(q[0] * 1.4, q[1] * 1.4, q[2] * 1.4) > .92) return glow;
    if (q[2] < -2.2) return rag;
    return vdot(q, f) > -.5 ? sac : sk;
  }));
  const chest = at(8.2, .4, -.3);
  P.push(pEll(chest, f, r, up, [3.5, 4.8, 3.6], sk, (p) => hnoise(p[0] * 1.7, p[1] * 1.7, p[2] * 1.7) > 1.0 ? glow : sk));
  // clustered glowing spore pustules over shoulders & back
  for (const [u, a, b, rr] of [[10.6, -.8, 3.6, 2.0], [9.8, -2.4, -2.6, 1.7], [6.8, -3.0, 1.4, 1.8], [5.4, 4.4, -1.6, 1.3], [8.8, 2.6, 2.4, 1.2], [11.6, -1.6, .6, 1.4]]) {
    P.push(pSph(at(u, a, b), rr * (1 + .07 * Math.sin(TAU * ph + u)), rr > 1.5 ? sac : glow, (p) => hnoise(p[0] * 2.5, p[1] * 2.5, p[2] * 2.5) > .85 ? glow : sac));
  }
  // sunken twisted head
  const hc = at(12.6, 2.4, -.5);
  P.push(pSph(hc, 2.9, sk, (p) => {
    const q = vsub(p, hc), l = vlen(q) || 1, na = vdot(q, f) / l, nb = vdot(q, r) / l, nc = q[2] / l;
    if (na > .65 && Math.abs(nb - .32) < .16 && Math.abs(nc - .15) < .16) return glow;
    if (na > .65 && Math.abs(nb + .36) < .12 && Math.abs(nc + .05) < .12) return glow;
    if (na > .74 && Math.abs(nb) < .35 && nc < -.32 && nc > -.68) return dark;
    return sk;
  }));
  // heavy bloated arms
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, S = at(8.8, .2, s * 4.8), phi = ph + (i ? 0 : .5);
    const al = atk ? .7 + 1.15 * heave : .4 + .28 * Math.sin(TAU * phi);
    const d1 = vnorm(vadd(vadd(vmul(up, -Math.cos(al)), vmul(f, Math.sin(al))), vmul(r, s * .25)));
    const el = vadd(S, vmul(d1, 4.6));
    const d2 = vnorm(vadd(vadd(vmul(up, -Math.cos(al + .35)), vmul(f, Math.sin(al + .35))), vmul(r, s * .08)));
    const hd = vadd(el, vmul(d2, 4.4));
    P.push(pCap(S, el, 1.55, sk, null));
    P.push(pCap(el, hd, 1.35, sk, null));
    P.push(pSph(hd, 1.25, sac, null));
  }
  return P;
}

// ---------- 3. Feral Mongrel ----------
function mongrelPose(theta, mode, ph, V, vi) {
  const TAU = 6.2832, P = [], { f, r, B } = frameB(theta);
  const atk = mode === 4, lunge = atk ? Math.sin(Math.PI * Math.min(1, ph * 1.25)) : 0;
  const fur = MC(V.fur[0], V.fur[1], V.fur[2]), furD = MC(V.fur[1], V.fur[2], dk(V.fur[2], .7));
  const bel = MC(V.bel), ear = MC(V.ear), eye = MC(V.eye, V.eye, null, 1), nose = MC('#1c1614'), fang = MC('#f4efe0');
  const furDet = (p) => Math.sin(p[0] * 3.8 + p[2] * 4.4) * Math.sin(p[1] * 4.1 - p[2] * 2.9) > .42 ? furD : fur;
  // galloping spine flex
  const flex = atk ? lunge * 1.6 : Math.sin(TAU * ph) * 1.1;
  const L = atk ? lunge * 3.0 : 0, rear = atk ? lunge * 2.2 : 0;
  const rump = B(-4.6 + L * .4, 0, 7.2 - flex * .45);
  const chest = B(3.2 + L, 0, 7.6 + flex * .5 + rear * .6);
  P.push(pCap(rump, chest, 2.55, fur, furDet));
  P.push(pEll(B(2.2 + L * .8, 0, 7.3 + flex * .4 + rear * .5), f, r, [0, 0, 1], [3.6, 2.7, 2.9], fur, (p) => p[2] < 5.6 ? bel : furDet(p)));
  P.push(pEll(B(-3.4 + L * .4, 0, 6.9 - flex * .4), f, r, [0, 0, 1], [2.9, 2.2, 2.3], fur, furDet));
  // bristling dorsal hackles along shoulders
  for (let k = 0; k < 4; k++) {
    const t = k / 3, bx = 0.2 + t * 4.2 + L * .8, bz = 9.7 + flex * .4 + t * .6 + rear * .5;
    P.push(pCap(B(bx, 0, bz - .6), B(bx - .9, 0, bz + .9), .55 - t * .06, furD, null));
  }
  // neck & snarling canine head
  const neckTop = B(6.2 + L, 0, 9.8 + flex * .4 + rear);
  P.push(pCap(chest, neckTop, 1.75, fur, furDet));
  const hc = B(7.8 + L, 0, 10.6 + flex * .3 + rear + (atk ? -.6 * lunge : 0));
  P.push(pSph(hc, 2.15, fur, furDet));
  const snout = vadd(hc, B(3.2, 0, -.65));
  P.push(pCap(vadd(hc, B(.6, 0, -.2)), snout, 1.15, fur, furDet));
  P.push(pSph(vadd(snout, B(.4, 0, .15)), .55, nose, null));
  // jaw + white fangs on lunge
  const jawDrop = atk ? .75 * lunge : .1;
  const jaw = vadd(hc, B(2.6, 0, -1.35 - jawDrop));
  P.push(pCap(vadd(hc, B(.3, 0, -1.0)), jaw, .65, furD, null));
  if (atk && lunge > .2) {
    for (const s of [-1, 1]) P.push(pCap(vadd(snout, B(-.4, s * .45, -.5)), vadd(snout, B(-.3, s * .45, -1.25)), .22, fang, null));
  }
  // pointed ragged ears + glowing amber eyes
  for (const s of [-1, 1]) {
    const droop = (vi === 1 && s === 1) ? -.8 : 0;
    const e0 = vadd(hc, B(-.6, s * 1.4, 1.5)), e1 = vadd(hc, B(-1.1, s * (2.0 + droop * .3), 3.6 + droop));
    P.push(pCap(e0, e1, .58, fur, (p) => vdot(vsub(p, e0), f) > .15 ? ear : fur));
    P.push(pSph(vadd(hc, B(1.25, s * 1.05, .55)), .42, eye, null));
  }
  // 4 IK bounding legs
  const LEGS = [[3.4, -1, 0, 0], [3.4, 1, 0, .18], [-4.4, -1, 1, .52], [-4.4, 1, 1, .68]];
  for (const [a0, s, back, pp] of LEGS) {
    const phi = ph + pp, st = Math.sin(TAU * phi), lift = Math.max(0, Math.cos(TAU * phi));
    const hip = B(a0 + (back ? L * .4 : L), s * 1.8, back ? 6.8 - flex * .4 : 6.7 + flex * .4 + rear * .5);
    const reach = atk ? (back ? a0 - 1.4 : a0 + 3.4 + L) : a0 + st * 3.4;
    const pz = atk ? (back ? .5 : 1.0 + lunge * 2.8) : .5 + lift * 2.1;
    const paw = B(reach, s * 2.0, pz);
    const [knee, ank] = ik2(hip, paw, 3.8, 3.6, back ? vmul(f, -1) : f);
    P.push(pCap(hip, knee, .85, fur, null));
    P.push(pCap(knee, ank, .58, furD, null));
    P.push(pSph(ank, .65, nose, null));
  }
  // whipping tail
  let prev = B(-6.6 + L * .4, 0, 7.1 - flex * .4);
  for (let k = 1; k <= 4; k++) {
    const sw = Math.sin(TAU * ph + k * .8) * (1.2 + k * .35);
    const nx = B(-6.6 - k * 1.65 + L * .4, sw, 7.1 + k * .45 - flex * .3);
    P.push(pCap(prev, nx, .65 - k * .1, k > 2 ? furD : fur, null));
    prev = nx;
  }
  return P;
}

// ---------- 4. Ash Lurker (Burrowed Mound & Emerged Antlion/Scorpion) ----------
function lurkerPose(theta, mode, ph, V, vi) {
  const TAU = 6.2832, P = [], { f, r, B } = frameB(theta);
  const sh = MC(V.sh[0], V.sh[1], V.sh[2]), pl = MC(V.pl[0], V.pl[1], V.pl[2]);
  const leg = MC(V.leg), eye = MC(V.eye, V.eye, null, 1);
  const ash = MC('#968874', '#746858', '#4e463a'), ashD = MC('#685c4e', '#4c4238', '#302a22');
  // mode 2 = burrowed ambush dust mound with twitching pincer tips & slit eyes peeking out!
  if (mode === 2) {
    const tw = Math.sin(TAU * ph) * .35;
    P.push(pEll(B(0, 0, 1.3), f, r, [0, 0, 1], [6.6, 5.8, 2.3], ash, (p) => hnoise(p[0] * 1.9, p[1] * 1.9, p[2] * 2.5) > .55 ? ashD : ash));
    P.push(pEll(B(.5, 0, 2.1), f, r, [0, 0, 1], [3.6, 3.2, 1.6], pl, null));
    for (const s of [-1, 1]) {
      P.push(pSph(B(2.9, s * 1.1, 2.5), .38, eye, null));
      const p0 = B(3.2, s * 1.8, 1.6), p1 = B(5.6 + tw, s * (1.0 - tw * .4), 2.1);
      P.push(pCap(p0, p1, .45, leg, null));
    }
    return P;
  }
  const atk = mode === 4, snap = atk ? Math.sin(Math.PI * Math.min(1, ph * 1.3)) : 0;
  const bob = atk ? 0 : .28 * Math.abs(Math.sin(TAU * ph * 2));
  // 4 overlapping armored carapace segments
  for (let k = 0; k < 4; k++) {
    const a = -3.8 + k * 2.3 + (atk ? snap * .9 : 0), z = 3.5 + bob + (k === 2 ? .5 : 0);
    const rw = 4.2 - Math.abs(k - 1.5) * .65;
    P.push(pEll(B(a, 0, z), f, r, [0, 0, 1], [2.1, rw, 1.85], k & 1 ? pl : sh, (p) => Math.abs(vdot(vsub(p, B(a, 0, z)), r)) < .22 ? leg : (k & 1 ? pl : sh)));
  }
  // head & massive curved serrated pincers
  const hc = B(4.6 + snap * 1.4, 0, 3.4 + bob + snap * .8);
  P.push(pEll(hc, f, r, [0, 0, 1], [2.1, 2.6, 1.5], sh, null));
  for (const s of [-1, 1]) {
    P.push(pSph(vadd(hc, B(.9, s * 1.35, .55)), .45, eye, null));
    const spread = atk ? (ph < .45 ? 1.5 * snap : .2) : .65 + .15 * Math.sin(TAU * ph);
    const p0 = vadd(hc, B(1.2, s * 1.7, -.2)), p1 = vadd(hc, B(3.8, s * (2.4 + spread), .2)), p2 = vadd(hc, B(5.9, s * (.8 + spread * .4), .1));
    P.push(pCap(p0, p1, .58, pl, null));
    P.push(pCap(p1, p2, .42, leg, null));
  }
  // 6 digging legs
  const LEGS = [[2.2, -1, 0], [2.2, 1, .5], [0, -1, .5], [0, 1, 0], [-2.2, -1, 0], [-2.2, 1, .5]];
  LEGS.forEach(([a0, s, pp], i) => {
    const phi = ph + pp, st = atk ? 0 : 1.9 * Math.sin(TAU * phi), lift = atk ? 0 : .85 * Math.max(0, Math.cos(TAU * phi));
    const att = B(a0, s * 3.1, 2.7 + bob), knee = B(a0 + st * .4, s * 5.2, 4.2 + lift * .5), foot = B(a0 + st, s * 6.5, .3 + lift);
    P.push(pCap(att, knee, .52, leg, null));
    P.push(pCap(knee, foot, .4, leg, null));
  });
  // curved segmented scorpion-like tail that whips forward on attack
  let prev = B(-5.2, 0, 3.8 + bob);
  for (let k = 1; k <= 5; k++) {
    const whip = atk ? snap * k * .95 : 0;
    const tx = -5.2 - (k < 3 ? k * 1.5 : 3.0 - (k - 2) * 1.5) + whip;
    const tz = 3.8 + k * 1.55 - (k > 3 ? (k - 3) * .5 : 0) + (atk ? -snap * .6 : 0);
    const nx = B(tx, Math.sin(TAU * ph + k) * .35, tz);
    P.push(pCap(prev, nx, .85 - k * .11, k === 5 ? eye : pl, null));
    prev = nx;
  }
  return P;
}

// ---------- 5. Night Stalker ----------
function stalkerPose(theta, mode, ph, V, vi) {
  const TAU = 6.2832, P = [], { f, r, B } = frameB(theta);
  const atk = mode === 4, slash = atk ? Math.sin(Math.PI * Math.min(1, ph * 1.3)) : 0;
  const sk = MC(V.sk[0], V.sk[1], V.sk[2]), sp = MC(V.sp), eye = MC(V.eye, V.eye, null, 1), claw = MC('#c8c4b8', '#8a867c', '#4a4640');
  const s2 = Math.sin(TAU * ph), crouch = atk ? 1.5 * slash : .7 * Math.abs(s2);
  const lean = .62 + (atk ? .28 * slash : 0);
  const up = vnorm([f[0] * Math.sin(lean), f[1] * Math.sin(lean), Math.cos(lean)]);
  const pelvis = vadd(B(atk ? slash * 3.2 : 0, .5 * s2, 0), [0, 0, 12.2 - crouch]);
  const at = (u, a, b) => vadd(vadd(vadd(pelvis, vmul(up, u)), vmul(f, a)), vmul(r, b));
  // digitigrade prowling legs
  for (let i = 0; i < 2; i++) {
    const sd = i ? 1 : -1, phi = ph + (i ? .5 : 0), st = Math.sin(TAU * phi), lift = Math.max(0, Math.cos(TAU * phi));
    const hip = vadd(pelvis, vmul(r, sd * 1.8));
    const paw = B(atk ? (i ? -3.0 : 2.8) : st * 4.2, sd * 2.6, .6 + (atk ? 0 : lift * 2.0));
    const [knee, ank] = ik2(hip, paw, 6.8, 6.6, f);
    P.push(pCap(hip, knee, 1.1, sk, null));
    P.push(pCap(knee, ank, .82, sk, null));
    P.push(pCap(ank, vadd(ank, B(1.8, 0, -.3)), .45, claw, null));
  }
  // gaunt sinewy torso + sharp bony dorsal ridge spikes
  const chest = at(6.8, .4, 0);
  P.push(pCap(pelvis, chest, 1.85, sk, (p) => Math.sin(p[2] * 3.8) > .7 ? sp : sk));
  P.push(pEll(chest, f, r, up, [2.1, 3.3, 2.5], sk, null));
  for (let k = 0; k < 5; k++) {
    const p0 = at(1.8 + k * 1.6, -1.3, 0), p1 = at(1.2 + k * 1.6, -3.2, 0);
    P.push(pCap(p0, p1, .38, sp, null));
  }
  // sleek skull-like head with blazing cyan/white eyes
  const hc = at(10.8, 2.4, 0);
  P.push(pCap(chest, hc, .95, sk, null));
  P.push(pEll(hc, f, r, up, [2.7, 2.1, 2.2], sk, null));
  for (const s of [-1, 1]) P.push(pSph(vadd(hc, B(1.85, s * .95, .35)), .52, eye, null));
  // elongated sickle-clawed arms
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, S = at(7.6, .2, s * 3.4), phi = ph + (i ? 0 : .5);
    const al = atk ? (ph < .45 ? 1.8 * slash : .4) : .95 + .35 * Math.sin(TAU * phi);
    const d1 = vnorm(vadd(vadd(vmul(up, -Math.cos(al)), vmul(f, Math.sin(al))), vmul(r, s * .25)));
    const el = vadd(S, vmul(d1, 5.6));
    const d2 = vnorm(vadd(vadd(vmul(up, -Math.cos(al + .4)), vmul(f, Math.sin(al + .4))), vmul(r, s * .1)));
    const hand = vadd(el, vmul(d2, 5.8));
    P.push(pCap(S, el, .95, sk, null));
    P.push(pCap(el, hand, .75, sk, null));
    for (const k of [-1, 0, 1]) P.push(pCap(hand, vadd(hand, vadd(vmul(d2, 2.8), vmul(r, k * .65))), .24, claw, null));
  }
  return P;
}

// ---------- 6. Security Drone ----------
function dronePose(theta, mode, ph, V, vi) {
  const TAU = 6.2832, P = [], { f, r, B } = frameB(theta), Z = [0, 0, 1];
  const atk = mode === 4, tilt = atk ? .22 : .12;
  const bd = MC(V.bd[0], V.bd[1], V.bd[2]), trim = MC(V.trim[0], V.trim[1], V.trim[2]), st = MC(V.st);
  const dark = MC('#22262a', '#16181c', '#0c0e10');
  const optic = atk ? MC('#ff7058', '#e83020', null, 1) : MC('#ffe27a', '#f0a630', null, 1);
  const arc = MC('#d4ffff', '#68d8ff', null, 1);
  const hover = 13.5 + Math.sin(TAU * ph) * 1.1;
  const C = B(0, 0, hover);
  // armored central hover sphere with hazard band & riveted seams
  P.push(pSph(C, 4.3, bd, (p) => {
    const q = vsub(p, C);
    if (Math.abs(q[2]) < .95) return (Math.floor((Math.atan2(q[1], q[0]) + 4) * 4) & 1) ? trim : dark;
    if (Math.abs(vdot(q, r)) < .22) return dark;
    return bd;
  }));
  // recessed optic visor & glowing scanner eye
  const visor = vadd(C, B(3.6, 0, .2));
  P.push(pBox(visor, f, r, Z, [.8, 2.0, 1.4], .3, dark, null));
  P.push(pSph(vadd(C, B(4.35, 0, .2)), 1.05, optic, null));
  // twin side thruster pods + exhaust glow
  for (const s of [-1, 1]) {
    const pod = vadd(C, B(-.5, s * 4.7, -.2));
    P.push(pBox(pod, f, r, Z, [2.4, 1.15, 1.6], .35, st, null));
    P.push(pSph(vadd(pod, B(-2.2, 0, -.3)), .65, arc, null));
  }
  // top coaxial mast & twin continuously spinning rotor blades!
  const mastTop = vadd(C, [0, 0, 6.2]);
  P.push(pCap(vadd(C, [0, 0, 3.8]), mastTop, .75, dark, null));
  P.push(pSph(mastTop, 1.0, st, null));
  const spinA = theta + ph * TAU * 2;
  const rf = [Math.cos(spinA), Math.sin(spinA), 0], rr = [-Math.sin(spinA), Math.cos(spinA), 0];
  P.push(pBox(vadd(mastTop, [0, 0, .4]), rf, rr, Z, [6.8, .55, .18], .08, dark, null));
  P.push(pBox(vadd(mastTop, [0, 0, .4]), rr, rf, Z, [6.8, .55, .18], .08, dark, null));
  // whip antenna
  P.push(pCap(vadd(C, B(-2.6, 2.1, 2.8)), vadd(C, B(-3.6, 2.6, 7.2)), .18, st, null));
  // underbelly twin arc-taser prongs (flare cyan on attack!)
  for (const s of [-1, 1]) {
    const p0 = vadd(C, B(.8, s * 1.3, -3.7)), p1 = vadd(C, B(3.4 + (atk ? 1.0 : 0), s * .9, -5.0));
    P.push(pCap(p0, p1, .42, st, null));
    if (atk) P.push(pSph(p1, .75, arc, null));
  }
  if (atk) P.push(pCap(vadd(C, B(4.4, -.9, -5.0)), vadd(C, B(4.4, .9, -5.0)), .35, arc, null));
  return P;
}

// ---------- 7. Ironback Crawler ----------
function crawlerPose(theta, mode, ph, V, vi) {
  const TAU = 6.2832, P = [], { f, r, B } = frameB(theta), Z = [0, 0, 1];
  const atk = mode === 4, chg = atk ? Math.sin(Math.PI * Math.min(1, ph * 1.25)) : 0;
  const rk = MC(V.rk[0], V.rk[1], V.rk[2]), pl = MC(V.pl[0], V.pl[1], V.pl[2]);
  const leg = MC(V.leg), seam = MC(V.seam, V.seam, null, 1), dark = MC('#26221e');
  const bob = atk ? 0 : .3 * Math.abs(Math.sin(TAU * ph * 2));
  const L = atk ? chg * 2.6 : 0;
  // massive broad rock-plated carapace
  const core = B(-1.0 + L, 0, 5.2 + bob);
  P.push(pEll(core, f, r, Z, [6.6, 5.2, 3.6], rk, (p) => {
    const q = vsub(p, core), a = vdot(q, f), b = vdot(q, r);
    if (Math.abs(((a + 20) % 3.2) - 1.6) < .2 && q[2] > .2) return seam;
    if (Math.abs(b) < .24 && q[2] > 1.0) return dark;
    return rk;
  }));
  // 3 raised beveled iron/granite armor ridge plates
  for (let k = -1; k <= 1; k++) {
    const pc = B(-1.2 + k * 2.8 + L, 0, 8.2 - Math.abs(k) * .6 + bob);
    P.push(pBox(pc, f, r, Z, [1.5, 4.0 - Math.abs(k) * .7, 1.0], .35, pl, null));
  }
  // armored ramming prow & heavy crushing claws
  const hc = B(5.6 + L, 0, 3.9 + bob - (atk ? chg * .9 : 0));
  P.push(pBox(hc, f, r, Z, [2.2, 3.3, 1.9], .45, pl, null));
  for (const s of [-1, 1]) {
    P.push(pSph(vadd(hc, B(1.2, s * 1.6, .6)), .52, seam, null));
    const cl0 = vadd(hc, B(1.4, s * 2.3, -.4)), cl1 = vadd(hc, B(3.8, s * (1.8 - (atk ? chg * .6 : 0)), -.6));
    P.push(pCap(cl0, cl1, .78, dark, null));
  }
  // 6 heavy braced pillar-legs
  const LEGS = [[2.8, -1, 0], [2.8, 1, .5], [-.4, -1, .5], [-.4, 1, 0], [-3.8, -1, 0], [-3.8, 1, .5]];
  LEGS.forEach(([a0, s, pp]) => {
    const phi = ph + pp, st = atk ? 0 : 1.8 * Math.sin(TAU * phi), lift = atk ? 0 : .8 * Math.max(0, Math.cos(TAU * phi));
    const att = B(a0 + L, s * 4.2, 3.6 + bob), knee = B(a0 + L + st * .4, s * 6.2, 4.6), foot = B(a0 + L + st, s * 6.9, .35 + lift);
    P.push(pCap(att, knee, .95, pl, null));
    P.push(pCap(knee, foot, .8, leg, null));
  });
  return P;
}

// ---------- 8. Dustbuck (Antlered Wasteland Stag) ----------
function stagPose(theta, mode, ph, V, vi) {
  const TAU = 6.2832, P = [], { f, r, B } = frameB(theta), Z = [0, 0, 1];
  const fur = MC(V.fur[0], V.fur[1], V.fur[2]), furD = MC(V.fur[1], V.fur[2], dk(V.fur[2], .72));
  const bel = MC(V.bel), ant = MC(V.ant[0], V.ant[1], V.ant[2]), hoof = MC('#261e18'), eye = MC('#1c1410');
  const flex = Math.sin(TAU * ph) * .9;
  const rump = B(-4.6, 0, 10.6 - flex * .35), sh = B(3.4, 0, 11.2 + flex * .4);
  // lean deer barrel torso with pale belly & white rump patch
  P.push(pCap(rump, sh, 2.75, fur, (p) => p[2] < 9.2 ? bel : vdot(vsub(p, rump), f) < -1.8 ? bel : fur));
  P.push(pEll(B(2.4, 0, 10.8 + flex * .35), f, r, Z, [3.2, 2.5, 2.9], fur, (p) => p[2] < 8.9 ? bel : fur));
  // tufted white-tipped tail
  P.push(pCap(B(-7.0, 0, 11.2 - flex * .3), B(-8.6, Math.sin(TAU * ph) * .5, 12.6), .7, bel, null));
  // graceful arched neck & deer head
  const neckMid = B(5.6, 0, 14.4 + flex * .35), hc = B(7.2, 0, 17.6 + flex * .25);
  P.push(pCap(sh, neckMid, 1.65, fur, null));
  P.push(pCap(neckMid, hc, 1.35, fur, null));
  P.push(pSph(hc, 1.85, fur, null));
  const snout = vadd(hc, B(3.2, 0, -.9));
  P.push(pCap(hc, snout, 1.0, fur, null));
  P.push(pSph(vadd(snout, B(.3, 0, .1)), .48, hoof, null));
  // leaf ears + dark eyes + full branching 3D antlers!
  for (const s of [-1, 1]) {
    P.push(pCap(vadd(hc, B(-.6, s * 1.1, 1.0)), vadd(hc, B(-1.6, s * 2.8, 2.2)), .5, furD, null));
    P.push(pSph(vadd(hc, B(1.1, s * 1.0, .4)), .36, eye, null));
    // branching multi-tine antler rack (variant 2 has one weathered broken tine)
    const a0 = vadd(hc, B(-.2, s * .9, 1.5));
    const a1 = vadd(hc, B(-.8, s * 2.4, 4.4));
    const a2 = vadd(hc, B(.6, s * 3.8, 7.0));
    P.push(pCap(a0, a1, .34, ant, null));
    if (!(vi === 2 && s === 1)) {
      P.push(pCap(a1, a2, .26, ant, null));
      P.push(pCap(a1, vadd(a1, B(2.0, s * .6, 1.8)), .22, ant, null));
      P.push(pCap(vadd(a1, vmul(vsub(a2, a1), .55)), vadd(a2, B(-1.6, s * .6, .9)), .20, ant, null));
    } else {
      P.push(pCap(a1, vadd(a1, B(1.3, s * .4, 1.2)), .24, ant, null));
    }
  }
  // 4 slender IK legs with dark hooves
  const LEGS = [[3.2, -1, 0, 0], [3.2, 1, 0, .22], [-4.5, -1, 1, .52], [-4.5, 1, 1, .74]];
  for (const [a0, s, back, pp] of LEGS) {
    const phi = ph + pp, st = Math.sin(TAU * phi), lift = Math.max(0, Math.cos(TAU * phi));
    const hip = B(a0, s * 1.8, back ? 10.2 - flex * .35 : 10.4 + flex * .35);
    const paw = B(a0 + st * 4.4, s * 1.85, .5 + lift * 2.8);
    const [knee, ank] = ik2(hip, paw, 5.5, 5.4, back ? vmul(f, -1) : f);
    P.push(pCap(hip, knee, .72, fur, null));
    P.push(pCap(knee, ank, .48, furD, null));
    P.push(pSph(ank, .55, hoof, null));
  }
  return P;
}

// ---------- 9. Ash Hare (Bounding Hop) ----------
function harePose(theta, mode, ph, V, vi) {
  const TAU = 6.2832, P = [], { f, r, B } = frameB(theta), Z = [0, 0, 1];
  const fur = MC(V.fur[0], V.fur[1], V.fur[2]), bel = MC(V.bel), ear = MC(V.ear), eye = MC('#1c1410');
  const hop = Math.max(0, Math.sin(TAU * ph));
  const stretch = Math.sin(TAU * ph) * 1.3;
  const hz = hop * 3.6;
  const rump = B(-2.0 - stretch * .5, 0, 3.0 + hz), chest = B(1.5 + stretch * .5, 0, 3.5 + hz + hop * .6);
  P.push(pCap(rump, chest, 2.0, fur, (p) => p[2] < 2.2 + hz ? bel : fur));
  // fluffy pale bob-tail
  P.push(pSph(B(-4.0 - stretch * .5, 0, 3.0 + hz), 1.05, bel, null));
  // head & long swept-back ears
  const hc = B(3.0 + stretch * .6, 0, 5.0 + hz + hop * .5);
  P.push(pSph(hc, 1.55, fur, null));
  P.push(pSph(vadd(hc, B(1.4, 0, -.3)), .65, bel, null));
  for (const s of [-1, 1]) {
    P.push(pSph(vadd(hc, B(.75, s * .95, .35)), .34, eye, null));
    const eb = vadd(hc, B(-.3, s * .65, 1.1));
    const et = vadd(hc, B(-2.2 - hop * .6, s * 1.15, 4.2 - hop * .4));
    P.push(pCap(eb, et, .46, fur, (p) => vdot(vsub(p, eb), f) > .1 ? ear : fur));
  }
  // oversized bounding hind legs & nimble forepaws
  for (const s of [-1, 1]) {
    const hHip = B(-2.2 - stretch * .5, s * 1.4, 2.5 + hz);
    const hFoot = B(-2.8 - stretch * 1.4, s * 1.65, .4 + hop * 2.2);
    P.push(pCap(hHip, hFoot, .72, fur, null));
    const fSh = B(1.6 + stretch * .5, s * 1.1, 2.8 + hz + hop * .5);
    const fPaw = B(2.6 + stretch * 1.3, s * 1.2, .35 + hop * 2.6);
    P.push(pCap(fSh, fPaw, .48, fur, null));
  }
  return P;
}

// Dispatch helpers used by enemyRig and corpseRig in 2i_creatures3d.js
function newMobPose(t, th, mode, ph, v) {
  switch (t) {
    case 'spitter': return spitterPose(th, mode, ph, SPITV[v], v);
    case 'bloater': return bloaterPose(th, mode, ph, BLOATV[v], v);
    case 'mongrel': return mongrelPose(th, mode, ph, MONGV[v], v);
    case 'lurker':  return lurkerPose(th, mode, ph, LURKV[v], v);
    case 'stalker': return stalkerPose(th, mode, ph, STALKV[v], v);
    case 'drone':   return dronePose(th, mode, ph, DRONEV[v], v);
    case 'crawler': return crawlerPose(th, mode, ph, CRAWLV[v], v);
    case 'stag':    return stagPose(th, mode, ph, STAGV[v], v);
    case 'hare':    return harePose(th, mode, ph, HAREV[v], v);
    default: return null;
  }
}

function newMobHgt(t) {
  return ({ spitter: 9, bloater: 17, mongrel: 11, lurker: 8, stalker: 16, drone: 19, crawler: 10, stag: 19, hare: 7 })[t] || 10;
}

function newMobCorpse(t, th, v, f, r, Z) {
  const P = newMobPose(t, th, 1, .2, v);
  if (!P) return null;
  if (t === 'bloater' || t === 'stalker') {
    let a = Math.PI / 2; if (vdot(rodr(r, a)(Z), f) < 0) a = -a;
    const r1 = rodr(r, a), r1i = rodr(r, -a), roll = (v - 1) * .3, r2 = rodr(f, roll), r2i = rodr(f, -roll);
    return { P, R: p => r2(r1(p)), Ri: p => r1i(r2i(p)) };
  }
  if (t === 'spitter' || t === 'lurker' || t === 'crawler') {
    const r1 = rodr(f, Math.PI * .92), r1i = rodr(f, -Math.PI * .92);
    return { P, R: r1, Ri: r1i };
  }
  if (t === 'drone') {
    const r1 = rodr(r, .68), r1i = rodr(r, -.68), r2 = rodr(f, .45), r2i = rodr(f, -.45);
    return { P, R: p => r2(r1(p)), Ri: p => r1i(r2i(p)) };
  }
  // mongrel, stag, hare: fallen on their side
  const s = v & 1 ? 1 : -1, r1 = rodr(f, s * 1.48), r1i = rodr(f, -s * 1.48);
  return { P, R: r1, Ri: r1i };
}
