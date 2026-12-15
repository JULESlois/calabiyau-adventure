import { type RegionMechanics, type MechanicsHost } from '../../states/regionMechanics';
import { NODE_LIT_TIME, TILE } from '../../constants';
import { type C, PI, arc, sin, cos, mod, glow, gradient, light, line, wire, disk, rect, poly, part } from './art';
import { chassis, jewel, orbit } from './objects';
const ice = '#7bf7ff',
  gold = '#ffbd5e',
  steel = '#829db0',
  deep = '#0b182c',
  pink = '#ff81be',
  mint = '#74ffd2';

function ratchet(c: C, x: number, y: number, r: number, a: number, col: string) {
  disk(c, x, y, r + 1, deep);
  arc(c, x, y, r, steel, 1.2);
  arc(c, x, y, r - 0.7, col, 0.59);
  for (let i = 0; i < 6; i++) {
    const p = a + (i * PI) / 3;
    line(c, x, y, x + cos(p) * (r - 0.85), y + sin(p) * (r - 0.85), col, 1);
  }
  disk(c, x, y, r * 0.45, steel);
  disk(c, x, y, r * 0.27, deep);
  line(c, x - 0.62, y - 0.5, x + 0.72, y + 0.25, '#fef7e6');
}
function switchbox(c: C, x: number, y: number, on: boolean, lever: boolean, t: number) {
  const col = on ? mint : lever ? gold : pink;
  glow(c, x, y, 13, 2, deep, 0.7);
  chassis(c, x - 6, y - 22, 12, 22, col);
  chassis(c, x - 8, y - 4, 16, 4, col);
  rect(c, x - 4, y - 19, 8, 8, deep);
  if (lever) {
    ratchet(c, x, y - 11, 3.6, 0.2, col);
    const u = x + (on ? 1 : -1) * 6;
    line(c, x, y - 11, u, y - 22, deep, 3);
    line(c, x, y - 11, u, y - 22, '#d2b992', 1.32);
    disk(c, u, y - 22, 2.4, deep);
    disk(c, u, y - 22, 1.7, col);
  } else {
    arc(c, x, y - 15, 4, col, 0.6, t, t + 4.9);
    rect(c, x - 2.5, y - 15.35, 5, 0.96, col);
    if (!on) rect(c, x - 0.47, y - 17.35, 0.96, 5, col);
  }
  for (let j = 0; j < 3; j++) rect(c, x - 3.5 + j * 2.8, y - 6, 2, 1.4, j === 0 || on ? col : steel);
  glow(c, x, y - 16, 10, 11, col, 0.42);
}
function shutter(c: C, x: number, y: number, w: number, h: number, sealed: boolean, open: boolean, t: number) {
  const col = sealed ? '#c392ff' : open ? mint : gold;
  if (!open) {
    rect(c, x, y, w, h, gradient(c, x, y, w, 0, deep, sealed ? '#4b2357' : '#61504b', deep));
    for (let b = 0; b < h - 4; b += 6) {
      rect(c, x + 1, y + b + 1, w - 2, 4, gradient(c, 0, y + b, 0, 4, steel, deep));
      line(c, x + 2, y + b + 2, x + w - 2, y + b + 2, col + '6e', 0.53);
    }
    if (!sealed)
      for (let j = -1; j < 1; j += 0.42) {
        const v = y + h * (0.5 + j * 0.27);
        line(c, x + 1, v, x + w - 1, v + 6, gold, 2.3);
      }
    else {
      for (let j = 0; j < 3; j++) rect(c, x + 1, y + mod(j * h * 0.32 + t * 8, h), w - 2, 0.74, col);
      disk(c, x + w / 2, y + h / 2, 8, deep);
      jewel(c, x + w / 2, y + h / 2, 4.2, 7.6, col, t);
      glow(c, x + w / 2, y + h / 2, w, h * 0.63, col, 0.46);
    }
  }
  for (let u of [x, x + w - 2])
    if (!open) {
      rect(c, u, y, 2, h, deep);
      rect(c, u + 0.35, y, 0.5, h, col);
    }
  chassis(c, x - 1, y - 2, w + 2, 6, col);
  light(c, x + w / 2, y + 0.7, 6, col);
}
export function machines(c: C, m: RegionMechanics, host: MechanicsHost, period: number) {
  const t = host.time;
  c.save();
  c.imageSmoothingEnabled = true;
  for (const p of m.pressureJets) {
    c.save();
    const on = m.pressureJetActive(p);
    c.translate(p.dir === 1 ? p.x : p.x + p.w, p.y);
    c.scale(p.dir, 1);
    rect(
      c,
      0,
      0,
      p.w,
      p.h,
      gradient(c, 0, 0, p.w, 0, on ? '#5ff9cf63' : '#63ffde14', on ? '#afeede23' : '#8aeedb00'),
    );
    for (let i = 0; i < 3; i++) {
      const v = 8 + i * 16;
      chassis(c, -4, v - 6, 9, 12, mint);
      rect(c, 2, v - 4, 4, 8, deep);
      for (let j = 0; j < 3; j++) rect(c, 3, v + j * 2.4 - 3, 3, 1, on ? mint : steel);
      if (on) glow(c, 13, v, 21, 9, mint, 0.65);
    }
    for (let i = 0; i < 17; i++) {
      let u = mod(i * 19 + t * (on ? 154 : 22), p.w),
        v = 3 + mod(17 * i, 40) + sin(i + t * 4) * 1.4;
      const col = on ? '#ccfff7be' : '#7edfc553';
      line(c, Math.max(5, u - 4 - (i % 5) * 3), v, u, v, col, 0.55);
      if (on && i % 3 === 0) line(c, u - 3, v - 2, u, v, col, 0.74);
    }
    c.restore();
  }
  for (const b of m.conveyors) {
    chassis(c, b.x, b.y, b.w, 6, gold);
    c.save();
    c.beginPath();
    c.rect(b.x + 1, b.y + 0.4, b.w - 2, 4.8);
    c.clip();
    for (let i = -8; i < b.w + 8; i += 8) {
      const x = b.x + i + mod(t * 30 * b.dir, 8);
      poly(
        c,
        gold,
        x,
        b.y + 0.5,
        x + 2.6,
        b.y + 0.5,
        x + 2.6 + b.dir * 2.6,
        b.y + 2.8,
        x + 2.6,
        b.y + 5,
        x,
        b.y + 5,
        x + b.dir * 2.6,
        b.y + 2.8,
      );
    }
    c.restore();
    for (const u of [b.x + 2.8, b.x + b.w - 2.8]) ratchet(c, u, b.y + 3, 2.64, t * b.dir * 8, gold);
  }
  for (const p of m.resonators) {
    const k = mod(t + p.phase, period) / period;
    c.save();
    c.globalAlpha = 1 - k;
    arc(c, p.x, p.y, 9 + k * 70, '#ffb7d69a', 0.83);
    arc(c, p.x, p.y, 6 + k * 70, '#ffc2d565', 0.43);
    c.restore();
    chassis(c, p.x - 11, p.y + 2, 22, 7, gold);
    for (const d of [-1, 1]) {
      const u = p.x + 6 * d;
      line(c, p.x + 3 * d, p.y + 2, u, p.y - 4, gold, 2.25);
      line(c, u, p.y - 4, u + d * 1.5, p.y - 18, gold, 2.25);
      light(c, u + d * 1.5, p.y - 18, 5, pink);
    }
    jewel(c, p.x, p.y - 6, 3.8, 6, pink, t);
    glow(c, p.x, p.y - 6, 12, 19, pink, (1 - k) * 0.85);
  }
  for (const p of m.polaritySpots) switchbox(c, p.x, p.y, m.polarityOpen, false, t);
  for (const { gate: g, lever, def } of m.shortcuts) {
    const open = host.isShortcutOpen(def.id);
    shutter(c, g.x, g.y, g.w, g.h, false, open, t);
    switchbox(c, lever.x, lever.y, open, true, t);
  }
  for (const p of m.conductiveNodes) {
    const col = p.litT > 0 ? gold : '#a2764d';
    chassis(c, p.x - 7, p.y - 23, 14, 23, col);
    for (let j = 0; j < 5; j++) {
      const y = p.y - 19 + j * 3.5;
      rect(c, p.x - 6, y, 12, 2, gradient(c, p.x - 6, y, 12, 0, deep, col, '#ffe1af', col, deep));
    }
    ratchet(c, p.x, p.y - 23, 4, p.litT > 0 ? t : 1, col);
    if (p.litT > 0) {
      glow(c, p.x, p.y - 12, 19, 21, gold, 0.77);
      arc(c, p.x, p.y - 12, 12.5, '#ffec9a', 1.1, -PI / 2, -PI / 2 + (PI * 2 * p.litT) / NODE_LIT_TIME);
    }
  }
  for (const path of m.beams)
    for (const s of path.segs) {
      const { x0, y0, x1, y1 } = s;
      line(c, x0, y0, x1, y1, path.bent ? '#8cfcff69' : '#63ddff32', 5.5);
      line(c, x0, y0, x1, y1, path.bent ? '#fafeff' : ice, path.bent ? 1.64 : 0.8);
      const f = mod(t * 1.5, 1);
      light(c, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 4.6, ice);
    }
  for (const { x, y } of m.emitters) {
    chassis(c, x - 9, y + 5, 18, 5, ice);
    chassis(c, x - 7, y - 8, 14, 15, ice);
    ratchet(c, x, y, 5, t * 1.6, ice);
    light(c, x, y, 7, ice);
  }
  for (const { x, y, active } of m.mirrorSockets) {
    const col = active ? '#f6fffe' : ice;
    c.save();
    c.translate(x, y - 12);
    c.rotate(PI / 4);
    c.strokeStyle = col;
    c.lineWidth = active ? 1.6 : 0.84;
    c.strokeRect(-7, -7, 14, 14);
    for (let j = 0; j < 4; j++) {
      c.rotate(PI / 2);
      rect(c, -8, -8, 5, 2, col);
      rect(c, -8, -8, 2, 5, col);
    }
    c.restore();
    glow(c, x, y - 12, 12, 14, ice, active ? 0.68 : 0.18);
    rect(c, x - 8, y - 1.6, 16, 1.6, col);
  }
  for (const p of m.receivers) {
    const col = p.litT > 0 ? mint : ice;
    chassis(c, p.x - 7, p.y - 9, 14, 17, col);
    rect(c, p.x - 3.9, p.y - 6, 7.8, 11, deep);
    const fill = 11 * (p.litT > 0 ? 1 : p.charge);
    if (fill > 0) rect(c, p.x - 3.9, p.y + 5 - fill, 7.8, fill, col);
    for (let j = 0; j < 4; j++) rect(c, p.x + 1, p.y - 5 + 2.3 * j, 2.8, 0.53, steel);
    light(c, p.x, p.y + 6, fill + 2, col);
  }
  if (m.bossGate && !host.isFlagSet(m.bossGate.flag)) {
    const { col, row, w, h } = m.bossGate.gate;
    shutter(c, col * TILE, row * TILE, w * TILE, h * TILE, true, false, t);
  }
  for (const u of m.updrafts) {
    const y = u.y + u.h;
    rect(c, u.x, u.y, u.w, u.h, gradient(c, 0, u.y, 0, u.h, '#77edff00', '#58f0ff13', '#74fffc36'));
    for (let j = 0; j < 3; j++) {
      const x = u.x + 16 + j * 32;
      orbit(c, x, y - 3, 13, 2.3, '#c3ffff76');
      glow(c, x, y - 4, 22, 6, ice, 0.21);
    }
    for (let j = 0; j < 16; j++) {
      const x = u.x + 5 + mod(j * 31.24, 86),
        k = mod(j * 0.312 + t * 0.55, 1),
        v = y - k * u.h,
        dx = sin(j + t * 3);
      c.save();
      c.globalAlpha = 0.7 * sin(k * PI);
      wire(c, x, v, x + dx * 4, v + 13, 2, '#e9feff', 0.94);
      if (j % 3 === 1) {
        line(c, x - 2.6, v + 4, x, v, ice, 1);
        line(c, x + 2.6, v + 4, x, v, ice, 1);
      }
      c.restore();
    }
  }
  for (const a of m.movers) {
    const x = Math.round(a.x),
      y = Math.round(a.y),
      w = a.w;
    const dormant = a.powered && !m.circuitLit,
      col = a.powered ? (dormant ? '#946642' : gold) : ice;
    c.save();
    if (dormant) c.globalAlpha = 0.62;
    part(c, 'suspension', x - 11, y + 3, 22, 8.2);
    part(c, 'liftplate', x - w / 2, y, w, a.h + 1);
    rect(c, x - w / 2 + 1, y, w - 2, 1, col);
    if (!dormant) {
      light(c, x, y + 9, 6, col);
      glow(c, x, y + 8, 12, 6, col, 0.53);
      for (const d of [-1, 1]) glow(c, x + 15 * d, y + 4, 6, 4, col, 0.7);
    }
    c.restore();
  }
  c.restore();
}
