// Hand-authored facade elevations and prop sheets. The game only loads the
// two compressed pages. All dimensions below are in 480 × 270 world units.
import { createCanvas } from '@napi-rs/canvas';
import { writeFileSync } from 'node:fs';
const scale = 4,
  W = 384;
const make = (h) => createCanvas(W * scale, h * scale);
const faces = make(8 * 96),
  kits = make(8 * 80 + 144 + 160);
let c,
  seed = 92;
const R = () => ((seed = (Math.imul(1664525, seed) + 1013904223) | 0) >>> 0) / 4294967296;
const { PI, cos, sin } = Math,
  tau = 2 * PI;
const sets = [
  // edge, sunlit side, oxidised midtone, cold shadow, lamp, spine, gold
  ['#ffe9bc', '#b98961', '#735862', '#383244', '#ffb65d', '#151c2b', '#e1ac65'],
  ['#c3fff1', '#5ea895', '#325f68', '#1c3746', '#5afad8', '#061827', '#c78552'],
  ['#e7faff', '#92b5cc', '#436185', '#233455', '#61f9ff', '#0a162b', '#e8a85b'],
  ['#ffe0a7', '#a06d59', '#70445b', '#432842', '#ff9848', '#1b1329', '#ebb45e'],
  ['#fff5da', '#afc1cd', '#6281a1', '#304465', '#81ecff', '#152439', '#f1bd73'],
  ['#ffe1aa', '#c48054', '#724a4e', '#402b3b', '#ff652e', '#171928', '#ed9e48'],
  ['#ffe3b9', '#d99058', '#955141', '#5a3035', '#ffac4c', '#23162b', '#ffca76'],
  ['#fff2ce', '#91aec1', '#4a667f', '#233850', '#ffc552', '#081424', '#eeaf5f'],
];
let I, H, M, S, L, D, G, Z;
function paint(col) {
  c.fillStyle = col;
  c.fill();
}
function box(x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
function grad(x, y, w, h, ...colors) {
  let g = c.createLinearGradient(x, y, x + w, y + h);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
const vx = (x, w, ...colors) => grad(x, 0, w, 0, ...colors),
  hy = (y, h, ...colors) => grad(0, y, 0, h, ...colors);
function poly(col, ...p) {
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  paint(col);
}
function stroke(col, w) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
}
function line(x, y, a, b, col, w = 0.43) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(a, b);
  stroke(col, w);
}
function cable(x, y, a, b, sag, col, w = 0.6) {
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo((x + a) / 2, (y + b) / 2 + sag, a, b);
  stroke(col, w);
}
function oval(x, y, r, h, col, w = 0) {
  c.beginPath();
  c.ellipse(x, y, r, h, 0, 0, tau);
  if (w) stroke(col, w);
  else paint(col);
}
const circle = (x, y, r, col, w) => oval(x, y, r, r, col, w);
function halo(x, y, w, h, col = L, a = 0.6) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  c.globalAlpha *= a;
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, col);
  g.addColorStop(0.38, col + '72');
  g.addColorStop(1, col + '00');
  box(-1, -1, 2, 2, g);
  c.restore();
}
function lamp(x, y, w, col = L) {
  box(x - w / 2 - 0.6, y - 0.9, w + 1.2, 2, D);
  box(x - w / 2, y - 0.45, w, 0.94, col);
  box(x - w * 0.4, y - 0.28, w * 0.8, 0.4, '#fff4cf');
  halo(x, y, w + 3, 2.8, col, 0.76);
}
function mirror(x, y, fn) {
  for (const d of [1, -1]) {
    c.save();
    c.translate(x, y);
    c.scale(d, 1);
    fn(d);
    c.restore();
  }
}
function within(x, y, w, h, fn) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.translate(x, y);
  fn();
  c.restore();
}
function pipe(x, y, w, h, mat = H, dark = S) {
  box(x - 0.35, y, w + 0.7, h, D);
  box(x, y, w, h, vx(x, w, dark, mat, M, dark, D));
  box(x + w * 0.22, y, w * 0.086, h, '#fff2d48b');
}
function roll(x, y, w, h, mat = H) {
  box(x - 0.25, y - 0.32, w + 0.5, h + 0.64, D);
  box(x, y, w, h, hy(y, h, M, mat, S, D));
  box(x, y + 0.28, w, 0.27, I + 'a0');
}
function fasten(x, y, r = 0.58) {
  circle(x, y, r + 0.24, D);
  circle(x, y - 0.13, r, H);
  circle(x, y, r * 0.57, S);
  line(x - r * 0.6, y - r * 0.62, x + 0.24, y - r * 0.79, I, 0.21);
}
function panel(x, y, w, h, s = M, top = H, b = 1.1) {
  poly(
    D,
    x + b,
    y,
    x + w - b,
    y,
    x + w,
    y + b,
    x + w,
    y + h - b,
    x + w - b,
    y + h,
    x + b,
    y + h,
    x,
    y + h - b,
    x,
    y + b,
  );
  poly(
    hy(y, h, top, s, S),
    x + b,
    y + 0.4,
    x + w - b,
    y + 0.4,
    x + w - 0.46,
    y + b,
    x + w - 0.46,
    y + h - b,
    x + w - b,
    y + h - 0.55,
    x + b,
    y + h - 0.55,
    x + 0.45,
    y + h - b,
    x + 0.45,
    y + b,
  );
  line(x + b, y + 0.45, x + w - b, y + 0.45, I + 'ad', 0.32);
  line(x + 0.5, y + b, x + 0.5, y + h - b, H, 0.37);
}
function slots(x, y, w, h, n = 5) {
  box(x, y, w, h, D);
  for (let i = 0; i < n; i++) {
    const k = x + (i * w) / n;
    line(k + 0.45, y + h - 0.2, k + 1.6, y + 0.5, M, 0.83);
    line(k + 0.86, y + h - 0.2, k + 2, y + 0.5, H, 0.31);
  }
  box(x, y + h, w, 0.3, H);
}
function diagonal(x, y, w, h, col = G) {
  within(x, y, w, h, () => {
    box(0, 0, w, h, D);
    for (let j = -8; j < w; j += 5.6) poly(col, j, 0, j + 2.6, 0, j + 2.6 - h * 0.6, h, j - h * 0.6, h);
  });
}
function flake(x, y, w, h, count, vertical = false) {
  for (let j = 0; j < count; j++) {
    const u = x + R() * w,
      v = y + R() * h,
      k = R();
    box(
      u,
      v,
      vertical ? 0.25 + R() * 0.5 : k * k * 3 + 0.18,
      vertical ? k * 3 + 0.2 : 0.16 + R() * 0.5,
      R() > 0.42 ? '#04091940' : '#fff5da36',
    );
  }
}
function spoke(x, y, r, n = 8, col = G) {
  circle(x, y, r + 1, D, 1);
  circle(x, y, r, col, 1);
  circle(x, y, r - 0.65, S, 0.48);
  for (let i = 0; i < n; i++) {
    let a = (tau * i) / n;
    line(x, y, x + r * cos(a), y + r * sin(a), col, 0.63);
  }
  circle(x, y, r * 0.24, D);
  fasten(x, y, r * 0.17);
  c.beginPath();
  c.arc(x, y, r, -2.8, -0.44);
  stroke(I, 0.38);
}
function blocks(w, h, course, tile) {
  for (let y = 0, j = 0; y < h; y += course, j++)
    for (let x = j % 2 ? -tile * 0.5 : 0; x < w; x += tile) {
      const q = R(),
        bw = tile - 0.5,
        bh = course - 0.45;
      box(x, y, bw, bh, grad(x, y, tile * 0.4, bh, M, q > 0.57 ? M : S, S, D));
      poly(H + '70', x, y, x + bw, y, x + bw - 1.1, y + 0.7, x + 1.2, y + 0.55, x + 0.52, y + bh - 0.7, x, y + bh);
      for (let i = 0; i < 4; i++) {
        let u = x + R() * tile;
        poly(D + '78', u, y, u + R() * 3, y, u - 0.7, y + R() * 2.4);
      }
      for (let i = 0; i < 6; i++) box(x + R() * tile, y, 0.56, R() * bh, '#08142025');
      flake(x, y, tile, course, 15);
    }
}
function arch(x, y, w, h, fill, rise = 1) {
  c.beginPath();
  c.moveTo(x - w, y + h);
  c.lineTo(x - w, y + w * rise);
  c.bezierCurveTo(x - w, y + w * 0.5, x - w * 0.56, y + w * 0.22, x, y);
  c.bezierCurveTo(x + w * 0.56, y + w * 0.22, x + w, y + w * 0.5, x + w, y + w * rise);
  c.lineTo(x + w, y + h);
  c.closePath();
  paint(fill);
}
function mitre(x, y, w, h, z) {
  const top = z === 6 ? G : z === 5 ? '#c38451' : H;
  box(x, y, w, h, hy(y, h, top, S, M, D));
  for (let u = x; u < x + w; u += 16) {
    poly(grad(u, y, 9, 3, I, top, M), u + 1, y, u + 15.6, y, u + 14, y + 2.6, u - 1, y + 2.6);
    box(u - 0.86, y + 2.75, 15.1, 1.2, S);
    box(u, y + 3, 14, 0.28, H);
    line(u + 15.9, y, u + 14.2, y + 2.5, D, 0.35);
    fasten(u + 2.2, y + 1.65, 0.42);
    if (z === 5 || z === 2 || z === 7)
      for (let k = 0; k < 4; k++) line(u + 6 + k * 1.64, y + 1.1, u + 5 + k * 1.64, y + 2.3, D, 0.55);
    if (z === 6) flake(u, y, 16, 3, 22);
  }
  box(x, y, w, 0.77, I);
  box(x, y + 3.99, w, 0.39, H);
  box(x, y + 4.4, w, 0.81, D);
}
// Seawall. The drainage arches span eight blocks and have jointed voussoirs.
function quay() {
  blocks(W, 48, 6.7, 17);
  for (let x = 0; x < W; x += 96) {
    let k = x + 46;
    for (const h of [7, 14]) roll(x, h, 96, 2.9);
    circle(k, 43, 24, D);
    circle(k, 43, 22.8, hy(21, 24, '#040912', S, D));
    for (let j = -19; j <= 19; j += 4) pipe(k + j, 23 + Math.abs(j) * 0.47, 1.4, 26);
    for (let j = 0; j < 15; j++) {
      const a = PI + (PI * j) / 15;
      c.save();
      c.translate(k, 43);
      c.rotate(a);
      poly(grad(20, -2, 7, 2, H, M, S), 20, -2, 26, -2.54, 26, 2.55, 20, 2);
      line(20, -2, 26, -2.54, j < 8 ? H : I, 0.35);
      c.restore();
    }
    panel(k - 3.8, 15.4, 7.6, 10, S, H, 1.6);
    fasten(k, 22, 0.9);
    lamp(k, 18.5, 4);
    for (const d of [9, 78]) {
      pipe(x + d - 4, 12, 9, 36, '#94786a');
      panel(x + d - 5, 10, 11, 8, M, H);
      roll(x + d - 5.5, 19, 12, 2.2);
      roll(x + d - 5, 33, 11, 1.8);
      panel(x + d - 2, 21.6, 5, 10, S, M);
      fasten(x + d + 0.5, 28);
    }
    for (let j = 0; j < 3; j++) {
      const u = x + 18 + j * 18;
      panel(u, 6, 17.8, 6, S, M);
      if (j === 1) lamp(u + 8.5, 8.6, 10);
      else slots(u + 3, 7.6, 11, 2.6, 6);
    }
    cable(x + 14, 18, x + 43, 20, 10, D, 1.15);
    cable(x + 49, 20, x + 73, 17, 8, D);
  }
}
function pump() {
  blocks(W, 48, 9, 23);
  for (const h of [11, 18, 30, 37]) roll(0, h, W, h === 18 ? 9 : 5, h === 18 ? '#81988a' : H);
  for (let x = 0; x < W; x += 96) {
    for (let u of [4, 67, 81]) {
      pipe(x + u, 6, 6, 42);
      for (let j of [7, 19, 33]) panel(x + u - 1, j, 8, 4, M, H);
      fasten(x + u + 2.8, 20.9);
    }
    panel(x + 16, 10, 39, 29, D, M, 3);
    slots(x + 19, 14, 33, 20, 17);
    const k = x + 35.5;
    circle(k, 24, 15, D);
    circle(k, 24, 13.4, M, 2.5);
    circle(k, 24, 14, H, 0.55);
    for (let j = 0; j < 12; j++) {
      let a = (j * PI) / 6;
      fasten(k + 12.8 * cos(a), 24 + 12.8 * sin(a), 0.63);
    }
    spoke(k, 24, 9.6, 8, '#b66b40');
    circle(k, 24, 5, S, 1.66);
    lamp(k, 24, 3);
    lamp(x + 58, 8, 8);
    panel(x + 57, 14, 7, 22);
    box(x + 59, 17, 2, 14, D);
    for (let j = 0; j < 6; j++) box(x + 59, 29 - j * 1.85, 1.5, 0.9, j < 4 ? L : H);
    for (let i = 0; i < 18; i++) box(x + R() * 96, 5, 0.32 + R(), 5 + R() * 36, '#86ffef1f');
  }
}
function cleanroom() {
  for (let x = 0; x < W; x += 96) {
    for (let y of [6, 28]) {
      panel(x, y, 96, 21, M, H, 3);
      panel(x + 5, y + 2, 65, 16, S, M, 2);
      slots(x + 9, y + 5, 21, 8, 12);
      panel(x + 73, y + 3, 17, 14, D, M, 2);
      for (let j of [10, 65, 76, 87]) fasten(x + j, y + 3.6);
      for (let j = 0; j < 3; j++) lamp(x + 81, y + 6 + j * 3, 8, j === 2 ? G : L);
      box(x + 34, y + 5, 30, 9, D);
      for (let j = 0; j < 14; j++) {
        box(x + 35 + j * 2, y + 6, 1.2, 6, hy(y + 6, 6, S, j % 4 === 0 ? L : H, M, D));
        box(x + 35 + j * 2, y + 7 + R() * 3, 1.3, 0.6, L);
      }
      roll(x + 35, y + 15, 28, 1.4);
    }
    lamp(x + 38, 6.4, 34);
    pipe(x + 1, 0, 3, 48);
    pipe(x + 92, 0, 3, 48);
  }
}
function cloister() {
  blocks(W, 48, 7.5, 21);
  for (let a = 0; a < W; a += 64) {
    const x = a + 32;
    arch(x, 9, 25, 42, hy(9, 32, H, S, M));
    arch(x, 10, 23.7, 39, G);
    arch(x, 11, 23, 39, D);
    for (let i = -1; i <= 1; i++) {
      const u = x + i * 13;
      const y = i ? 21 : 16;
      arch(u, y, 6.4, 37, G);
      arch(u, y + 0.65, 5.9, 34, hy(y, 26, '#b46947', '#79344c', '#33213b', D));
      for (let j = 0; j < 3; j++) {
        const v = y + 8 + j * 8;
        poly('#ffd18f96', u, v - 4, u + 2.55, v, u, v + 4, u - 2.5, v);
        line(u - 5, v + 4, u + 5, v + 4, D);
        line(u, v - 4, u, v + 4, '#573339', 0.6);
      }
      circle(u, y + 6, 3.2, S, 0.8);
      circle(u, y + 6, 1.26, G);
    }
    for (const d of [-1, 1]) {
      for (let j = 0; j < 3; j++) pipe(x + d * 28 + j * 2 - 2, 13, 2.3, 35, G);
      for (let h of [9, 29, 33]) roll(x + d * 28 - 3, h, 9, 2, G);
      for (let i = 0; i < 4; i++) circle(x + d * (3 + i * 7), 7.4, 1.5, G, 0.42);
    }
    circle(x, 9, 4.3, D);
    spoke(x, 9, 3.5, 8, G);
    lamp(x, 9, 2);
    halo(x, 23, 13, 25, '#ff983d', 0.22);
  }
}
function wing() {
  for (let x = 0; x < W; x += 128) {
    poly(hy(6, 45, M, S, D), x, 6, x + 128, 6, x + 128, 48, x, 48);
    for (let d of [6, 39, 80, 111]) pipe(x + d, 9, 5, 40);
    for (let i = 0; i < 4; i++) {
      const u = x + 16 + i * 32;
      poly(hy(10, 35, M, D), u - 15, 10, u + 15, 10, u + 4, 34, u, 39, u - 4, 34);
      line(u - 15, 10, u, 39, H, 0.7);
      line(u, 39, u + 15, 10, H, 0.5);
      for (let j = 0; j < 4; j++) {
        let w = 13 - 2.7 * j,
          y = 11 + 4 * j;
        poly(hy(y, 6, I, H, M), u - w, y, u + w, y, u + w - 2, y + 3, u, y + 7, u - w + 2, y + 3);
        line(u - w, y, u, y + 5, I, 0.42);
        line(u, y + 5, u + w, y, G, 0.5);
      }
      fasten(u, 30, 0.95);
    }
    roll(x, 6, 128, 4);
    panel(x + 43, 4, 42, 10, M, H, 3);
    lamp(x + 64, 8.9, 27);
    circle(x + 64, 26, 10, D);
    circle(x + 64, 26, 8.9, G, 0.6);
    spoke(x + 64, 26, 6.6, 9, H);
    halo(x + 64, 26, 6, 6, L);
    circle(x + 64, 26, 1.8, I);
  }
}
function engine() {
  for (const h of [9, 16, 30, 40]) roll(0, h, W, h === 16 ? 10 : 4);
  for (let x = 0; x < W; x += 96) {
    panel(x, 7, 96, 39, S, M, 4);
    for (let u of [x + 6, x + 70]) {
      slots(u, 14, 18, 19, 8);
      box(u + 1, 29, 16, 1.3, L);
      halo(u + 9, 27, 16, 12, L, 0.35);
      for (let j = 0; j < 3; j++) roll(u - 1, 15 + j * 5, 20, 1.6);
    }
    const a = x + 25;
    panel(a, 8, 44, 33, M, H, 3);
    panel(a + 2, 12, 40, 27, D, M, 3);
    for (let u of [a + 5, a + 36]) {
      pipe(u, 8, 3, 36, G);
      fasten(u + 1.5, 14, 0.87);
      fasten(u + 1.5, 37, 0.87);
    }
    diagonal(a + 10, 16, 24, 4);
    slots(a + 10, 23, 24, 10, 11);
    lamp(a + 22, 37, 14);
    if (Z === 5) diagonal(x, 5, 96, 3);
    else lamp(x + 48, 7, 32, L);
    for (let u of [x + 2, x + 92]) pipe(u, 10, 3, 36);
    cable(x + 4, 27, x + 31, 30, 13, D, 1.5);
    cable(x + 62, 26, x + 93, 30, 15, D, 1.2);
  }
}
function pier() {
  for (let x = 0; x < W; x += 9.6) {
    box(x, 0, 9.3, 48, vx(x, 9.4, D, H, M, S, D));
    flake(x, 6, 9.4, 42, 57, true);
  }
  for (let u = 0; u < W; u += 64) {
    line(u + 3, 37, u + 62, 7, D, 6.2);
    line(u + 3, 37, u + 62, 7, M, 4.7);
    line(u + 3, 35, u + 62, 5, H, 1);
    pipe(u + 2, 6, 8, 42, H);
    panel(u + 1, 6, 10, 14, M, G);
    fasten(u + 6, 10, 0.98);
    fasten(u + 6, 15, 0.98);
    roll(u, 21, 64, 3.3);
    roll(u, 35, 64, 4);
    for (let j = 0; j < 3; j++) {
      let x = u + 20 + j * 14;
      cable(u + 6, 12, u + 62, 12, 17, D, 0.73);
      oval(x, 22, 4.7, 6, D);
      oval(x, 22, 4, 5.5, '#be3934');
      oval(x, 22, 2.8, 5, L);
      roll(x - 3.5, 16, 7, 1.6);
      roll(x - 3.5, 27, 7, 1.6);
      halo(x, 22, 8, 10, '#ff862a');
    }
  }
}
// Below the decorated apron, deep load-bearing courses repeat without repeating the ornament.
function footings() {
  box(0, 0, W, 32, D);
  if (Z === 0 || Z === 3) {
    blocks(W, 32, 8, 24);
    for (let x = 8; x < W; x += 96) {
      box(x - 5, 0, 22, 32, grad(x - 5, 0, 23, 0, '#070e1600', '#071125b2', '#070d2100'));
      for (let i = 0; i < 4; i++) panel(x, i * 8, 10, 8, S, M, 0.74);
    }
  } else if (Z === 6) {
    for (let x = 0; x < W; x += 8) {
      pipe(x, 0, 7.7, 32, M);
      for (let y = 0; y < 8; y++) box(x + R() * 6, R() * 25, 0.25, R() * 10, D + '88');
    }
    for (let x = 0; x < W; x += 64) {
      line(x, 32, x + 64, 0, D, 5);
      line(x, 31, x + 64, -1, H, 2.6);
      line(x, 0, x + 64, 32, D, 6);
      line(x, 0, x + 64, 32, M, 4);
      fasten(x + 32, 15, 1.15);
    }
  } else {
    for (let x = 0; x < W; x += 48) {
      panel(x, -4, 48, 40, S, S);
      slots(x + 3, 1, 42, 29, 19);
    }
    for (let y of [3, 10, 21]) {
      roll(0, y, W, y === 10 ? 9 : 4.8, y === 10 ? M : H);
    }
    for (let x = 12; x < W; x += 64) {
      pipe(x, -2, 6, 36);
      pipe(x + 7, -2, 3, 36, G);
      panel(x - 2, 5, 14, 3);
      panel(x - 2, 22, 14, 3);
      fasten(x + 3, 6.6);
    }
  }
  flake(0, 0, W, 32, 820);
  box(0, 0, W, 32, '#02071a83');
}
function facade() {
  box(0, 0, W, 48, D);
  [quay, pump, cleanroom, cloister, wing, engine, pier, engine][Z]();
  box(0, 3, W, 7, hy(3, 7, '#060b18f0', '#07091c00'));
  mitre(0, 0, W, 5, Z);
  flake(0, 1, W, 46, 1230);
  flake(0, 6, W, 40, 490, true);
  box(0, 12, W, 36, hy(12, 36, '#050b1700', '#02091c48', '#030718af'));
  for (let x = 0; x < W; x += 32) {
    let y = 49;
    panel(x, y, 32, 7.8, M, H);
    slots(x + 4, y + 2, 23, 3.4, 9);
    if (Z === 3 || Z === 6)
      for (let i = 0; i < 4; i++) poly(G, x + i * 8, y + 6, x + 7 + i * 8, y + 6, x + 3.5 + i * 8, y + 10);
    else {
      pipe(x + 1, y + 1, 2, 7);
      pipe(x + 27, y + 1, 2, 7);
      lamp(x + 16, y + 6.6, 6);
    }
  }
  box(0, 48, W, 1.3, I);
  roll(0, 49, W, 1.68);
}

