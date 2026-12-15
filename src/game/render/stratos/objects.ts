import {
  type C,
  PI,
  arc,
  color,
  cos,
  disk,
  glow,
  gradient,
  light,
  line,
  mod,
  part,
  poly,
  rect,
  sin,
  spin,
} from './art';
import { type Ability } from '../../world/world';
import { type PickupKind } from '../../entities/pickups';

const ink = '#0b1425',
  silver = '#abc5cf',
  gold = '#edbc77',
  ice = '#68edff',
  white = '#fffbde';
export function orbit(c: C, x: number, y: number, rx: number, ry: number, col: string, w = 0.58) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, PI * 2);
  c.lineWidth = w;
  c.strokeStyle = col;
  c.stroke();
}
export function chassis(c: C, x: number, y: number, w: number, h: number, lit = gold) {
  const b = Math.min(2, w / 5, h / 4);
  poly(c, ink, x + b, y, x + w - b, y, x + w, y + b, x + w, y + h, x, y + h, x, y + b);
  const l = x + 0.59,
    r = x + w - 0.59;
  poly(
    c,
    gradient(c, x, y, w, 0, '#304462', silver, '#506380', '#1e293d', '#344961', lit, '#444764'),
    l + b,
    y + 0.5,
    r - b,
    y + 0.5,
    r,
    y + b,
    r,
    y + h - 0.69,
    l,
    y + h - 0.69,
    l,
    y + b,
  );
  rect(c, x + 1.7, y + 1.33, w - 3.4, h - 2.5, gradient(c, x, y, 0, h, '#465774', '#0c192b', '#21324a'));
  rect(c, l + b, y + 0.5, w - 1.18 - 2 * b, 0.41, white);
  if (h > 6)
    for (const u of [x + 1.36, x + w - 1.44])
      for (const v of [y + 2, y + h - 2]) {
        disk(c, u, v, 0.69, ink);
        disk(c, u - 0.1, v - 0.15, 0.38, white);
      }
}
export function jewel(c: C, x: number, y: number, w: number, h: number, col: string, t: number) {
  const shift = sin(t) * w * 0.4;
  const mid = y - h * 0.14,
    top = y - h,
    base = y + h;
  poly(c, '#20152f', x, top - 1, x + w + 0.84, mid, x, base + 1, x - w - 0.84, mid);
  poly(c, color(col, ink, 0.38), x, top, x + w, mid, x, base, x - w, mid);
  poly(c, color(col, white, 0.39), x, top, x + shift, mid, x - w, mid);
  poly(c, col, x, top, x + w, mid, x + shift, mid);
  poly(c, color(col, '#561565', 0.39), x - w, mid, x + shift, mid, x, base);
  poly(c, color(col, white, 0.7), x, top, x + shift + 1, mid, x, base, x + shift - 1, mid);
  line(c, x - w, mid, x + w, mid, white, 0.56);
  line(c, x, top, x + w, mid, white, 0.59);
  line(c, x - w, mid, x, base, col, 0.58);
  light(c, x + shift, mid, 4, col, 0.76);
}
function spark(c: C, x: number, y: number, s: number, col: string) {
  poly(
    c,
    col,
    x - s,
    y,
    x - 0.43,
    y - 0.31,
    x,
    y - s * 1.54,
    x + 0.4,
    y - 0.36,
    x + s,
    y,
    x + 0.4,
    y + 0.35,
    x,
    y + s * 1.54,
    x - 0.38,
    y + 0.34,
  );
}
const gem: Record<PickupKind, string> = {
  heart: '#ff4560',
  energy: '#50f5ff',
  crystal: '#ff70cd',
  relic: '#ffce54',
  dust: '#ffc56a',
};
export function treasure(c: C, k: PickupKind, x: number, y: number, t: number) {
  const col = gem[k],
    cycle = t * 3,
    ry = sin(cycle) * 1.43;
  c.save();
  c.translate(x, y + ry - 2);
  const radius = k === 'dust' ? 6 : k === 'relic' ? 18 : 13;
  glow(c, 0, 0, radius * 1.34, radius * 1.27, '#170e26', 0.46);
  glow(c, 0, 0, radius, radius, col, 0.54 + 0.11 * sin(cycle));
  glow(c, 0, 9 - ry, radius * 0.71, 1.4, col, 0.51);
  if (k === 'crystal') {
    const radius = 4.25 + 0.82 * cos(t * 2);
    jewel(c, 0, 0, radius, 6.65, col, t * 2.1);
    for (const d of [-1, 1]) {
      const a = t * 1.9 + (d === 1 ? PI : 0);
      arc(c, 0, 0, 7.42, '#fff2cfa9', 0.46, a - 0.57, a + 0.29);
      spark(c, cos(a) * 7.42, sin(a) * 7.42, 1.27, white);
    }
  } else if (k === 'heart') {
    poly(c, ink, -7, -2, -5, -6, -2, -6, 0, -4, 2, -6, 5, -6, 7, -2, 6, 1, 0, 7, -6, 1);
    poly(
      c,
      gradient(c, 0, -6, 0, 12, '#ffb991', '#fe354e', '#8a1646'),
      -6,
      -2,
      -4,
      -5,
      -2,
      -5,
      0,
      -3,
      2,
      -5,
      4,
      -5,
      6,
      -2,
      5,
      1,
      0,
      6,
      -5,
      1,
    );
    line(c, -4, -2, -2, -4, '#fff9c7', 1);
    rect(c, -0.69, -2, 1.38, 5, white);
    rect(c, -2.6, -0.3, 5.2, 1.38, white);
  } else if (k === 'energy') {
    chassis(c, -4, -6, 8, 13, ice);
    rect(c, -2.5, -4, 5, 8, gradient(c, -3, -4, 6, 0, '#1477b2', ice, '#1198e0'));
    rect(c, -2, -7, 4, 1.3, ink);
    poly(c, white, 0.5, -4.6, -2.4, 0.61, -0.23, 0.61, -1.05, 4.3, 2.66, -0.78, 0.39, -0.78);
  } else if (k === 'relic') {
    for (let j = -3; j <= 3; j += 2) {
      rect(c, -7, j, 14, 0.9, gold);
      rect(c, j, -7, 0.9, 14, gold);
    }
    chassis(c, -5.66, -5.7, 11.32, 11.4, gold);
    jewel(c, 0, 0, 2.9, 3.8, col, t);
    arc(c, 0, 0, 9.4, gold, 0.43, t, t + 3.7);
  } else {
    disk(c, 0, 0, 3, ink);
    disk(c, 0, 0, 2.4, gold);
    arc(c, 0, 0, 1.88, '#a95930', 0.65);
    spark(c, 0.2, -0.4, 1.81, white);
  }
  if (k !== 'dust')
    for (let j = 0; j < 3; j++) {
      let f = mod(j * 0.31 + t * 0.55, 1);
      spark(c, 7 * sin(t + j * 5), 5 - 19 * f, 1.35 * sin(f * PI), white);
    }
  c.restore();
}
function plinth(c: C, w: number, col: string) {
  glow(c, 0, 0, w * 0.96, 3.5, '#061224', 0.96);
  chassis(c, -w / 2, -4, w, 4, col);
  rect(c, -w * 0.32, -3, w * 0.64, 1, col);
  for (const d of [-1, 1]) {
    rect(c, d * w * 0.39 - 1.4, -4, 2.8, 4, ink);
    light(c, d * w * 0.39, -2, 3.2, col);
  }
  glow(c, 0, 0.6, w * 0.94, 3.5, col, 0.45);
}
export function station(c: C, x: number, y: number, active: boolean, current: boolean, t: number) {
  const col = active ? ice : '#ffb850';
  c.save();
  c.translate(x, y);
  c.imageSmoothingEnabled = true;
  glow(c, 0, -17, 21, 29, ink, 0.64);
  part(c, 'beacon', -15, -43, 30, 43);
  plinth(c, 32, col);
  const a = t * (active ? 1.5 : 0.45);
  if (active) {
    rect(c, -7, -58, 14, 54, gradient(c, 0, -58, 0, 54, '#40daff00', '#40daff42', '#84faff1e'));
    for (let i = 0; i < 6; i++) {
      const p = mod(0.37 * t + 0.39 * i, 1);
      rect(c, 7 * sin(i * 71.42 + t), -10 - p * 39, 0.68, 1 + p * 2, '#95f4ffbe');
    }
  }
  const h = -24 + sin(a * 1.9) * 1.3;
  glow(c, 0, h, 14, 17, col, active ? 0.72 : 0.26);
  for (const d of [-1, 1]) {
    const yy = h + sin(a) * 2.5;
    line(c, d * 10, -8, d * 12.1, -33, '#192536', 1.7);
    line(c, d * 10, -8, d * 12.1, -33, col, 0.57);
    light(c, d * 12.1, -33, active ? 7 : 3, col);
    light(c, d * 9 * cos(a), yy, 4, col);
  }
  disk(c, 0, h, 7.85, '#121f32ea');
  arc(c, 0, h, 9.6, col, 0.76, a, a + 2.1);
  arc(c, 0, h, 9.6, col, 0.76, a + PI, a + PI + 2.1);
  jewel(c, 0, h, 4.6, 8.45, col, a);
  orbit(c, 0, h, 14.6, 3, col + '9d', 0.61);
  if (current) {
    const k = mod(t * 0.7, 1);
    orbit(c, 0, -1, 10 + k * 10, 1.9 + k * 1.4, '#a9ffff99', 0.49);
    light(c, 0, -6, 6, ice);
  }
  c.restore();
}
const palette: Record<Ability, string> = {
  paper: ice,
  cling: '#c588ff',
  djump: '#ffca58',
  dash: '#67ffcf',
  flash: '#caf6ff',
  skystep: '#d9aeff',
  kinetic: '#ffca5c',
  kanami: '#f588c2',
};
export function altar(c: C, x: number, y: number, skill: Ability, t: number) {
  const col = palette[skill];
  c.save();
  c.translate(x, y);
  c.imageSmoothingEnabled = true;
  part(c, 'footing', -13, -14, 26, 14);
  plinth(c, 29, col);
  glow(c, 0, -13, 17, 8, col, 0.38);
  const h = -23 + sin(t * 2) * 1.7;
  disk(c, 0, h, 11, '#0b1c3380');
  arc(c, 0, h, 11, gold, 0.73);
  for (let j = 0; j < 12; j++) {
    const a = t * 0.28 + (j * PI) / 6;
    const k = j % 3 ? 11.61 : 13.8;
    line(c, cos(a) * 10, h + sin(a) * 10, cos(a) * k, h + sin(a) * k, j % 3 ? gold : col, j % 3 ? 0.43 : 1.2);
  }
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    poly(c, ink, 5, -6, 11, -11, 14, -27, 17, -22, 16, -11, 10, -5);
    line(c, 9, -7, 15, -19, gold, 1);
    line(c, 12, -10, 16, -20, col, 1);
    light(c, 15, -20, 5, col);
    c.restore();
  }
  glow(c, 0, h, 15, 18, col, 0.66);
  jewel(c, 0, h, 5.26, 8, col, t * 1.17);
  if (skill === 'djump' || skill === 'skystep' || skill === 'dash')
    for (let j = 0; j < 3; j++)
      for (const d of [-1, 1])
        poly(c, col, d * 6, h + j * 2, d * (18 - j * 2), h + j * 3 - 5, d * 9, h + j * 2 + 1);
  if (skill === 'paper') orbit(c, 0, h, 15, 3.4, '#bdfffb', 0.79);
  if (skill === 'kinetic') poly(c, white, 3, h - 7, -4, h + 1, 0, h + 1, -2, h + 7, 5, h - 1, 1, h - 1);
  c.restore();
}
export function rescueCell(c: C, x: number, y: number, t: number) {
  c.save();
  c.translate(x, y);
  c.imageSmoothingEnabled = true;
  plinth(c, 33, ice);
  for (const d of [-1, 1]) {
    chassis(c, d * 13 - 2.6, -32, 5, 31, ice);
    rect(c, d * 10, -31, 0.66, 27, ice);
  }
  chassis(c, -17, -36, 34, 6, ice);
  light(c, 0, -32, 8, ice);
  rect(c, -11, -30, 22, 27, gradient(c, -11, 0, 22, 0, '#4ed9f3aa', '#1c6aff08', '#278bfa0a', '#4ed9f399'));
  rect(c, -10, -30 + mod(t * 9, 26), 20, 0.65, '#c4fcffbb');
  c.restore();
}
export function portal(c: C, x: number, y: number, t: number) {
  c.save();
  c.translate(x, y);
  c.imageSmoothingEnabled = true;
  plinth(c, 47, ice);
  disk(c, 0, -22, 19, '#11263ce6');
  for (let i = 0; i < 3; i++) {
    const r = 18 - i * 5;
    const a = t * (i % 2 ? -1 : 1) + i;
    arc(c, 0, -22, r, i % 2 ? '#ff94da' : ice, 0.9, a, a + 5.4);
    light(c, r * cos(a), -22 + r * sin(a), 6, ice);
  }
  spin(c, 'collar', 0, -22, 52, t * 0.23);
  for (const d of [-1, 1]) {
    chassis(c, d * 20 - 3, -32, 6, 31, gold);
    rect(c, d * 20, -29, 1, 21, ice);
  }
  glow(c, 0, -19, 25, 25, '#957aff', 0.65);
  rect(c, -1, -41, 2, 37, gradient(c, 0, -41, 0, 37, '#8aefff00', '#fffaff', '#8aefff00'));
  jewel(c, 0, -44, 3.3, 5, '#ff99d8', t);
  c.restore();
}
