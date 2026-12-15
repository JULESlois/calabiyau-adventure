import { TILE } from '../../constants';
import { LAB_CANOPY, WIND_HUB, PORT_DECK, SHRINE_PILLARS, bayMiddle, bayWidth } from '../../world/arc';
import { type C, arc, glow, gradient, light, line, part, poly, ramp, rect, sin, spin, wire } from './art';
import { type View, DOME_X, PORT_X, projection, startOf } from './view';
import { bridge, harbour, turbine } from './landmarks';
import { suspensionCell } from './districts';

const WIND_X = startOf('sky_windworks') + bayMiddle(WIND_HUB);
const SHRINE_MID = (bayMiddle(SHRINE_PILLARS[0]) + bayMiddle(SHRINE_PILLARS[1])) / 2;
export const SHRINE_X = startOf('coast_shrine') + SHRINE_MID;
export const LAB_X = startOf('lab_observation') + bayMiddle(LAB_CANOPY);

// The two prongs straddle the wafer altar. At close range each foot is replaced
// by an actual solid pillar. Cap highlights are drawn after the terrain pass.
function altar(c: C, t: number) {
  for (const b of SHRINE_PILLARS) {
    const u = bayMiddle(b) - SHRINE_MID,
      d = Math.sign(u);
    const p = u + d * 39;
    part(c, 'pylon', p - 34, -183, 71, 224);
    part(c, 'pier', p - 41, -8, 82, 151);
    line(c, p, -160, u, 0, '#361e35', 2.5);
    line(c, p, -160, u, 0, '#dac5a2', 0.8);
    for (let i = 0; i < 6; i++) {
      const y = -i * 19;
      poly(c, '#31293e', p - 12, y, p - 24, y - 7, p - 22, y - 14, p + 21, y - 14, p + 23, y - 7, p + 11, y);
      rect(c, p - 20, y - 13, 40, 1, '#edc089');
      rect(c, p - 14, y - 10, 28, 3, '#131f38');
      rect(c, p - 10, y - 10, 8, 1.7, '#66f5fd');
    }
    light(c, p, -156, 13, '#fcb668');
    wire(c, p, -113, u, -9, 38, '#36283b', 1);
    wire(c, p, -136, d * 21, -104, 41, '#322539', 0.8);
    rect(c, u - 7, 0, 14, 32, '#261c38');
    rect(c, u - 8, 0, 16, 2, '#a8ffff');
    rect(c, u - 1, 1, 2, 25, '#5acbdb');
    glow(c, u, -31, 6, 62, '#5ffbfa', 0.44);
  }
  arc(c, 0, -86, 62, '#28283a', 7);
  arc(c, 0, -86, 63, '#ffd19c', 1.1);
  spin(c, 'collar', 0, -86, 123, t * 0.08);
  glow(c, 0, -86, 84, 84, '#86fff8', 0.47);
  const y = -86 + sin(t * 1.3) * 4;
  poly(c, '#17485e', 0, y - 29, 15, y, 0, y + 29, -15, y);
  poly(c, '#d7fff6', 0, y - 26, 11, y, 0, y + 22, -11, y);
  poly(c, '#51ccea', 0, y - 26, 0, y + 22, -11, y);
  light(c, 0, y, 24, '#a6fffc');
  rect(c, -0.8, y, 1.6, -y + 26, gradient(c, 0, y, 0, -y, '#e3ffff', '#8ffef829'));
}
export function site(c: C, v: View) {
  const q = v.x + 240;
  c.save();
  c.imageSmoothingEnabled = true;
  if (v.line === 'coast_start' && q > DOME_X + 55 && q < PORT_X + 1460) {
    const p = projection(v.x, PORT_X, bayWidth(PORT_DECK), PORT_DECK[2] * TILE, 0.77);
    c.globalAlpha = ramp(DOME_X + 55, DOME_X + 238, q) * ramp(PORT_X + 1460, PORT_X + 965, q);
    harbour(c, p.x, p.y - v.y * p.k, 896 * p.k, v.t, !p.ground);
  }
  if (v.line === 'coast_start' && q > SHRINE_X - 1700 && q < SHRINE_X + 460) {
    const p = projection(v.x, SHRINE_X, 112, SHRINE_PILLARS[0][2] * TILE, 0.83);
    c.globalAlpha =
      ramp(SHRINE_X - 1700, SHRINE_X - 1190, q) * ramp(SHRINE_X + 460, SHRINE_X + 125, q) * (0.69 + 0.28 * p.k);
    c.translate(p.x, p.y - v.y * p.k);
    c.scale(p.k, p.k);
    altar(c, v.t);
  }
  if (v.line === 'lab_gate' && q > LAB_X - 1020 && q < LAB_X + 578) {
    const p = projection(v.x, LAB_X, bayWidth(LAB_CANOPY), LAB_CANOPY[2] * TILE, 0.72);
    c.globalAlpha = ramp(LAB_X - 1020, LAB_X - 630, q) * ramp(LAB_X + 578, LAB_X + 270, q);
    c.translate(p.x, p.y - v.y * p.k);
    c.scale(p.k, p.k);
    const w = bayWidth(LAB_CANOPY);
    for (const d of [-1, 1]) {
      line(c, d * (w / 2 - 6), 0, d * (w / 2 + 23), -193, '#0c1936', 2);
      line(c, d * (w / 2 - 4), 0, d * (w / 2 + 21), -193, '#adeaff92', 0.75);
    }
    c.globalAlpha *= 0.83;
    for (let i = -1; i <= 1; i++) suspensionCell(c, i * w * 0.32, 7, 48, 82, v.t, i, false);
    c.translate(-w / 2, 0);
    if (!p.ground) bridge(c, LAB_CANOPY, '#77edff', 'gallery', v.t);
  }
  if (v.line === 'sky_gate' && q > WIND_X - 1490 && q < WIND_X + 458) {
    const p = projection(v.x, WIND_X, bayWidth(WIND_HUB), WIND_HUB[2] * TILE, 1.17);
    c.globalAlpha =
      ramp(WIND_X - 1490, WIND_X - 780, q) * ramp(WIND_X + 458, WIND_X + 217, q) * (0.61 + 0.34 * p.k);
    c.translate(p.x, p.y - v.y * p.k);
    c.scale(p.k, p.k);
    part(c, 'pier', -70, 9, 140, 235);
    for (const d of [-1, 1]) {
      line(c, 0, 21, d * 92, 127, '#283c55', 13);
      line(c, 0, 21, d * 92, 127, '#adc2cf', 2);
      wire(c, d * 72, 29, d * 213, 44, 68, '#233b55', 1);
      wire(c, d * 72, 29, d * 213, 44, 58, '#526486', 0.6);
    }
    turbine(c, 0, 4, 84, v.t * 1.77, false);
    glow(c, 0, 0, 88, 88, '#97b7e4', 0.29);
    if (!p.ground) {
      c.translate(-bayWidth(WIND_HUB) / 2, 0);
      bridge(c, WIND_HUB, '#ffe3ac', 'gallery', v.t);
    }
  }
  c.restore();
}
export function siteCaps(c: C, v: View) {
  if (v.id === 'coast_shrine')
    for (const b of SHRINE_PILLARS) {
      const x = bayMiddle(b),
        y = b[2] * TILE;
      rect(c, x - 8, y, 16, 2, '#a8ffff');
      rect(c, x - 1, y + 4, 2, 22, '#5acbdb');
      light(c, x, y + 1, 10, '#86fff1');
    }
  if (v.id === 'sky_windworks') {
    c.save();
    c.translate(WIND_HUB[0] * TILE, WIND_HUB[2] * TILE);
    bridge(c, WIND_HUB, '#ffe3ac', 'gallery', v.t);
    c.restore();
  }
  if (v.id === 'lab_observation') {
    c.save();
    c.translate(LAB_CANOPY[0] * TILE, LAB_CANOPY[2] * TILE);
    bridge(c, LAB_CANOPY, '#77edff', 'gallery', v.t);
    c.restore();
  }
}
