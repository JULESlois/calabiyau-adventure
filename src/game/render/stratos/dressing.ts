import { type ZoneId } from '../../world/world';
import { type ParsedRows, T_SOLID } from '../../levels/levels';
import {
  type C,
  cut,
  rect,
  gradient,
  line,
  wire,
  light,
  glow,
  mod,
  sin,
  cos,
  flag,
  arc,
  part,
  poly,
  disk,
  PI,
} from './art';
import type { View } from './view';
import type { Band, Metal } from './terrain';

// atlas row order in scripts/art/near.mjs
const row: Record<ZoneId, number> = { coast: 0, tide: 1, lab: 2, choir: 3, sky: 4, hangar: 5, haven: 6, arc: 7 };
function fitting(c: C, z: ZoneId, s: number, width: number, x: number, y: number, w: number, h: number) {
  cut(c, 'fittings', s * 4, row[z] * 320, width * 4, 256, x, y, w, h);
}
export type Piece = 0 | 1 | 2;
export function dress(c: C, z: ZoneId, k: Piece, x: number, y: number, scale: number, t: number) {
  c.save();
  c.imageSmoothingEnabled = true;
  c.translate(x, y);
  c.scale(scale, scale);
  glow(c, 0, 0, 29, 2.9, '#040c1b', 0.76);
  fitting(c, z, k * 56, 56, -28, -64, 56, 64);
  if (z === 'coast' && k === 0) {
    light(c, 15, -38, 11, '#ffd37a', 0.65 + sin(t * 2.3) * 0.15);
    glow(c, 16, -20, 19, 24, '#ffe199', 0.14);
    glow(c, 15, 0, 23, 3, '#ff9d44', 0.48);
  } else if ((z === 'tide' && k === 1) || (z === 'lab' && k === 1)) {
    for (let i = 0; i < 14; i++) {
      const a = i % 2,
        xx = -11 + a * 18 + sin(i * 81 + t) * 3;
      rect(c, xx, -9 - mod(i * 42 + t * 11, 19 + a * 13), 0.85, 1.45, '#cbffffcc');
    }
  } else if (z === 'choir' && k === 0) {
    for (let i = -2; i <= 2; i++) {
      const q = sin(t * 8 + 15 * i) * 1.8;
      glow(c, 9 * i + q * 0.5, -46 + Math.abs(i) * 7, 5.6, 8 + q, '#ffb839', 0.63 + 0.11 * q);
      line(c, 9 * i, -45 + Math.abs(i) * 7, 9 * i + q * 0.4, -48 + Math.abs(i) * 7, '#fffcbe', 1.25);
    }
  } else if ((k === 1 && z === 'sky') || (k === 2 && z === 'choir')) {
    const a = t * 0.71;
    light(c, cos(a) * 19, -38 + sin(a) * 7, 5, '#fff3b5');
    glow(c, 0, -38, 9, 9, '#94f2ff', 0.49 + sin(t) * 0.14);
  } else if (z === 'haven' && k === 0) {
    for (const dx of [-14, 14]) glow(c, dx, -31, 14, 17, '#ff9833', 0.47 + 0.14 * sin(t + dx));
  } else if (z === 'haven' && k === 2) {
    for (let j = 0; j < 4; j++) {
      const f = mod(t * 0.7 + j * 0.25, 1);
      c.save();
      c.globalAlpha *= 1 - f;
      const u = -9 + j * 3;
      wire(c, u, -24 - 7 * f, u + sin(f * 4 + j) * 2.7, -29 - 7 * f, -2, '#ffefdbad', 0.72);
      c.restore();
    }
    glow(c, 1, -14, 23, 11, '#ffa75f', 0.26 + 0.083 * sin(t * 4));
  } else if ((z === 'lab' && k === 0) || (k === 1 && (z === 'arc' || z === 'hangar'))) {
    rect(c, -14, -34 + mod(t * 7, 16), 28, 0.64, '#bdeaffb3');
    glow(c, 0, -24, 19, 15, '#2cecff', 0.14);
  } else if (z === 'tide' && k === 0) {
    line(c, 0, -50, 3 + sin(t * 6), -52, '#ff973d', 0.82);
  } else if (z === 'arc' && k === 0) light(c, 0, -56, 7, '#ffb761', 0.78 + 0.22 * sin(t * 3));
  c.restore();
}

