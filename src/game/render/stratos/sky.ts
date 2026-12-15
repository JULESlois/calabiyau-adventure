import {
  type C,
  cos,
  disk,
  glow,
  gradient,
  lerp,
  light,
  line,
  mod,
  part,
  poly,
  ramp,
  rect,
  row,
  sin,
} from './art';
import { type Sky, type View } from './view';

export function clouds(
  c: C,
  v: View,
  y: number,
  step: number,
  h: number,
  rate: number,
  alpha: number,
  seed: number,
) {
  const q = v.t * (1.25 + rate * 8);
  row(step, seed * 71 - v.x * rate - q, step * 1.38, (u, i) => {
    const x = u + sin(i * 63 + seed) * step * 0.13;
    const w = step * (1.25 + 0.17 * cos(i * 109));
    const top = y + h * (0.13 * sin(i * 53 + seed) + 0.022 * sin(v.t * 0.37 + i)) + sin(v.y * 0.003) * 9;
    c.save();
    c.translate(x, top);
    if (mod(i, 3) === 1) c.scale(-1, 1);
    part(c, mod(i, 3) === 0 ? 'nimbus' : 'bank', -w / 2, 0, w, h * (1 + 0.13 * sin(i * 24)), alpha);
    c.restore();
  });
}
export function skyline(c: C, v: View, y: number, w: number, rate: number, a: number) {
  row(w * 0.92, -v.x * rate, w, (x, i) => {
    const h = w * (0.22 + 0.054 * sin(i * 7 + 2));
    c.save();
    c.translate(x, y);
    if (i % 2) c.scale(-1, 1);
    part(c, 'skyline', -w / 2, -h, w, h, a);
    c.restore();
  });
}
export function traffic(c: C, v: View, y: number, a: number) {
  for (let i = 0; i < 3; i++) {
    const k = i === 1 ? -1 : 1;
    const x = mod(290 * i + 30 + v.t * (6 + i * 5) * k - v.x * (0.12 + i * 0.055), 710) - 93;
    const h = 4 + i * 2.5;
    c.save();
    c.translate(x, y + sin(v.t * 0.43 + i) * 3 - 23 * i);
    c.scale(k, 1);
    part(c, 'skiff', 0, 0, h * 3.85, h, a);
    glow(c, 0, h * 0.6, h * 1.6, h * 0.12, '#a7f4ff', a * 0.6);
    c.restore();
  }
}
export function sunlight(c: C, x: number, y: number, t: number, a: number, r = 12) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= a;
  glow(c, x, y, 148, 134, '#ffd381', 0.66);
  glow(c, x, y, 46, 45, '#fff1bb', 0.84);
  disk(c, x, y, r, '#fff7cf');
  glow(c, x, y, 122, 1.6, '#fff2bf', 0.86);
  for (let i = 0; i < 6; i++) {
    const k = 0.2 + i * 0.27 + sin(t * 0.17 + i) * 0.08;
    poly(
      c,
      gradient(c, x, y, 0, 215, '#ffefbf24', '#fff9dd00'),
      x + r,
      y,
      x + 1,
      y,
      x - 211 * k,
      253,
      x - 211 * k + 8 + i * 9,
      253,
    );
  }
  c.restore();
}
export function heavens(c: C, v: View, s: Sky, orb: number, aurora: number, day: number, solarX = 391) {
  const { t, x, y } = v;
  rect(c, 0, 0, 480, 270, gradient(c, 0, 0, 0, 230, s[0], s[1], s[2], s[4]));
  for (let i = 0; i < 106; i++) {
    const sx = mod(i * 377.857 - x * 0.006, 486) - 3,
      sy = mod(i * i * 0.34151 + 13.91 * i, 151) - y * 0.015;
    c.globalAlpha = (0.69 + 0.28 * sin(t * 1.32 + i)) * (0.96 - day * 0.77) * (1 - sy * 0.004);
    rect(c, sx, sy, i % 6 ? 0.53 : 1, i % 6 ? 0.6 : 1, '#ffffff');
    if (i % 25 === 3) glow(c, sx, sy, 4, 4, '#b5ddff', 0.7);
  }
  c.globalAlpha = 1;
  if (orb > 0) {
    c.save();
    c.translate(75 - 24 * sin(x * 0.00078), -75 - y * 0.018);
    c.rotate(-0.29);
    part(c, 'orb', -330, -135, 660, 330, orb);
    c.restore();
  }
  if (aurora > 0) part(c, 'aurora', -62 - sin(x * 0.00064) * 67, -47 + sin(t * 0.26) * 9, 640, 218, aurora);
  row(545, -x * 0.031 + t * 0.98, 322, (u) =>
    part(c, 'cirrus', u - 320, 4 - y * 0.035, 642, 169, 0.36 + day * 0.36),
  );
  if (day > 0.005) sunlight(c, solarX - 25 * sin(x * 0.00079), 76 + 10 * sin(x * 0.0014) - v.y * 0.02, t, day);
}
export function birds(c: C, v: View, x: number, y: number) {
  for (let i = 0; i < 8; i++) {
    const u = mod(x + v.t * 10 - v.x * 0.11 + sin(i * 567) * 39, 560) - 40;
    const top = y + 11 * sin(i * 122 + v.t * 0.49);
    const h = 1.5 * sin(v.t * 5.2 + i);
    line(c, u - 2, top - h, u, top, '#142334b5', 0.65);
    line(c, u, top, u + 1.9, top - h, '#142334c4', 0.55);
  }
}
export function sea(c: C, v: View, h: number, top: string, deep: string, sunX: number) {
  rect(c, 0, h, 480, 270 - h, gradient(c, 0, h, 0, 78, top, deep));
  rect(c, 0, h, 480, 0.55, '#ffeace86');
  for (let i = 0; i < 250; i++) {
    const p = mod(i * 0.37871, 1);
    const x = mod(i * 375.107 - v.x * (0.13 + p * 0.21) + sin(v.t * 0.8 + i) * (2 + 6 * p), 540) - 30;
    const y = h + 1 + (269 - h) * p * p;
    const l = 2 + (p + 0.36) * (8 + 7 * cos(i * 23 + v.t));
    const col = Math.abs(sunX - x) < p * 58 + 12 + sin(i) * 16 ? '#ffdda7b7' : i % 3 ? '#c2ddf52e' : '#0d29436b';
    rect(c, x, y, l, 0.4 + 0.5 * p, col);
  }
  glow(c, sunX, h, 55, 43, '#ffb66a', 0.36);
}
export function weather(c: C, v: View, rain: number, snow: number) {
  const { t, x, y } = v;
  if (rain > 0.025) {
    c.save();
    c.globalAlpha = rain;
    for (let i = 0; i < 126; i++) {
      const f = 0.44 + (i % 7) * 0.09;
      const u = mod(i * i * 9.24 - t * 119 * f - x * 0.19, 493) - 5;
      const z = mod(i * 197.77 + t * 374 * f - y * 0.11, 291) - 7;
      line(c, u, z, u - 3.8 * f, z + 10.8 * f, i % 4 ? '#d9f3ff6b' : '#fff5dc86', 0.31 + 0.18 * f);
    }
    c.restore();
  }
  if (snow > 0.025) {
    c.save();
    c.globalAlpha = snow;
    for (let i = 0; i < 96; i++) {
      const k = ((i % 17) + 8) / 22;
      const u = mod(i * 47.68 + sin(i * 0.831 + t * 0.62) * 8 - t * 14 * k - x * 0.27 * k, 490) - 4;
      const z = mod(i * i * 0.513 + t * 21 * k - y * 0.22, 285) - 6;
      rect(c, u, z, k * 1.3, k * 1.2, i % 2 ? '#f4fffeed' : '#f1eff89b');
    }
    c.restore();
  }
}
export function coastalTower(c: C, x: number, y: number, h: number, t: number, lit: number) {
  c.save();
  c.translate(x, y);
  c.scale(h / 140, h / 140);
  const bronze = '#ca915d',
    ink = '#10172c',
    edge = '#ffe8ad';
  const band = (r: number, k: number, hh: number) => {
    rect(
      c,
      -r,
      k,
      2 * r,
      hh,
      gradient(c, -r, k, 2 * r, 0, '#2d3048', '#805753', '#493545', '#2b3141', '#c58856', '#5e4b48'),
    );
    rect(c, -r, k, r * 2, 0.54, '#ffd29c');
    rect(c, -r, k + hh - 0.64, r * 2, 0.82, ink);
  };
  // The tower is a tapered masonry shell with narrow lantern windows,
  // rain streaks and a pair of gallery landings.
  poly(
    c,
    gradient(c, -19, 0, 38, 0, '#2e293b', '#141e35', '#33314a', '#242744', '#514455', '#ffc38a'),
    -10,
    -112,
    10,
    -112,
    19,
    -16,
    23,
    0,
    -23,
    0,
    -19,
    -16,
  );
  c.save();
  c.clip();
  for (let j = 0; j < 23; j++) {
    const u = -111 + j * 5;
    line(c, -25, u, 25, u, '#0b152593', 0.51);
    for (let k = 0; k < 6; k++) {
      const d = -26 + k * 9 + (j % 2) * 4.5,
        q = sin(j * 73 + k * 21);
      rect(c, d, u + 0.33, 8.64, 4.5, q > 0.5 ? '#e9b98719' : '#120f2d14');
      rect(c, d, u, 0.39, 5, '#0b1525a0');
      rect(c, d + 2 + q, u + 0.41, 3 + q * 2, 0.25, '#ffd79562');
      rect(c, d + 4 + q * 4, u, 0.45, 3 + q * 3, '#16183068');
    }
  }
  for (const d of [-1, 1]) {
    line(c, 7.8 * d, -111, 17.6 * d, -8, ink, 2.8);
    line(c, 8.45 * d, -111, 18.2 * d, -8, d === 1 ? edge : bronze, 0.71);
    line(c, 10 * d, -111, 19.8 * d, -8, edge, 0.96);
  }
  c.restore();
  for (let i = 0; i < 5; i++) {
    const ky = -107 + 20 * i;
    const g = 10 + i * 1.87;
    band(g + 1, ky, 2.3);
    for (let k = -1; k <= 1; k++) {
      const u = k * (g - 5.8);
      if (k && i % 2 === 0) continue;
      const lightOn = (i + k) % 3 !== 1;
      disk(c, u, ky + 8, 2.32, ink);
      rect(c, u - 2.32, ky + 8, 4.64, 6.53, ink);
      rect(c, u - 1.18, ky + 8, 2.36, 5.8, lightOn ? '#ffb05d' : '#7f92a2');
      disk(c, u, ky + 8, 1.16, lightOn ? '#ffe697' : '#abbbce');
      rect(c, u - 1.32, ky + 10.6, 2.64, 0.57, ink);
      rect(c, u - 2.7, ky + 14.3, 5.4, 0.58, bronze);
      if (lightOn) glow(c, u, ky + 9, 3.8, 7.5, '#ff973a', 0.41);
    }
  }
  for (const [g, ky] of [
    [16, -116],
    [19, -47],
    [24, -9],
  ]) {
    for (let i = -g; i <= g; i += 4) rect(c, i, ky - 4, 0.62, 5, ink);
    rect(c, -g, ky - 4.2, 2 * g, 0.74, ink);
    rect(c, -g, ky - 4.4, 2 * g, 0.29, edge);
    band(g + 1.4, ky, 3.96);
    for (let i = -g; i < g; i += 4.52) rect(c, i, ky + 1.3, 1.45, 0.67, '#c0dbe3');
    for (const s of [-1, 1]) line(c, g * s, ky + 3, (g - 4.5) * s, ky + 7, ink, 1.65);
  }
  band(28, -4.52, 5.52);
  rect(c, -31, -1, 62, 3, ink);
  for (let j = 0; j < 20; j++) {
    const dx = (j - 10) * 3 + sin(t * 1.3 + j * 4) * 5;
    rect(
      c,
      dx,
      1 + (j % 7) * 1.56 + cos(j + t),
      5 + sin(j + t) * 3,
      0.45 + (j % 3) * 0.34,
      j % 4 ? '#15273983' : '#ffcea990',
    );
  }
  rect(c, -9, -129, 18, 13, gradient(c, -9, 0, 18, 0, '#c56638', '#ffdb78', '#ffffdc', '#ffd155', '#ad663f'));
  for (let i = -2; i <= 2; i++) rect(c, i * 4.5 - 0.56, -130, 1.12, 14, ink);
  poly(c, gradient(c, -12, 0, 24, 0, ink, '#44405a', '#82514c', bronze), -13, -129, 0, -140, 13, -129);
  for (let k = -2; k <= 2; k++) line(c, 0, -140, 5 * k, -129, ink, 0.72);
  band(13, -130, 2.1);
  line(c, 0, -149, 0, -140, ink, 1);
  disk(c, 0, -141, 1.25, bronze);
  light(c, 0, -149, 3, '#ff8056', 0.4 + 0.37 * sin(t * 4));
  const a = sin(t * 0.65);
  poly(
    c,
    gradient(c, 0, 0, a * 245 + 0.01, 0, '#fff8bfa8', '#fff7ba00'),
    0,
    -126,
    0,
    -119,
    a * 258,
    -87,
    a * 258,
    -149,
  );
  light(c, 0, -122, 19 + lit * 12, '#ffd16b');
  c.restore();
}
export function landingLamp(c: C, x: number, y: number, t: number, a: number) {
  const ink = '#132133',
    gold = '#f4c083';
  glow(c, x, y, 11, 1.22, ink, 0.6);
  rect(c, x - 1.3, y - 32, 2.6, 32, gradient(c, x - 1.3, 0, 2.6, 0, ink, '#647786', ink));
  rect(c, x + 0.58, y - 29, 0.44, 27, gold);
  for (const [dy, w, h] of [
    [-3, 9, 3],
    [-9, 6, 6],
    [-12, 4, 3],
    [-29, 5, 2],
    [-35, 7, 2],
  ]) {
    rect(c, x - w / 2, y + dy, w, h, gradient(c, x - w / 2, y, w, 0, ink, '#947050', ink, '#354356', ink));
    rect(c, x - w / 2, y + dy, w, 0.58, gold);
  }
  rect(c, x - 2.8, y - 33, 5.6, 4.4, ink);
  rect(c, x - 1.98, y - 32.7, 3.96, 3.57, '#ffe492');
  rect(c, x - 0.46, y - 33, 0.92, 4, ink);
  glow(c, x, y, 7, 0.92, gold, 0.36);
  light(c, x, y - 31, lerp(7, 9, ramp(-1, 1, sin(t * 3))), '#ffa757', a);
}
