import { TILE } from '../../constants';
import { type Bay, bayWidth, CORE_GALLERY, DOME_RIM, GATE_BEAM, PORT_DECK, bayMiddle } from '../../world/arc';
import {
  type C,
  arc,
  cut,
  flag,
  glow,
  gradient,
  light,
  line,
  part,
  poly,
  ramp,
  rect,
  sin,
  spin,
  wire,
} from './art';
import { DOME_X, ENGINE_X, GATE_X, PORT_X, projection, routeSky, type View } from './view';
import { birds, clouds, heavens, skyline, traffic } from './sky';

// The same truss is drawn in local coordinates when seen from several rooms
// away, then by the map renderer at native scale on contact.
export function bridge(c: C, b: Bay, accent: string, style: 'gate' | 'port' | 'dome' | 'gallery', t: number) {
  const w = bayWidth(b),
    gallery = style === 'gallery';
  const high = gallery ? 5 : 15;
  const n = Math.round(w / 36);
  if (!gallery) part(c, 'girder', 0, high - 1, w, style === 'gate' ? 17 : 13);
  cut(c, 'causeway', 0, 0, 1920, 252, 0, 0, w, high);
  rect(c, 0, 0, w, 1.1, accent);
  rect(c, 0, high - 1.25, w, 1.25, '#0a1826');
  rect(c, 0, 2, w, 0.65, '#f6eac8');
  for (let i = 0; i <= n; i++) {
    const x = (i * w) / n;
    if (!gallery) {
      rect(c, x - 1, 5, 2, 8, '#0d2336');
      rect(c, x - 1, 5, 0.59, 8, '#99acc0');
    }
    if (i < n) {
      const a = x + (w / n) * 0.5;
      rect(c, a - 4, high * 0.59, 8, 0.95, accent);
      glow(c, a, high * 0.6, 11, 3, accent, 0.55 + 0.21 * sin(i - t * 3));
    }
  }
  if (style === 'gate') {
    for (const side of [0, w]) {
      const d = side === 0 ? 1 : -1;
      flag(c, side + 6 * d, 0, 53, t);
      wire(c, side + 5 * d, -29, side + 51 * d, -12, 12, '#203147', 1);
      rect(c, side + 51 * d, -13, 1, 13, '#243145');
      light(c, side + 51 * d, -13, 6);
      rect(c, side - 3, 1, 6, 18, '#172439');
      rect(c, side - 2, 2, 4, 14, accent);
    }
    const u = w / 2;
    poly(c, '#122036', u - 24, 5, u + 24, 5, u + 14, 21, u, 28, u - 14, 21);
    for (const d of [-1, 1]) {
      line(c, u - 22, 7, u - 9, 19, accent, 0.7);
      line(c, u + 22, 7, u + 9, 19, accent, 0.7);
      line(c, u, 7, u + d * 6, 14, accent, 1.4);
      line(c, u, 21, u + d * 6, 14, accent, 1.4);
    }
    light(c, u, 14, 12, accent, 0.8);
  }
}
export function ring(c: C, x: number, deck: number, w: number, t: number, lit: boolean, chord: boolean) {
  const ink = lit ? '#72faff' : '#ffd274';
  const y = deck - (w * 373) / 630,
    cy = y + (w * 248) / 630;
  const r = w * 0.194;
  glow(c, x, cy, w * 0.56, w * 0.56, ink, 0.16);
  c.save();
  c.globalCompositeOperation = 'lighter';
  const g = gradient(
    c,
    x - w * 0.045,
    0,
    w * 0.09,
    0,
    ink + '00',
    ink + '42',
    '#fff8ddba',
    ink + '42',
    ink + '00',
  );
  rect(c, x - w * 0.045, -5, w * 0.09, deck + 5, g);
  rect(c, x - w * 0.0018, -5, w * 0.0036, deck + 7, lit ? '#7efdffaf' : '#fff4dcdb');
  for (const u of [-0.012, 0.009]) rect(c, x + u * w, -2, w * 0.0012, deck, '#fffffcaa');
  c.restore();
  spin(c, 'collar', x, cy, w * 0.388, t * 0.048);
  part(c, 'gate', x - w * 0.5, y, w, (w * 600) / 630);
  for (const d of [-1, 1]) {
    light(c, x + d * r, cy, w * 0.028, ink, 0.79 + 0.12 * sin(t * 1.9));
    light(c, x + d * w * 0.302, y + w * 0.083, w * 0.018, '#ff7947');
    // Counterweights converge directly on the ends of the real chord.
    line(c, x + d * w * 0.247, deck - w * 0.23, x + (d * w * 160) / 896, deck, '#2d405dc9', w * 0.0022);
    line(c, x + d * w * 0.254, deck - w * 0.23, x + (d * w * 165) / 896, deck, '#fff1c4bd', w * 0.0011);
    glow(c, x + d * w * 0.222, deck - w * 0.1, w * 0.006, w * 0.19, ink, 0.34);
  }
  if (chord) {
    const k = w / 896;
    c.save();
    c.translate(x - (k * bayWidth(GATE_BEAM)) / 2, deck);
    c.scale(k, k);
    bridge(c, GATE_BEAM, ink, 'gate', t);
    c.restore();
  }
  glow(c, x, deck - 13, w * 0.083, w * 0.22, ink, lit ? 0.48 : 0.29);
}
export function observatory(c: C, x: number, y: number, w: number, t: number, deck: boolean) {
  const cy = y - w * 0.012;
  glow(c, x, cy, w * 0.46, w * 0.4, '#62e4ff', 0.28);
  part(c, 'dome', x - w * 0.5, y - w * 0.412, w, w * 0.916);
  const r = w * 0.202;
  c.save();
  c.translate(x, cy);
  c.rotate(-0.42);
  c.lineWidth = 0.7;
  c.strokeStyle = '#89f0ff9d';
  c.beginPath();
  c.ellipse(0, 0, r * 1.7, r * 0.62, 0, 0, Math.PI);
  c.stroke();
  const a = t * 0.3;
  light(c, Math.cos(a) * r * 1.7, sin(a) * r * 0.62, w * 0.023, '#83f4ff');
  c.restore();
  light(c, x, y - w * 0.361, w * 0.022, '#ffe7a1');
  if (deck) {
    c.save();
    c.translate(x - (w * 0.5 * bayWidth(DOME_RIM[1])) / 628, y);
    c.scale(w / 628, w / 628);
    bridge(c, DOME_RIM[1], '#b1faff', 'dome', t);
    c.restore();
  }
}
export function harbour(c: C, x: number, y: number, w: number, t: number, deck: boolean) {
  const top = y - w * 0.414;
  part(c, 'port', x - w / 2, top, w, w * 0.783);
  for (const [dx, dy] of [
    [-0.314, 0.143],
    [0.195, 0.055],
    [0.305, 0.187],
  ]) {
    light(c, x + dx * w, top + dy * w, w * 0.025, '#ffae60');
  }
  if (deck) {
    c.save();
    c.translate(x - w * 0.25, y);
    c.scale(w / 896, w / 896);
    bridge(c, PORT_DECK, '#ffbc69', 'port', t);
    c.restore();
  }
  for (let i = 0; i < 4; i++) glow(c, x - w * 0.25 + (i * w) / 6, y - 2, w * 0.023, w * 0.012, '#ffc167', 0.76);
}
export function turbine(c: C, x: number, y: number, r: number, t: number, lit: boolean) {
  const cyan = lit ? '#58fbea' : '#669aff';
  arc(c, x, y, r + 7, '#091827', 14);
  arc(c, x, y, r + 9, '#8eadb6', 0.8);
  arc(c, x, y, r + 5, '#39485f', 5);
  spin(c, 'rotor', x, y, r * 2.06, t * (lit ? 0.29 : 0.14));
  for (let i = 0; i < 16; i++) {
    c.save();
    c.translate(x, y);
    c.rotate((i * Math.PI) / 8);
    rect(c, -0.035 * r, r, 0.07 * r, 11, '#18223a');
    rect(c, -0.022 * r, r + 3, 0.044 * r, 3, i % 4 ? '#568499' : cyan);
    c.restore();
  }
  glow(c, x, y, r * 0.82, r * 0.83, cyan, 0.39);
  light(c, x, y, r * 0.28, cyan);
}
export function arcScene(c: C, v: View) {
  const cam = v.x,
    q = cam + 240,
    t = v.t,
    s = routeSky(cam);
  const low = ramp(GATE_X + 115, ENGINE_X - 86, q) * ramp(ENGINE_X + 329, ENGINE_X - 15, q);
  const night = ramp(ENGINE_X - 80, DOME_X - 240, q) * ramp(PORT_X - 120, DOME_X + 115, q);
  const warm = ramp(DOME_X + 115, PORT_X - 120, q);
  heavens(c, v, s, 0.88 - 0.64 * warm, night * 0.98, (1 - night) * (1 - low) * 0.94, 401 - warm * 54);
  clouds(c, v, 90, 246, 130, 0.061, 0.42, 4);
  skyline(c, v, 208, 440, 0.1, 0.65);
  traffic(c, v, 118, 0.93);
  clouds(c, v, 157, 253, 135, 0.177, 0.93, 12);
  const gate = projection(cam, GATE_X, bayWidth(GATE_BEAM), GATE_BEAM[2] * TILE);
  if (q < ENGINE_X + 25) {
    c.save();
    c.globalAlpha = ramp(ENGINE_X + 25, ENGINE_X - 290, q);
    ring(c, gate.x, gate.y - v.y * gate.k, 896 * gate.k, t, v.lit, !gate.ground);
    c.restore();
  }
  if (q > ENGINE_X - 230 && q < PORT_X - 85) {
    c.save();
    c.globalAlpha = ramp(ENGINE_X - 226, ENGINE_X + 80, q) * ramp(PORT_X - 85, PORT_X - 398, q);
    const p = projection(cam, DOME_X, bayWidth(DOME_RIM[1]), DOME_RIM[1][2] * TILE, 0.68);
    observatory(c, p.x, p.y - v.y * p.k, 628 * p.k, t, !p.ground);
    c.restore();
  }
  const veil = (1 - low) * (0.18 + 0.18 * night);
  rect(c, 0, 0, 480, 250, gradient(c, 0, 0, 0, 244, s[0] + '00', s[1] + '00', s[2] + '50'));
  clouds(c, v, 184, 207, 102, 0.34, 0.84, 1);
  if (veil > 0.01)
    rect(
      c,
      0,
      0,
      480,
      270,
      s[0] +
        Math.round(veil * 86)
          .toString(16)
          .padStart(2, '0'),
    );
  if (q < GATE_X - 250) birds(c, v, 136, 81);
  if (low > 0.001) {
    c.save();
    c.globalAlpha = low;
    const x = ENGINE_X - cam;
    // The outlet window looks directly at the next room’s observatory.
    // The camera passes its right jamb on the way out of the engine hall.
    const jamb = x + 202;
    c.beginPath();
    c.rect(0, 0, 480, 270);
    c.moveTo(jamb, 225);
    c.lineTo(jamb, 105);
    c.bezierCurveTo(jamb, 14, jamb + 176, 14, jamb + 176, 105);
    c.lineTo(jamb + 176, 225);
    c.closePath();
    c.clip('evenodd');
    rect(c, 0, 0, 480, 270, gradient(c, 0, 0, 0, 217, '#071127', '#14243aed', '#1a4658c0'));
    part(c, 'vault', x - 435, -88, 870, 461, 0.82);
    for (const d of [-1, 1]) {
      turbine(c, x + d * 305, 115, 123, -t * 0.55, v.lit);
      part(c, 'hoist', x + d * 184 - 47, -71, 94, 307);
      wire(c, x + d * 10, 0, x + d * 255, 0, 131, '#061727', 5);
    }
    turbine(c, x, CORE_GALLERY[2] * TILE, 119, t, v.lit);
    rect(c, 0, 0, 480, 270, '#03112c4f');
    glow(c, x, 144, 150, 131, '#53cdda', 0.28);
    rect(c, jamb - 6, 84, 6, 148, '#131c32');
    light(c, jamb - 6, 114, 15, '#ffe3ab');
    c.restore();
  }
}
export function arcDeck(c: C, id: string, t: number, lit: boolean) {
  const draw = (b: Bay, s: 'port' | 'gate' | 'dome' | 'gallery', ink: string) => {
    c.save();
    c.translate(bayMiddle(b) - bayWidth(b) / 2, b[2] * TILE);
    bridge(c, b, ink, s, t);
    c.restore();
  };
  if (id === 'arc_gate') draw(GATE_BEAM, 'gate', lit ? '#72faff' : '#ffd274');
  if (id === 'arc_core') draw(CORE_GALLERY, 'gallery', '#69f0ff');
  if (id === 'arc_dome') for (const b of DOME_RIM) draw(b, 'dome', '#abf6ff');
  if (id === 'arc_port') draw(PORT_DECK, 'port', '#ffbf72');
}