function clearAt(level: ParsedRows, u: number, y: number, w: number) {
  const r = y / 16;
  if (level.spawns.some((a) => a.row < r && a.row >= r - 3 && Math.abs(a.col * 16 + 8 - u) < w + 10)) return false;
  for (let i = Math.floor((u - w) / 16); i <= Math.floor((u + w) / 16); i++)
    if (level.tiles[(r - 1) * level.w + i] || level.tiles[(r - 2) * level.w + i]) return false;
  return true;
}
const packed: Record<string, readonly [number, number, Piece, number][]> = {
  coast_start: [
    [122, 224, 2, 0.59],
    [219, 224, 0, 0.98],
    [275, 224, 1, 0.73],
    [539, 224, 2, 0.74],
    [652, 128, 0, 0.72],
    [696, 128, 1, 0.62],
  ],
  arc_span: [
    [145, 224, 2, 0.64],
    [341, 224, 1, 0.78],
    [683, 224, 0, 0.9],
  ],
  coast_shrine: [
    [94, 224, 0, 0.88],
    [214, 224, 1, 0.67],
    [408, 224, 0, 0.74],
  ],
  lab_observation: [
    [142, 224, 1, 0.72],
    [248, 224, 2, 0.68],
    [749, 160, 0, 0.61],
  ],
  choir_nave: [
    [86, 224, 0, 0.85],
    [199, 224, 1, 0.73],
    [507, 224, 0, 0.94],
    [637, 224, 0, 0.81],
  ],
  sky_corridor: [
    [76, 224, 0, 0.83],
    [271, 224, 1, 0.66],
    [431, 192, 2, 0.55],
    [753, 160, 0, 0.63],
  ],
  haven_lane: [
    [373, 224, 0, 0.76],
    [751, 224, 0, 0.66],
  ],
  haven_view: [
    [224, 224, 0, 0.75],
    [535, 224, 0, 0.65],
  ],
  haven_gate: [
    [94, 224, 0, 0.73],
    [355, 224, 0, 0.82],
  ],
  arc_core: [
    [173, 224, 1, 0.69],
    [474, 224, 2, 0.83],
  ],
  arc_dome: [
    [157, 224, 0, 0.81],
    [428, 160, 1, 0.67],
  ],
};
export function scenery(c: C, v: View, l: ParsedRows, b: Band, z: ZoneId) {
  const { x, y, w } = b;
  const list = packed[v.id];
  if ((b.shelf && !list) || !b.top || y < 48 || w < 40 || (v.id === 'arc_gate' && y === 192)) return;
  const onScreen = (u: number) => u >= v.cx - 44 && u <= v.cx + 524;
  c.save();
  if (w >= 112 && !b.shelf && z !== 'choir') {
    c.globalAlpha = z === 'arc' ? 0.68 : 0.78;
    for (let u = x + (v.id === 'coast_start' && x === 0 ? 40 : 12); u < x + w - 52; u += 150) {
      const width = Math.min(96, x + w - u - 12);
      if (width > 36 && u + width > v.cx - 3 && u < v.cx + 483) fitting(c, z, 216, 80, u, y - 58, width, 58);
    }
  }
  c.globalAlpha = 0.97;
  if (list) {
    for (const [u, h, k, a] of list)
      if (h === y && onScreen(u) && u >= x && u < x + w) dress(c, z, k, u, y, a, v.t);
  } else {
    const offset = (v.id.charCodeAt(v.id.length - 1) + x / 16 + y / 16) % 3;
    for (let u = x + Math.min(59, w * 0.5), i = 0; u <= x + w - 24; u += 134, i++) {
      if (!onScreen(u)) continue;
      const k = ((i + offset) % 3) as Piece;
      let px = u;
      if (!clearAt(l, u, y, 18)) {
        if (u + 35 > x + w - 21 || !clearAt(l, u + 35, y, 18)) continue;
        px += 35;
      }
      if (z === 'haven' && k !== 0) continue;
      if ((z === 'sky' || z === 'arc' || z === 'coast') && i % 4 === 3) flag(c, px, y, 45, v.t);
      else dress(c, z, k, px, y, 0.74 + 0.105 * sin(u * 3), v.t);
    }
  }
  c.restore();
}

