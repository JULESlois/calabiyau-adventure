import { type C, flag, glow, gradient, lerp, light, line, mod, part, poly, ramp, rect, row, sin } from './art';
import { type View, adjoining, DOME_X, PORT_X, viewOf, ENGINE_X, GATE_X } from './view';
import { ROOMS } from '../../world/world';
import { site } from './sites';
import { district } from './districts';
import { arcScene } from './landmarks';
import { coastalTower, landingLamp, sea, weather } from './sky';

const layers: HTMLCanvasElement[] = [];
function composite(c: C, alpha: number, layer: number, paint: (out: C) => void) {
  if (alpha <= 0.002) return;
  if (alpha >= 0.998) {
    paint(c);
    return;
  }
  if (typeof document === 'undefined') {
    if (alpha > 0.5) paint(c);
    return;
  }
  const canvas = (layers[layer] ??= document.createElement('canvas'));
  const w = c.canvas.width,
    h = c.canvas.height;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const out = canvas.getContext('2d');
  if (!out) return;
  out.setTransform(w / 480, 0, 0, h / 270, 0, 0);
  out.clearRect(0, 0, 480, 270);
  paint(out);
  c.save();
  c.globalAlpha *= alpha;
  c.drawImage(canvas, 0, 0, 480, 270);
  c.restore();
}
function base(c: C, v: View) {
  c.save();
  c.imageSmoothingEnabled = true;
  if (v.zone === 'arc' || v.id === 'coast_start') {
    arcScene(c, v);
    if (v.id === 'coast_start') {
      const weight = 1 - ramp(280, 774, v.x);
      if (weight > 0) {
        c.save();
        c.globalAlpha = weight;
        sea(c, v, 189, '#daab83', '#244063', 364);
        coastalTower(c, 75 - v.x * 0.61, 199, 131, v.t, 1);
        part(c, 'skiff', 122 - v.x * 0.34 + sin(v.t * 0.25) * 22, 175 + sin(v.t * 0.86) * 1.6, 72, 19);
        c.restore();
      }
    }
  } else district(c, v);
  if (v.corrupt) {
    rect(c, 0, 0, 480, 270, gradient(c, 0, 0, 0, 268, '#39104068', '#861a795a', '#35114674'));
    for (let i = 0; i < 17; i++) {
      const x = mod(i * 45.7 - v.x * 0.43, 530) - 20,
        y = 190 + (i % 5) * 23;
      poly(c, '#5b3278bf', x - 9, y + 20, x + 8, y - 27, x + 16, y, x + 3, y + 40);
      line(c, x - 9, y + 20, x + 8, y - 27, '#ff92df');
      glow(c, x + 7, y, 12, 37, '#c455ff', 0.55);
    }
  }
  c.restore();
}
function landscape(c: C, v: View) {
  const room = ROOMS[v.id];
  const tr = room.transition;
  if (!tr || v.mix <= 0 || v.zone === 'arc') {
    base(c, v);
    return;
  }
  const gate = room.exits.find((e) => ROOMS[e.target].zone === tr.to);
  if (!gate) {
    base(c, v);
    return;
  }
  const to = ROOMS[gate.target];
  const cx = tr.toSide === 'left' ? Math.max(0, to.rows[0].length * 16 - 480) : 0;
  const cy = Math.max(0, Math.min(to.rows.length * 16 - 270, gate.ey * 16 - 130));
  const target = viewOf(to, cx, cy, v.t, 0, v.lit, v.corrupt);
  const sourceExit = room.exits.find((e) => ROOMS[e.target].zone === room.zone);
  if (v.mix < 0.998) {
    if (sourceExit) {
      const from = ROOMS[sourceExit.target];
      const srcX = sourceExit.side === 'left' ? Math.max(0, from.rows[0].length * 16 - 480) : 0;
      const srcY = Math.max(0, Math.min(from.rows.length * 16 - 270, sourceExit.ey * 16 - 130));
      const shift = tr.toSide === 'left' ? -1 : 1;
      base(c, viewOf(from, srcX + v.mix * 125 * shift, srcY, v.t, 0, v.lit, v.corrupt));
    } else base(c, v);
  }
  target.x -= (1 - v.mix) * (tr.toSide === 'left' ? -125 : 125);
  composite(c, v.mix, 0, (g) => base(g, target));
}