// Each subject uses ground (28,64) inside a 56 × 64 cell.
function standard() {
  pipe(-2, -45, 4, 44);
  for (let h of [-44, -35, -12, -7]) roll(-3, h, 6, 2, G);
  panel(-6, -8, 12, 8);
  panel(-5, -14, 10, 8, S, H);
  lamp(0, -9, 3);
  for (let i = 0; i < 2; i++) fasten(-3 + i * 6, -3);
}
function lantern(x, y, r, tone = G) {
  c.save();
  c.translate(x, y);
  c.scale(r / 6, r / 6);
  oval(0, 0, 6, 7.7, '#251523');
  oval(0, 0, 5.45, 7, vx(-5, 10, '#93272c', tone, '#fff9c6', tone, '#9a2928'));
  for (let j = -4; j <= 4; j += 2) box(-5.1, j, 10.2, 0.4, '#b24e319c');
  roll(-4, -8, 8, 2, G);
  roll(-4, 6, 8, 2, G);
  line(0, 8, 0, 13, G, 1.5);
  halo(0, 0, 12, 14, tone, 0.46);
  c.restore();
}
function dockLight() {
  standard();
  pipe(-2, -52, 4, 12, G);
  line(-1, -41, 12, -50, D, 2);
  line(-1, -41, 12, -50, G, 0.55);
  roll(-6, -53, 26, 3, G);
  line(15, -52, 15, -47, S, 1.2);
  poly(S, 7, -43, 13, -49, 17, -49, 23, -43);
  roll(6, -44, 18, 2);
  box(11, -42, 8, 9, hy(-42, 9, G, '#fffde2', G));
  roll(9, -34, 12, 2.4);
  for (let j = 0; j < 3; j++) pipe(10 + j * 4.3, -42, 1.2, 9);
  halo(15, -38, 16, 16, '#ffad53');
  pipe(-25.8, -8, 4, 8);
  roll(-27, -10, 7, 3, G);
  panel(-27, -3, 8, 3);
  cable(-2, -39, -24, -6, 17, D, 0.82);
  cable(-2, -35, -24, -8, 8, D, 0.72);
  for (let i = 0; i < 5; i++) roll(-4, -16 + i * 1.22, 8, 1.2, G);
}
function mooring() {
  panel(-23, -8, 42, 8, S, M);
  for (let k of [-12, 10]) {
    pipe(k - 4, -19, 8, 15);
    roll(k - 6, -20, 12, 4.1);
    panel(k - 5, -8, 10, 5);
    fasten(k, -5);
  }
  for (let i = 0; i < 6; i++) {
    let y = -16 + i * 1.52;
    cable(-17, y, 15, y - 0.6, 2, D, 2.1);
    cable(-17, y, 15, y - 0.6, 2, G, 1.12);
    for (let j = 0; j < 14; j++) line(-16 + j * 2.25, y + 0.68, -15 + j * 2.25, y - 0.23, S, 0.57);
  }
  for (let i = 0; i < 5; i++) oval(-15, -3 - i * 1.04, 9, 0.92, i % 2 ? D : G, 1.33);
}
function crates() {
  for (let k = 0; k < 3; k++) {
    let x = [-24, 0, -14][k],
      y = k === 2 ? -36 : -18;
    panel(x, y, 24, 18, M, H, 1.5);
    for (let i = 0; i < 4; i++) roll(x + 2, y + 2 + i * 3.4, 20, 3.25, Z === 6 ? '#a15d39' : H);
    for (let i = 3; i <= 20; i += 16) {
      pipe(x + i, y, 2, 18, G);
      fasten(x + i + 1, y + 2);
      fasten(x + i + 1, y + 16);
    }
    if (k % 2) diagonal(x + 6, y + 7, 10, 3);
  }
  flake(-19, -16, 36, 14, 57);
}
function gauge(x, y, r = 5) {
  circle(x, y, r + 1, D);
  circle(x, y, r, vx(x - r, r * 2, H, G, S, I));
  circle(x, y, r - 0.94, '#0b1b27');
  for (let i = 0; i < 9; i++) {
    let a = -PI + (i * PI) / 8;
    line(
      x + cos(a) * (r - 1.4),
      y + sin(a) * (r - 1.4),
      x + cos(a) * (r - 2.4),
      y + sin(a) * (r - 2.4),
      i > 6 ? '#ff573b' : I,
      0.42,
    );
  }
  line(x - 1, y + 1, x + r * 0.45, y - r * 0.47, '#ff6c41', 0.76);
  fasten(x, y, 0.4);
}
function rig() {
  for (let d of [-1, 1]) {
    let x = d * 13;
    pipe(x - 5, -36, 10, 36);
    for (let j = 0; j < 3; j++) roll(x - 7, -35 + 13 * j, 14, 4.2, G);
  }
  roll(-17, -41, 34, 8);
  roll(-21, -28, 42, 7);
  pipe(-3, -53, 6, 26);
  gauge(0, -50, 7);
  circle(0, -22, 14, D);
  circle(0, -22, 12, '#82422d', 2.3);
  spoke(0, -22, 10.6, 8, '#fa7744');
  fasten(0, -22, 2.77);
  panel(-19, -7, 38, 7, S, H);
  lamp(0, -4, 10);
}
function cylinder() {
  for (let i = 0; i < 2; i++) {
    let x = i * 18 - 19,
      h = 34 + i * 13;
    pipe(x, -h, 16, h);
    panel(x - 1, -h - 3, 18, 6);
    panel(x - 1, -7, 18, 6);
    box(x + 3, -h + 4, 10, h - 12, vx(x + 3, 10, D, L, M, D));
    box(x + 4, -h + 5, 1, h - 15, I + '99');
    for (let j = 0; j < 8; j++) box(x + 9, -h + 6 + j * 2.6, j % 2 ? 2 : 4, 0.61, I);
    roll(x + 4, -h - 7, 8, 4, G);
    halo(x + 8, -13, 6, 12, L);
  }
  cable(-11, -40, 6, -52, -15, D, 2);
  line(-11, -40, 6, -52, H, 0.6);
}
function terminal() {
  pipe(-9, -32, 19, 30);
  panel(-16, -7, 32, 7);
  roll(-16, -11, 32, 2);
  panel(-20, -38, 40, 28, M, H, 4);
  panel(-17, -36, 34, 22, D, M, 2);
  box(-15, -34, 30, 17, hy(-34, 17, D, '#074f69', '#101b36'));
  for (let i = 0; i < 19; i++) {
    box(-14 + i * 1.5, -22 - R() * 8, 1, R() * 4, L + 'be');
    box(-14 + i * 1.5, -21, 1, 2, L + 'ad');
  }
  for (let i = 0; i < 4; i++) box(-12, -32 + i, 6 + R() * 7, 0.5, L);
  halo(0, -24, 20, 14, L, 0.3);
  panel(-20, -14, 40, 6, M, H);
  lamp(12, -12, 6);
  for (let j = -14; j < 5; j += 3) box(j, -12, 2, 1.4, j % 2 ? L : I);
  cable(16, -11, 26, 0, 7, D, 1.8);
}
function candles() {
  panel(-16, -4, 32, 4, M, G);
  pipe(-3, -32, 6, 28, G);
  for (let i = -2; i <= 2; i++) {
    let a = i * 9,
      y = -36 + Math.abs(i) * 7;
    cable(0, -9, a, y, 17, G, 1.64);
    cable(0, -6, a, y + 3, 14, H, 0.87);
    roll(a - 4, y, 8, 3, G);
    pipe(a - 1.6, y - 8, 3.2, 8, '#ffdeaf');
    poly('#ffac37', a - 1.6, y - 10, a + 1, y - 17, a + 1.3, y - 9, a, y - 8);
    oval(a, y - 10, 1.13, 2.45, I);
    halo(a, y - 11, 7, 10, '#ff8f33', 0.74);
  }
  circle(0, -15, 5.4, G, 0.65);
  spoke(0, -15, 3.7, 8, G);
}
function books() {
  panel(-19, -21, 38, 21, D, G);
  for (let i = 0; i < 9; i++) {
    const x = -16 + i * 3.6,
      y = -20 + R() * 4;
    pipe(x, y, 3.8, -y - 3, i % 2 ? G : '#ba5162');
    box(x, y + 2, 3, 0.75, I);
    box(x, -6, 3, 0.67, G);
  }
  roll(-21, -23, 42, 3.3, G);
  roll(-21, -4, 42, 4, G);
  for (let i = 0; i < 3; i++) roll(-16 + i * 3, -27 - i * 4.1, 23, 4.4, i % 2 ? H : G);
}
function orb() {
  panel(-16, -6, 32, 6, M, G);
  pipe(-4, -27, 8, 23, G);
  roll(-9, -19, 18, 4, G);
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(0, -38);
    c.rotate(-0.32 + i * 0.81);
    oval(0, 0, 19, 7 + i * 5, D, 2);
    oval(0, 0, 19, 7 + i * 5, G, 1.22);
    for (let j = 0; j < 26; j++) {
      const a = (j * tau) / 26;
      line(19 * cos(a), (7 + i * 5) * sin(a), 17.3 * cos(a), (5.3 + i * 5) * sin(a), H, 0.54);
    }
    circle(19, 0, 2.4, I);
    c.restore();
  }
  circle(0, -38, 7, D);
  circle(0, -38, 5.9, hy(-44, 12, L, H, D));
  halo(0, -38, 15, 15, L);
}
function vane() {
  standard();
  pipe(-1.2, -57, 2.4, 18, G);
  poly(D, -24, -48, 13, -48, 21, -57, 24, -57, 24, -41, 10, -45, -24, -45);
  poly(G, -23, -47, 15, -47, 22, -54, 22, -45, 11, -46, -23, -46);
  line(-9, -41, 13, -41, I, 0.8);
  spoke(0, -46, 3.5, 5, G);
  lamp(0, -56, 2);
  cable(-1, -31, 19, 0, 18, S, 1.3);
}
function compressor() {
  panel(-24, -29, 48, 29, M, H, 3);
  panel(-22, -27, 44, 24, S, M);
  slots(-18, -23, 35, 15, 16);
  diagonal(-20, -6, 40, 3);
  for (let x of [-10, 10]) {
    circle(x, -16, 10, D);
    spoke(x, -16, 8.3, 11, H);
    spoke(x, -16, 4.7, 6, G);
  }
  roll(-26, -30, 52, 3);
  lamp(0, -28, 6);
}
function torii() {
  standard();
  roll(-23, -50, 46, 4, G);
  roll(-14, -41, 28, 3, H);
  for (let d of [-1, 1]) {
    const x = d * 14;
    line(x, -49, x, -39, D, 1.2);
    lantern(x, -31, 6, '#ff7937');
    line(x, -23, x, -14, G, 0.52);
    line(d * 3, -28, d * 12, -46, S, 1);
  }
  roll(-25, -52, 50, 2, M);
  panel(-5, -56, 10, 11, H, G);
  spoke(0, -51, 3.1, 7, G);
}
function seat() {
  for (let x of [-18, 13]) {
    pipe(x, -23, 3, 23);
    roll(x - 2, -3, 8, 3);
    circle(x + 1.5, -14, 4, G, 1);
  }
  for (let i = 0; i < 3; i++) roll(-22, -22 + i * 4, 44, 3.7, G);
  roll(-24, -9, 48, 6, H);
  for (let i of [-19, 16]) fasten(i, -6, 1.1);
}
function parasol() {
  pipe(-1.7, -50, 3.4, 50, G);
  poly('#442236', -27, -35, 0, -50, 27, -35);
  for (let i = 0; i < 8; i++) {
    let x = -27 + i * 6.75;
    poly(i % 2 ? '#bd3a3e' : '#f6d392', 0, -49, x, -35, x + 3, -32, x + 6.75, -35);
    line(0, -49, x, -35, D, 0.4);
  }
  panel(-21, -20, 42, 20, M, G);
  roll(-24, -21, 48, 3, G);
  roll(-22, -5, 44, 4);
  for (let i = 0; i < 3; i++) lantern((i - 1) * 12, -13, 3.8, '#ed683c');
  for (let i = 0; i < 5; i++) {
    const x = -16 + i * 7;
    roll(x, -25, 5, 4, I);
    box(x - 0.5, -25, 6, 0.8, G);
  }
}
function beaconStand() {
  standard();
  for (let d of [-1, 1]) {
    const x = d * 11;
    line(0, -28, x, -24, G, 1.4);
    line(0, -19, x, -24, H, 1);
    pipe(x - 2, -33, 4, 13);
    lamp(x, -31, 4, L);
  }
  panel(-6, -55, 12, 16, H, G);
  slots(-4, -52, 8, 9, 4);
  roll(-6, -57, 12, 3);
  lamp(0, -56, 7);
}
const props = [
  [dockLight, mooring, crates],
  [rig, cylinder, compressor],
  [terminal, cylinder, crates],
  [candles, books, orb],
  [vane, orb, crates],
  [compressor, terminal, crates],
  [torii, seat, parasol],
  [beaconStand, terminal, compressor],
];
function column() {
  for (let x of [8.5, 18]) pipe(x, 0, 5.3, 64);
  pipe(12, 3, 8, 60, Z === 3 ? G : H);
  for (let j of [3, 16, 42, 56]) {
    roll(7, j, 18, 3.8);
    roll(9, j + 4, 14, 1.43, G);
  }
  poly(S, 0, 0, 32, 0, 23, 13, 9, 13);
  for (let i = 0; i < 3; i++) roll(i * 2, 1 + i * 3, 32 - 4 * i, 3);
  panel(10, 8, 12, 7, S, M);
  lamp(16, 11, 5);
  panel(4, 56, 24, 8, S, H);
  fasten(9, 60);
  fasten(23, 60);
  for (const d of [-1, 1]) {
    const u = 16 + d * 8;
    line(u, 16, u, 55, M, 1);
    line(u + 0.2, 16, u + 0.2, 55, G, 0.5);
  }
}
function railing() {
  const wood = Z === 6,
    ornate = Z === 3 || Z === 4;
  for (let j of [0, 1]) {
    let y = 52 + j * 6;
    if (Z === 0 || Z === 7) {
      cable(0, y, 80, y, 8, D, 1.37);
      cable(0, y - 0.6, 80, y - 0.6, 8, H, 0.51);
    } else roll(0, y, 80, wood ? 2.8 : 1.2, wood ? G : H);
  }
  if (ornate)
    for (let i = 0; i < 4; i++) {
      const x = i * 20 + 10;
      arch(x, 45, 8.5, 18, D);
      arch(x, 46, 7, 17, G);
      arch(x, 47, 6, 16, S);
      circle(x, 53, 3.6, G, 0.68);
      line(x, 46, x, 64, G, 0.9);
    }
  for (let k of [0, 40, 78]) {
    if (k === 40 && (Z === 0 || Z === 7)) continue;
    const x = k === 0 ? 0 : k === 78 ? 76 : 38;
    pipe(x, 46, 4, 18, wood ? G : H);
    panel(x - 1, 60, 6, 4);
    roll(x - 1, 46, 6, 2.5, G);
    lamp(x + 2, 46, 3);
  }
}
function closeup() {
  for (let i = 0; i < 2; i++) {
    const u = 4 + i * 53,
      v = i * 9;
    pipe(u, 13 + v, 13, 53);
    panel(u - 2, 12 + v, 17, 11, S, M);
    for (let j = 0; j < 3; j++) roll(u - 1, 15 + v + j * 5, 15, 2);
  }
  for (let i = 0; i < 4; i++) cable(12, 22 + i * 3, 68, 29 + i * 4, 23, D, 1 + i * 0.57);
  if (Z === 0 || Z === 6 || Z === 3) {
    for (let i = 0; i < 62; i++) {
      let x = R() * 80,
        y = 61 - R() * 27,
        d = R() * 28 - 17;
      poly(i % 2 ? D : S, x, 64, x + d, y, x + 2, 64);
      if (i % 4 === 1) line(x, 64, x + d, y, G, 0.45);
    }
  } else {
    for (let h of [36, 45, 52]) roll(0, h, 80, 6);
    for (let u = 0; u < 5; u++) panel(10 + u * 11, 40, 6, 20);
    spoke(23, 38, 15, 10, H);
  }
}
for (Z = 0; Z < sets.length; Z++) {
  [I, H, M, S, L, D, G] = sets[Z];
  c = faces.getContext('2d');
  c.setTransform(scale, 0, 0, scale, 0, Z * 96 * scale);
  within(0, 0, W, 64, facade);
  const saved = seed;
  within(0, 64, W, 32, footings);
  seed = saved;
  c = kits.getContext('2d');
  c.setTransform(scale, 0, 0, scale, 0, Z * 80 * scale);
  props[Z].forEach((draw, i) =>
    within(i * 56, 0, 56, 64, () => {
      c.translate(28, 64);
      draw();
    }),
  );
  within(176, 0, 32, 64, column);
  within(216, 0, 80, 64, railing);
  within(304, 0, 80, 64, closeup);
}
// The larger architectural details are separated from moving steam,
// bulbs, specimens and glass. Layout in world units, origin at y=640.
function shops(kind) {
  const cloth = ['#a93c4b', '#246367', '#925139'][kind];
  const w = 112,
    eave = 38;
  c.translate(8, eave);
  box(0, 0, w, 106, hy(0, 106, '#3d2434', '#5f3747', D));
  for (let i = 0; i < 16; i++) {
    const u = 7 * i;
    box(u, 0, 6.6, 106, vx(u, 6.6, S, M, S));
    for (let j = 0; j < 27; j++)
      box(u + R() * 6.5, R() * 87, 0.24, 0.7 + R() * 14, R() > 0.5 ? D + '6e' : G + '26');
  }
  for (let x of [0, 39, 69, 108]) {
    pipe(x, 0, 4, 106);
    roll(x - 0.6, 27, 5, 4, G);
    roll(x - 1, 64, 6, 3);
  }
  for (let x of [5, 23, 42, 57, 73, 91]) {
    const w = x === 42 || x === 57 ? 13 : 16;
    const fire = kind === 1 ? R() > 0.16 : R() > 0.36;
    box(x, 3, w, 21, D);
    box(
      x + 1,
      4,
      w - 2,
      19,
      hy(4, 19, fire ? '#a24736' : '#38263e', fire ? '#ffb962' : '#7e5362', fire ? '#f17d48' : '#af6560'),
    );
    for (let u = 0; u < 11; u++) box(x + 1 + R() * (w - 4), 20 - R() * 5, 1 + R(), 3 + R() * 2, '#6e333352');
    box(x, 22, w, 2, S);
    for (let i of [0, 0.24, 0.5, 0.76, 1]) line(x + w * i, 3, x + w * i, 24, D, i === 0.5 ? 1.2 : 0.61);
    for (let i of [7, 16, 20]) line(x, i, x + w, i, D, 0.71);
    line(x + 1, 5, x + 1, 20, '#ffdda584', 0.5);
    if (fire) halo(x + w * 0.5, 13, 17, 18, '#ff9951', 0.24);
  }
  for (let j = 0; j < 3; j++) {
    let x = 5 + j * 34;
    box(x, 36, 34, 64, '#281e32');
    for (let z = 0; z < 6; z++) {
      let v = x + z * 5.5;
      box(v + 1, 37, 4.6, 18, hy(37, 18, '#432437', '#bb6356', '#543040'));
      line(v + 1, 42, v + 5.6, 46, D, 0.68);
      line(v + 5.6, 42, v + 1, 46, D, 0.68);
    }
    for (let k = 0; k < 3; k++) roll(x, 54 + 7 * k, 34, 2, M);
    for (let i = 1; i < 32; i += 5) pipe(x + i, 56, 3, 27, M);
    if (j === 1) {
      panel(x + 2, 36, 30, 49, S, M);
      for (let k = 0; k < 2; k++) {
        box(x + 5 + k * 12, 40, 10, 15, hy(40, 15, '#c26749', '#623748'));
        box(x + 4 + k * 12, 59, 12, 17, D);
      }
      pipe(x + 16, 36, 2, 47, G);
      fasten(x + 12, 59, 1.1);
      fasten(x + 21, 59, 1.1);
    }
  }
  roll(-0.5, 24, 113, 3.3, G);
  for (let i = 0; i < 12; i++) {
    const x = 2 + 9 * i,
      tone = i % 2 || kind === 2 ? cloth : '#dca765';
    const v = 35 + R();
    poly(hy(26, 12, D, tone, tone, M), x, 26, x + 9, 26, x + 9, v, x + 4.5, v + 2, x, v);
    line(x + 1, v - 1, x + 8, v - 1, '#ffdfa298', 0.55);
    line(x + 0.5, 27, x + 0.5, v, '#36152c94', 0.62);
    if (i % 2) circle(x + 4.5, v - 4, 1.8, G, 0.54);
  }
  poly(D, -7, 0, 18, -18, 95, -18, 119, 0);
  for (let i = 0; i < 6; i++) {
    const left = 18 - i * 4.92,
      y = -18 + i * 3.06,
      width = 76 + i * 9.9;
    for (let j = 0; j < 22; j++) {
      const x = left + (width * j) / 22,
        k = width / 22;
      poly(hy(y, 3.8, '#283448', '#485367', '#142336'), x, y, x + k, y, x + k + 0.7, y + 3.46, x - 0.29, y + 3.46);
      line(x, y, x - 0.5, y + 3.5, '#151b35', 0.61);
      line(x - 0.29, y + 2.68, x + k - 0.39, y + 2.68, '#9e8595', 0.38);
    }
  }
  roll(16, -20, 82, 2.5, G);
  roll(-6, -1, 124, 3.2, M);
  for (let i = 0; i < 18; i++) fasten(-4 + 7 * i, 0.4, 0.76);
  box(0, 2, 112, 4.7, hy(2, 4.7, D + 'cb', D + '00'));
  for (let d of [9, 102]) {
    line(d, 2, d, 7, G);
    lantern(d, 9, 3.9, '#fc6932');
  }
  if (kind !== 2) {
    const x = 56;
    pipe(45, -27, 3, 23, M);
    pipe(64, -27, 3, 23, M);
    panel(42, -32, 28, 23, M, G, 2);
    box(44, -30, 24, 19, cloth);
    box(46, -28, 20, 15, D);
    circle(x, -20.4, 8.4, G, 0.71);
    circle(x, -20.4, 7.4, cloth);
    circle(x, -20.4, 6.65, '#ffdf9f77', 0.44);
    if (kind === 1) {
      oval(x - 1, -20.5, 4, 2.45, I);
      poly(I, x + 2, -20.5, x + 5, -23, x + 5, -18);
      fasten(x - 3, -20.8, 0.5);
    } else {
      poly(I, x, -26, x + 3.65, -20, x, -15, x - 3.65, -20);
      line(x, -24, x, -16, M, 0.41);
    }
    for (let a of [-11, 11]) {
      fasten(x + a, -29);
      fasten(x + a, -11);
    }
  }
  flake(0, 0, 112, 66, 420);
  box(0, 0, 112, 104, hy(0, 104, '#100e2711', '#26132923', '#1a1236ae'));
}
function specimenTrim(warm) {
  const col = warm ? '#ff7246' : '#57f4ff';
  c.translate(48, 13);
  for (let i = 0; i < 46; i++) {
    const k = R() * 118,
      u = R() * 64 - 32;
    line(u, k, u + R() * 1.7, k + 0.73, '#bcf6ff63', 0.3);
  }
  for (let x of [-34, 31]) {
    pipe(x, 0, 4, 118, H);
    pipe(x * 1.09, -1, 1.6, 120, G);
    for (let i = 12; i < 114; i += 19) {
      roll(x - 1, i, 6, 3, H);
      fasten(x + 2, i + 1.4, 0.7);
    }
  }
  for (let i = 0; i < 18; i++) {
    let l = i % 5 === 0 ? 6 : 2.8;
    box(-29, 12 + i * 5.6, l, 0.57, col + 'ad');
    if (i % 3 === 0) box(24, 12 + i * 5.6, 4, 1.7, col + '81');
  }
  for (let h of [0, 118]) {
    panel(-41, h - 9, 82, 18, M, H, 3);
    for (let j of [-7, 3]) roll(-39, h + j, 78, 3.7, M);
    for (let x of [-38, -26, 22, 34]) {
      pipe(x, h - 9, 5, 18, H);
      fasten(x + 2, h, 0.85);
    }
    for (let x of [-31, 29]) lamp(x, h, 4, col);
    slots(-19, h - 6, 38, 5, 17);
    lamp(0, h + 1.1, 34, col);
    halo(0, h + 2, 34, 8, col, 0.34);
    for (let x of [-34, 31]) {
      panel(x - 3, h - 11, 9, 22, S, H);
      fasten(x + 1, h - 8, 0.98);
      fasten(x + 1, h + 8, 0.98);
      lamp(x + 1, h, 3, col);
    }
  }
  box(-18, 9, 1.7, 98, '#c4fffc32');
  box(-15, 9, 0.43, 98, '#b1ffee63');
  poly('#acffff20', -28, 49, 28, 11, 28, 20, -28, 58);
  poly('#acffff20', -28, 62, 28, 24, 28, 26, -28, 64);
}
function rose() {
  c.translate(80, 80);
  circle(0, 0, 77, '#1c162e');
  circle(0, 0, 75, G, 1.25);
  circle(0, 0, 72, S, 2);
  circle(0, 0, 68, '#291633');
  const jewels = ['#f26379', '#9583ff', '#5787e4', '#e89e77', '#ed6394', '#61b1dd'];
  for (let j = 0; j < 16; j++) {
    c.rotate(PI / 8);
    c.save();
    c.beginPath();
    c.moveTo(0, -15);
    c.bezierCurveTo(-11, -26, -12, -50, 0, -67);
    c.bezierCurveTo(12, -50, 11, -26, 0, -15);
    c.closePath();
    paint(grad(0, -16, 0, -49, '#ffb478', '#692756', jewels[j % 6]));
    stroke('#ffdf9ece', 0.77);
    c.clip();
    for (let i = 0; i < 11; i++) {
      const u = -(i * 4.6 + 18);
      poly(jewels[(i + j) % 6] + 'b2', -8, u, 0, u - 7, 8, u, 0, u + 4);
      line(-8, u, 0, u - 7, D, 0.59);
      line(0, u - 7, 8, u, D, 0.59);
    }
    line(0, -66, 0, -16, '#301836', 0.84);
    for (let i = 0; i < 130; i++)
      box(
        R() * 18 - 9,
        -R() * 49 - 16,
        0.21 + R() * 0.96,
        0.37 + R() * 1.3,
        R() > 0.53 ? '#fffebb83' : '#35073757',
      );
    c.restore();
    circle(0, -47, 4.42, D);
    circle(0, -47, 3.97, G, 0.59);
    poly(I, 0, -51, 2.13, -47, 0, -43, -2.13, -47);
    poly(G, 0, -27, 2.26, -35, 0, -41, -2.26, -35);
    line(0, -35, 0, -30, I, 0.7);
    for (let i = 0; i < 4; i++) {
      c.rotate(PI / 32);
      circle(0, -70.3, 2.03, i === 3 ? I : M, 0.56);
      circle(0, -70.3, 1, i === 3 ? G : S);
    }
    c.rotate(-PI / 8);
    circle(0, -59, 1.2, I);
  }
  for (let r of [17, 21, 54, 67, 74]) circle(0, 0, r, '#ffcd8ab5', 0.78);
  circle(0, 0, 12.4, '#ffc578');
  halo(0, 0, 52, 49, '#fc8a4a', 0.56);
}
c = kits.getContext('2d');
c.setTransform(scale, 0, 0, scale, 0, 640 * scale);
[I, H, M, S, L, D, G] = sets[6];
for (let i = 0; i < 3; i++) within(128 * i, 0, 128, 144, () => shops(i));
[I, H, M, S, L, D, G] = sets[2];
for (let i = 0; i < 2; i++) within(96 * i, 144, 96, 144, () => specimenTrim(i));
[I, H, M, S, L, D, G] = sets[3];
within(192, 144, 160, 160, rose);

for (const [name, canvas] of [
  ['facades', faces],
  ['fittings', kits],
]) {
  writeFileSync('public/stratos/' + name + '.webp', canvas.toBuffer('image/webp', 96));
}
