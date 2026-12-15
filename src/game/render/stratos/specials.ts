import { type C, arc, disk, glow, gradient, line, mod, poly, rect, sin } from './art';
import { orbit, chassis } from './objects';
import {
  T_MEMBRANE,
  T_POLARITY,
  T_ICE,
  T_WATER,
  T_SPIKE,
  T_THORN,
  T_CHAIN,
  type ParsedRows,
} from '../../levels/levels';
import { TILE } from '../../constants';

const dark = '#10162b',
  brass = '#eab26b',
  steel = '#b1c9e1',
  ice = '#88f8ff';

// Coordinates stay in the level's frame so the ripples meet across cell boundaries.
function veil(
  c: C,
  x: number,
  y: number,
  t: number,
  magnetic: boolean,
  open: boolean,
  top: boolean,
  bottom: boolean,
  left: boolean,
  right: boolean,
) {
  const lit = open ? '#8fffcb' : magnetic ? '#dfa5ff' : ice;
  const shimmer = sin(t * 2.9 + y * 0.034);
  if (open) {
    rect(c, x, y, 16, 16, '#8cffdd0e');
    if (left) rect(c, x + 0.65, y, 0.6, 16, '#95ffce68');
    if (right) rect(c, x + 14.75, y, 0.6, 16, '#95ffce68');
    rect(c, x + 7, y + mod(128 - t * 18 + x, 16), 1.1, 1.1, '#d3fff2a8');
  } else {
    rect(
      c,
      x,
      y,
      16,
      16,
      gradient(
        c,
        x,
        0,
        16,
        0,
        '#15336040',
        magnetic ? '#693acfbd' : '#e446afa5',
        '#28419294',
        magnetic ? '#6136c1bd' : '#db539f97',
        '#15336040',
      ),
    );
    for (const s of [-1, 1]) {
      if (s === -1 ? left : right) {
        const z = x + 8 + s * 6.9;
        rect(c, z - 0.8, y, 1.6, 16, '#151c40ac');
        rect(c, z - 0.33, y, 0.66, 16, lit);
        rect(c, z + s * 0.8 - 0.5, y + mod(t * 23 + s * x, 16), 1, 2, '#fff5d6');
      }
      c.beginPath();
      for (let u = 0; u <= 16; u += 2) {
        const v = y + u,
          px = x + 8 + s * (magnetic ? 2.4 + 2.3 * sin(t * 5 + v * 0.28) : 4.3 * sin(v * 0.154 - t * 3.55 + x));
        if (u === 0) c.moveTo(px, v);
        else c.lineTo(px, v);
      }
      c.strokeStyle = s === 1 ? '#ffb8ea' : lit;
      c.lineWidth = 0.68;
      c.stroke();
    }
    const ky = y + mod(t * 16 + x * 0.7, 16);
    rect(c, x + 4, ky, 8, 0.62, '#fff4ff88');
    glow(c, x + 8, y + 8, 11, 13, magnetic ? '#9859fc' : '#ff76ce', 0.24 + 0.08 * shimmer);
  }
  for (const d of [1, -1]) {
    if (d === 1 ? !top : !bottom) continue;
    c.save();
    c.translate(x, d === 1 ? y : y + 16);
    c.scale(1, d);
    chassis(c, 0.25, 0, 15.5, 3.95, lit);
    for (let i = 2; i < 14; i += 2.25) rect(c, i, 2.1, 1.12, 1.5, i === 2 ? brass : lit);
    glow(c, 8, 4.1, 13, 4.6, lit, 0.59);
    c.restore();
  }
}