export function backdrop(c: C, v: View) {
  landscape(c, v);
  site(c, v);
}

// Paint a single shared panorama on the sliding seam. The two collision
// maps are then clipped and drawn side by side, followed by a single player.
export function passage(c: C, a: View, b: View, k: number) {
  if (
    adjoining(a, b) &&
    ((a.zone === 'arc' && b.zone === 'arc') ||
      (a.id === 'coast_start' && b.id === 'arc_span') ||
      (a.id === 'arc_span' && b.id === 'coast_start'))
  ) {
    const v = { ...a, x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), t: lerp(a.t, b.t, k) };
    v.id = a.id === 'coast_start' || b.id === 'coast_start' ? 'coast_start' : a.id;
    backdrop(c, v);
  } else if (adjoining(a, b) && ['coast_start', 'lab_gate', 'sky_gate'].includes(a.line)) {
    const x = lerp(a.x, b.x, k),
      y = lerp(a.y, b.y, k);
    if (k < 0.998) landscape(c, { ...a, x, y });
    composite(c, k, 1, (out) => landscape(out, { ...b, x, y }));
    site(c, { ...a, x, y });
  } else {
    if (k < 0.998) backdrop(c, a);
    composite(c, k, 1, (out) => backdrop(out, b));
  }
}

export function foreground(c: C, v: View) {
  const { t, x, id, zone, cy } = v;
  c.save();
  const to = ROOMS[id].transition?.to;
  let snow = 0.63 * ((zone === 'sky' ? 1 - v.mix : 0) + (to === 'sky' ? v.mix : 0));
  let rain = id === 'coast_stormwall' ? 0.92 : id === 'coast_cliff' ? 0.32 : 0;
  if (zone === 'arc') {
    snow = ramp(ENGINE_X + 42, DOME_X - 166, x + 240) * ramp(PORT_X - 202, DOME_X + 119, x + 240) * 0.96;
    rain = ramp(DOME_X + 155, PORT_X - 95, x + 240) * ramp(PORT_X + 540, PORT_X + 242, x + 240) * 0.83;
  }
  weather(c, v, rain, snow);
  const sparks = zone === 'hangar' ? 1 - v.mix : to === 'hangar' ? v.mix : id === 'arc_core' ? 1 : 0;
  if (sparks > 0) {
    c.save();
    c.globalAlpha = sparks;
    for (let i = 0; i < 18; i++) {
      const u = mod(382 * i - x * 1.17 + t * 8, 491) - 4;
      const y = 270 - mod(i * 57 + t * (13 + (i % 7)), 245);
      line(c, u, y, u + sin(i), y + 2, '#ffbb6485', 0.8);
    }
    c.restore();
  }
  // Cables and roof framing only enter the margins, keeping the play lane clear.
  if (zone === 'lab' || zone === 'tide' || zone === 'hangar' || zone === 'choir' || id === 'arc_core') {
    row(315, -x * 1.21, 316, (u) => {
      part(c, 'cables', u, -28 - cy * 0.024, 319, 54, 0.67);
      rect(c, u, -4, 17, 18, '#06101ee0');
      light(c, u + 9, 10, 6, zone === 'lab' ? '#83efff' : '#ffa555');
    });
  }
  if (zone === 'arc' && Math.abs(x + 240 - GATE_X) < 220) {
    const a = 1 - ramp(90, 218, Math.abs(x + 240 - GATE_X));
    glow(c, GATE_X - x, 193, 57, 5, v.lit ? '#7cffff' : '#ffdc85', a * 0.55);
  }
  c.restore();
}
export function anchors(c: C, v: View) {
  if (v.id === 'coast_start') {
    flag(c, 91, 224, 53, v.t);
    landingLamp(c, 355, 224, v.t, 0.84);
  }
  if (v.id === 'arc_span') {
    flag(c, 104, 224, 55, v.t);
  }
}
