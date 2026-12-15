// Coordinates in the painter are in gameplay pixels (480 × 270).
// Only the backing store is supersampled. All moving surfaces keep integer physics.
export type C = CanvasRenderingContext2D;
export const ART = [
  'orb',
  'cirrus',
  'bank',
  'nimbus',
  'aurora',
  'gate',
  'collar',
  'port',
  'dome',
  'skiff',
  'skyline',
  'pylon',
  'vault',
  'rotor',
  'causeway',
  'girder',
  'pier',
  'rail',
  'mast',
  'flag',
  'freight',
  'hoist',
  'cables',
  'beacon',
  'footing',
  'liftplate',
  'suspension',
  'facades',
  'fittings',
] as const;
export type Part = (typeof ART)[number];
type Atlas = Partial<Record<Part, HTMLImageElement>>;
let atlas: Atlas = {};
let preload: Promise<void> | undefined;
export function bindArt(images: Atlas) {
  atlas = images;
}
export function ready() {
  return !!atlas.gate;
}
export function loadArt() {
  if (typeof Image === 'undefined') return;
  if (!preload)
    preload = Promise.all(
      ART.map(async (part) => {
        const img = new Image();
        const embedded = (window as Window & { stringboundArt?: Record<string, string> }).stringboundArt;
        img.src = embedded?.[part] || './stratos/' + part + '.webp';
        await img.decode();
        return [part, img];
      }),
    )
      .then((entries) => {
        bindArt(Object.fromEntries(entries));
      })
      .catch((e) => console.warn('环境纹理未完整载入，使用原生像素绘制。', e));
  return preload;
}
export const { sin, cos, PI } = Math;
export const lerp = (x: number, y: number, n: number) => x + n * (y - x);
export const mod = (a: number, b: number) => ((a % b) + b) % b;
export function ramp(a: number, b: number, x: number) {
  const f = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return f * f * (3 - 2 * f);
}
export function color(a: string, b: string, q: number) {
  const x = parseInt(a.slice(1), 16),
    y = parseInt(b.slice(1), 16);
  return (
    '#' +
    [16, 8, 0]
      .map((k) =>
        Math.round(lerp((x >> k) & 255, (y >> k) & 255, q))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
export function rect(c: C, x: number, y: number, w: number, h: number, paint: string | CanvasGradient) {
  c.fillStyle = paint;
  c.fillRect(x, y, w, h);
}
export function gradient(c: C, x: number, y: number, w: number, h: number, ...stops: string[]) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}
export function poly(c: C, fill: string | CanvasGradient, ...v: number[]) {
  c.beginPath();
  c.moveTo(v[0], v[1]);
  for (let i = 2; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
export function line(c: C, x: number, y: number, u: number, v: number, col: string, w = 0.65) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
}
export function arc(c: C, x: number, y: number, r: number, col: string, w = 1, a = 0, b = 2 * PI) {
  c.beginPath();
  c.arc(x, y, r, a, b);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
}
export function disk(c: C, x: number, y: number, r: number, col: string) {
  c.beginPath();
  c.arc(x, y, r, 0, PI * 2);
  c.fillStyle = col;
  c.fill();
}
export function wire(c: C, x: number, y: number, u: number, v: number, sag: number, col: string, w = 0.65) {
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo((x + u) * 0.5, (y + v) * 0.5 + sag, u, v);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
}
export function glow(c: C, x: number, y: number, rx: number, ry: number, col: string, a = 0.5) {
  if (a <= 0.001 || rx <= 0 || ry <= 0) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, col);
  g.addColorStop(0.34, col + '87');
  g.addColorStop(1, col + '00');
  rect(c, -1, -1, 2, 2, g);
  c.restore();
}
export function light(c: C, x: number, y: number, r: number, col = '#ffbd61', a = 0.85) {
  glow(c, x, y, r, r, col, a * 0.8);
  glow(c, x, y, r * 1.45, r * 0.11, col, a);
  rect(c, x - 0.72, y - 0.58, 1.44, 1.16, '#fffadb');
}
export function part(c: C, k: Part, x: number, y: number, w: number, h: number, a = 1) {
  const im = atlas[k];
  if (!im || a < 0.001 || w <= 0 || h <= 0) return;
  const old = c.globalAlpha;
  c.globalAlpha = old * a;
  c.drawImage(im, x, y, w, h);
  c.globalAlpha = old;
}
export function cut(
  c: C,
  k: Part,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const im = atlas[k];
  if (im) c.drawImage(im, sx, sy, sw, sh, x, y, w, h);
}
export function spin(c: C, k: Part, x: number, y: number, w: number, angle: number, a = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  part(c, k, -w / 2, -w / 2, w, w, a);
  c.restore();
}
export function row(spacing: number, origin: number, margin: number, draw: (x: number, i: number) => void) {
  const base = Math.floor((-origin - margin) / spacing);
  for (let i = base; i * spacing + origin < 480 + margin; i++) {
    const x = i * spacing + origin;
    if (x >= -margin) draw(x, i);
  }
}
export function flag(c: C, x: number, y: number, h: number, t: number) {
  part(c, 'mast', x - h * 0.15, y - h, h * 0.3, h);
  const n = 16,
    w = h * 0.81;
  for (let i = 0; i < n; i++) {
    const u = 1 - i / n;
    cut(
      c,
      'flag',
      (554 * i) / n,
      0,
      554 / n,
      225,
      x - u * w,
      y - h * 0.88 + u * h * (0.058 * sin(t * 4.4 - u * 5) + 0.019 * sin(t * 7 - u * 11)),
      w / n + 0.32,
      h * 0.33,
    );
  }
  light(c, x, y - h * 0.94, 5);
}