// Source phase follows the top of each contiguous wall, never the camera.
export function veneer(c: C, b: Band, z: ZoneId, m: Metal, v: View) {
  const { x, y, w, depth } = b;
  const rowY = row[z] * 96;
  const panelOrigin = mod((v.id.length * 17 + v.id.charCodeAt(0)) * 16, 384);
  const h = b.shelf ? (z === 'choir' || z === 'haven' ? 11 : 8.62) : 16;
  const sy = b.shelf ? 48 : depth >= 3 ? (depth + 1) * 16 : depth * 16;
  const end = Math.min(x + w, v.cx + 520);
  for (let u = Math.max(v.cx - 32, x); u < end; ) {
    const sx = mod(u + panelOrigin, 384);
    const span = Math.min(384 - sx, end - u);
    cut(c, 'facades', sx * 4, (rowY + sy) * 4, span * 4, h * 4, u, y, span, h);
    u += span;
  }
  if (b.shelf) {
    for (const d of [x, x + w - 4]) {
      rect(c, d, y, 4, 6, m[2]);
      rect(c, d + 0.46, y + 0.6, 3, 4, m[1]);
      rect(c, d + 0.91, y + 1, 2.35, 2, m[3]);
      glow(c, d + 2, y + 2, 7, 4, m[3], 0.5);
    }
    if (w >= 30 && z !== 'haven' && z !== 'choir') part(c, 'cables', x + 7, y + 6, w - 14, 8, 0.74);
  } else if (b.bottom) rect(c, x, y + 12, w, 4, gradient(c, 0, y + 12, 0, 4, '#04091900', '#020613ad'));
  if (!b.shelf && depth < 3) {
    // These small moving accents share the atlas phase of the drain,
    // window or pressure gauge. They are confined to their parent band.
    const span = z === 'choir' || z === 'haven' ? 64 : 96;
    const anchor = z === 'tide' ? 60 : z === 'lab' ? 47 : z === 'choir' ? 32 : z === 'haven' ? 34 : 46;
    const start = x + mod(anchor - x - panelOrigin, span);
    for (let u = start; u < x + w - 1; u += span) {
      if (u < v.cx - 32 || u > v.cx + 512) continue;
      const phase = v.t + u * 0.03;
      if (z === 'lab' && depth === 1) {
        const a = mod(phase * 13, 28);
        if (u + a - 10 > x && u + a - 10 < x + w) rect(c, u + a - 10, y, 1.06, 1.76, '#c4f4ff95');
      } else if (z === 'tide' && depth === 1) {
        const fill = 3.5 + sin(phase) * 2.6;
        for (let j = 0; j < fill; j++) rect(c, u - 1, y + 13 - j * 1.85, 1.68, 0.81, '#6effe5');
        glow(c, u, y + 9, 4, 8, '#6afaff', 0.25);
      } else if (z === 'coast' && depth === 2 && u > x + 7 && u < x + w - 7) {
        const dy = mod(phase * 20, 17);
        if (dy < 13) line(c, u - 6, y + dy, u - 6, y + dy + 1.5, '#a3dcff99', 0.51);
        if (dy > 13) glow(c, u - 6, y + 14, (dy - 13) * 1.35, 1.2, '#b4ecff', 0.3);
      } else if ((z === 'choir' || z === 'haven') && depth === 1) {
        glow(c, u, y + 7, 17, 12, '#ffad45', 0.17 + 0.085 * sin(phase * 1.8));
      }
    }
  }
  if (v.corrupt) rect(c, x, y, w, h, '#89299567');
  if (b.top) {
    rect(c, x, y, w, 0.65, m[0]);
    for (let a = x + 11; a < x + w; a += 64) {
      if (a < v.cx - 53 || a > v.cx + 530) continue;
      const fi = 0.4 + 0.26 * sin(0.043 * a + v.t * 1.8);
      glow(c, a, y + 1.46, 16, 2.6, m[4], fi * 0.61);
      if (!b.shelf && a + 8 < x + w) glow(c, a + 7, y + 8, 9, 4, m[3], fi * 0.26);
    }
  }
}
export function brace(c: C, b: Band, m: Metal, z: ZoneId, l: ParsedRows) {
  const { x, y, w } = b;
  if (w < 27 || !b.bottom) return;
  const n = Math.max(1, Math.round(w / 98));
  c.save();
  c.globalAlpha = 0.84;
  for (let j = 0; j <= n; j++) {
    const u = x + 8 + Math.round(((w - 16) * j) / n),
      col = Math.floor(u / 16);
    let r = y / 16 + 1;
    while (r < l.h && l.tiles[r * l.w + col] === 0) r++;
    const h = r * 16 - y;
    if (h <= 24 || h > 137 || r === l.h) {
      if (b.shelf && w >= 44) part(c, 'suspension', u - 9, y + 4, 18, 8, 0.92);
      continue;
    }
    const ww = Math.min(h * 0.48, 26);
    fitting(c, z, 176, 32, u - ww / 2, y + 5, ww, h - 5);
    if (j < n) {
      const v = u + (w - 16) / n;
      wire(c, u, y + 11, v, y + 11, Math.min(20, h * 0.3), m[2], 1.35);
      wire(c, u, y + 11, v, y + 11, Math.min(20, h * 0.3) - 1, m[1], 0.47);
    }
    if (j < n) {
      line(c, u, y + Math.min(24, h * 0.75), u + 18, y + 6, m[2], 2.8);
      line(c, u, y + Math.min(24, h * 0.75) - 1, u + 18, y + 5, m[1], 0.6);
    }
    if (j > 0) line(c, u, y + Math.min(24, h * 0.75), u - 18, y + 6, m[2], 2.2);
    glow(c, u, y + h, 14, 1.4, '#081123', 0.6);
  }
  c.restore();
}