function water(c: C, x: number, y: number, t: number, surface: boolean, hash: number) {
  rect(c, x, y, 16, 16, '#07507e73');
  if (surface) {
    rect(c, x, y, 16, 16, gradient(c, 0, y, 0, 16, '#4ee6df8c', '#40d1ef37', '#0d99ee00'));
    const wave = (u: number) => y + 0.76 + sin(u * 0.066 + t * 2.3) * 1.06 + sin(u * 0.129 - t * 1.83) * 0.52;
    for (let u = x; u < x + 16; u += 4) {
      const v = wave(u),
        b = wave(u + 4);
      line(c, u, v, u + 4, b, '#59dde5', 1.96);
      line(c, u, v - 0.43, u + 4, b - 0.43, sin(t * 3.4 + u * 0.114) > 0.08 ? '#f4ffff' : '#b6f5f5', 0.73);
    }
    for (let i = 0; i < 3; i++) {
      const dx = x + 4 + sin(t * 0.9 + i * 22 + x) * 4;
      rect(c, dx, wave(dx) + 2.6 + i * 3, 2.5 + sin(i * 56 + x + t * 2) * 1.9, 0.5, '#dcfffa90');
    }
  }
  if (hash % 3 === 0) {
    const py = y + 16 - mod(t * 7 + hash * 11, 16);
    const px = x + 7 + sin(py * 0.28 + x) * 3.5;
    arc(c, px, py, 0.88, '#b7f2fe82', 0.42);
    rect(c, px - 0.66, py - 0.93, 0.63, 0.58, '#efffff');
  }
}

function chain(c: C, x: number, y: number, top: boolean, tail: boolean) {
  const m = x + 8;
  rect(c, m - 1.13, y, 2.26, 16, dark);
  for (let i = 0; i < 2; i++) {
    const cy = y + i * 8 + 4;
    orbit(c, m, cy, 2.4, 3.38, dark, 2.8);
    orbit(c, m, cy, 2.4, 3.38, '#947453', 1.7);
    arc(c, m, cy, 2.7, '#ffffd1', 0.83, 2.58, 4.72);
    line(c, m + 2, cy, m + 1.75, cy + 1.8, steel, 0.81);
    rect(c, m - 0.98, cy - 6.5, 2, 5, dark);
    rect(c, m - 0.64, cy - 6.5, 1.09, 4.4, brass);
  }
  if (top) {
    chassis(c, x + 2, y, 12, 4, brass);
    disk(c, m, y + 2, 1.11, '#fff0aa');
  }
  if (tail) {
    rect(c, m - 3, y + 13, 6, 2.6, dark);
    rect(c, m - 2.7, y + 13.4, 5.4, 1.1, brass);
  }
}

function frost(c: C, x: number, y: number, h: number, cap: boolean, base: boolean, t: number) {
  rect(
    c,
    x,
    y,
    16,
    16,
    gradient(c, x, y, 0, 16, cap ? '#b7f6ff' : '#5280a4', '#5597b8', '#325178', base ? '#173456' : '#5280a4'),
  );
  const k = (h % 8) + 3;
  poly(c, '#c0f7ff77', x, y + 2, x + k, y + 3, x + k + 1, y + 12);
  poly(c, '#accdff66', x + k + 1, y + 12, x + 16, y + 6, x + 15, y + 2);
  line(c, x + 1, y + 2, x + k + 1, y + 12, '#b6f6ff9a', 0.56);
  for (let i = 0; i < 5; i++)
    rect(c, x + ((i * 5 + h) % 15), y + 2 + ((h * 7 + i * 11) % 12), 1, 0.68, '#e5ffffa4');
  if (cap) {
    rect(c, x, y, 16, 1.4, '#ecffff');
    line(c, x + 2, y + 2, x + 14, y + 1.4, '#e9fcff', 0.42);
    if (sin(t * 3.4 + x * 0.013) > 0.61) glow(c, x + k, y, 9, 2, '#cefff7', 0.63);
  }
  if (base)
    for (let k = 0; k < 3; k++) {
      const u = x + k * 5.3 + 0.7;
      poly(c, '#90d5eced', u, y + 14, u + 3, y + 15, u + 0.76, y + 16 + ((h + k * 3) % 6));
      rect(c, u + 0.69, y + 15, 0.56, 1 + ((h + k * 3) % 5), '#efffff');
    }
}
function hazards(c: C, x: number, y: number, h: number, t: number, vine: boolean) {
  rect(c, x, y + 12.4, 16, 3.6, dark);
  if (vine) {
    for (let i = 0; i < 5; i++) {
      const u = x + 1.8 + i * 3.1,
        off = sin(i * 4 + h) * 2 + sin(t * 2 + x + i * 0.41) * 0.89;
      const v = y + 1 + ((h + i * 3) % 6);
      poly(c, '#17372e', u - 3, y + 15, u + off - 1, v + 4, u + off, v, u + 2.5, y + 15);
      poly(c, '#6faf52', u - 1.8, y + 14, u + off, v, u, y + 11, u + 1, y + 14);
      poly(c, '#bed64c', u - 1, y + 11, u + off, v, u + off + 0.26, v + 3);
      poly(c, '#bfe380', u - 1, y + 11, u - 3.5, y + 8, u + 0.3, y + 10.6);
      disk(c, u, y + 13.9, 0.74, i % 2 ? '#c06061' : '#ffb557');
    }
    return;
  }
  rect(c, x, y + 12.8, 16, 0.76, '#dd5842');
  for (let i = 0; i < 4; i++) {
    const mid = x + 2 + i * 4,
      k = y + 3.1 + sin(i * 7 + h) * 0.65;
    poly(c, dark, mid - 2.3, y + 13.6, mid, k - 1.4, mid + 2.3, y + 13.6);
    poly(c, '#9495ac', mid - 1.75, y + 13, mid, k, mid + 1.66, y + 13);
    poly(c, '#363957', mid, y + 12.9, mid, k, mid + 1.6, y + 12.9);
    line(c, mid, k, mid - 0.99, y + 9, '#fcebd6', 0.79);
    rect(c, mid - 0.82, y + 14.32, 1.66, 0.74, '#ff885c');
  }
}