// Objects in this layer move a little faster than the walking plane. Only
// place them against deep footings. Open pits and passable areas stay clear.
export function lowerFrame(c: C, v: View, l: ParsedRows, bands: Band[]) {
  const z = v.zone;
  const base = v.cy + 270;
  for (const b of bands) {
    if (!b.top || b.shelf || b.y < base - 59 || b.y > base - 30 || b.w < 128) continue;
    const y = b.y;
    for (let u = b.x + 51; u < b.x + b.w - 30; u += 218) {
      const xx = u + (u - v.cx - 240) * 0.19;
      if (xx < v.cx - 66 || xx > v.cx + 546 || xx < b.x + 51 || xx > b.x + b.w - 51) continue;
      const col = Math.floor(xx / 16);
      if (l.tiles[(y / 16 + 1) * l.w + col] !== T_SOLID) continue;
      c.save();
      const h = 58 + 14 * cos(u);
      const left = xx - 53;
      c.globalAlpha = 0.9 * Math.min(1, (xx - b.x - 50) / 24, (b.x + b.w - 50 - xx) / 24);
      fitting(c, z, 304, 80, left, y + 9, 106, h);
      c.globalAlpha *= 0.58;
      glow(c, xx, y + 37, 89, 24, '#070d1c', 0.97);
      const l0 = left + 14,
        l1 = left + 84,
        k0 = y + 9 + (24 * h) / 64,
        k1 = y + 9 + (31 * h) / 64;
      wire(c, l0, k0, l1, k1, 19, '#080f20', 2.6);
      wire(c, l0, k0 - 0.93, l1, k1 - 0.93, 19, '#a19789', 0.55);
      c.restore();
    }
  }
}
export function plaque(c: C, x: number, y: number, dir: number) {
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  part(c, 'footing', -9, 6, 18, 13);
  rect(c, -29, -11, 58, 19, gradient(c, 0, -11, 0, 19, '#d9af84', '#152842', '#071225', '#bb8955'));
  rect(c, -27, -9, 54, 15, '#08192a');
  arc(c, -17, -2, 5, '#ffd179', 1);
  rect(c, -17.5, -8, 1, 12, '#fff4ae');
  for (const j of [11, 17]) {
    line(c, j, -6, j + 4, -2, '#ffdb89', 1.23);
    line(c, j, 2, j + 4, -2, '#ffdb89', 1.23);
  }
  for (const d of [-1, 1]) {
    rect(c, d * 20, 8, 2, 12, '#121e2a');
    light(c, d * 26, -2, 4, '#ffcd78');
  }
  c.scale(dir, 1);
  c.font = 'bold 7px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  c.textAlign = 'center';
  c.fillStyle = '#ffe6b5';
  c.fillText('环线', 0, 0.48);
  c.restore();
}

export function pinwheel(c: C, x: number, y: number, t: number) {
  c.save();
  c.translate(x, y);
  const dark = '#291c2a',
    gold = '#ebba65';
  glow(c, 0, 0, 14, 2, dark, 0.7);
  rect(c, -1.85, -36, 3.7, 35, gradient(c, -2, 0, 4, 0, dark, gold, '#784233', dark));
  for (let h = 0; h < 3; h++) {
    const w = 14 - h * 3;
    rect(c, -w / 2, -h * 4 - 4, w, 4, dark);
    rect(c, 1 - w / 2, -h * 4 - 3.6, w - 2, 0.71, gold);
  }
  c.translate(0, -36);
  c.rotate(t * 1.1);
  arc(c, 0, 0, 12, '#572932', 1.6);
  arc(c, 0, 0, 12, gold, 0.63);
  for (let i = 0; i < 6; i++) {
    c.rotate(PI / 3);
    poly(c, dark, 0, 0, 3, -16, 9, -10, 7, -5);
    poly(c, i % 2 ? '#d24a32' : '#faa86a', 0, 0, 3.4, -15, 8, -10, 6.6, -5);
    poly(c, '#ffdf90', 0, 0, 3.4, -15, 3, -6);
    line(c, 2, -6, 5, -4, '#894b37');
  }
  disk(c, 0, 0, 3.7, dark);
  disk(c, 0, 0, 2.56, gold);
  disk(c, 0, 0, 1.22, '#e54c2c');
  light(c, 0, 0, 4, '#ffac36');
  c.restore();
}