export function specialTile(c: C, l: ParsedRows, col: number, row: number, k: number, t: number, open: boolean) {
  const x = col * TILE,
    y = row * TILE,
    i = row * l.w + col,
    h = (col * 29 + row * 13) & 255;
  const top = l.tiles[i - l.w] !== k,
    bottom = l.tiles[i + l.w] !== k;
  switch (k) {
    case T_POLARITY:
    case T_MEMBRANE:
      veil(
        c,
        x,
        y,
        t,
        k === T_POLARITY,
        k === T_POLARITY && open,
        top,
        bottom,
        col === 0 || l.tiles[i - 1] !== k,
        col === l.w - 1 || l.tiles[i + 1] !== k,
      );
      return true;
    case T_WATER:
      water(c, x, y, t, top, h);
      return true;
    case T_ICE:
      frost(c, x, y, h, top, bottom, t);
      return true;
    case T_CHAIN:
      chain(c, x, y, top, bottom);
      return true;
    case T_SPIKE:
    case T_THORN:
      hazards(c, x, y, h, t, k === T_THORN);
      return true;
    default:
      return false;
  }
}

// Substrate only. Reveal timing, the hit counter, chips and sonar are resolved by PlayState.
export function inlay(c: C, x: number, y: number, kind: 'echo' | 'crumble' | 'crack', a = 1) {
  c.save();
  c.globalAlpha *= a;
  if (kind === 'echo') {
    rect(c, x, y, 16, 16, gradient(c, 0, y, 0, 16, '#92fff5', '#4d9aeda4', '#ed79d661', '#9658f343'));
    rect(c, x, y, 16, 1.18, '#cef9ff');
    for (const d of [-1, 1]) {
      line(c, x + 8 * d + 8, y + 3, x + 8, y + 10, '#fcbaf6', 0.68);
      line(c, x + 8 * d + 8, y + 8, x + 8, y + 14, '#85efff', 0.57);
    }
    rect(c, x, y + 15.1, 16, 0.9, brass);
  } else if (kind === 'crumble') {
    chassis(c, x + 0.1, y, 15.8, 5.1, '#e2b37f');
    rect(c, x, y, 16, 0.64, '#ffe6b2');
    for (const i of [3.3, 8.4, 13.5]) line(c, x + i - 1, y + 4.6, x + i + 1, y + 2, '#ffbe65', 0.91);
    line(c, x + 5, y, x + 7, y + 2, dark, 1);
  } else {
    rect(c, x, y, 16, 16, gradient(c, x, y, 5, 16, '#fdf7d466', '#535c7d55', '#111b37a4'));
    poly(c, '#fff6df42', x + 2, y + 3, x + 9, y + 3, x + 6, y + 8, x + 2, y + 12);
    for (const dx of [2.5, 13.5])
      for (const dy of [2.5, 13.5]) {
        disk(c, x + dx, y + dy, 0.85, dark);
        disk(c, x + dx - 0.2, y + dy - 0.2, 0.54, brass);
      }
  }
  c.restore();
}
