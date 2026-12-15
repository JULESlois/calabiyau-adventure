import {
  type C,
  PI,
  arc,
  cos,
  cut,
  disk,
  glow,
  gradient,
  light,
  line,
  mod,
  part,
  poly,
  rect,
  row,
  sin,
  spin,
  wire,
} from './art';
import { type View, sky, night, sunset, tint } from './view';
import { birds, clouds, coastalTower, heavens, sea, skyline, sunlight, traffic } from './sky';
import { harbour, observatory, ring, turbine } from './landmarks';

const TAU = 2 * PI;
// A run of corroded pipework, with longitudinal speculars and couplings.
function pipes(c: C, x: number, y: number, w: number, h: number, col: string) {
  rect(c, x, y, w, h, gradient(c, x, y, w, 0, '#060f1e', col, '#345564', '#142133', '#050e21'));
  for (let j = 8; j < h; j += 49) {
    rect(c, x - 2, y + j, w + 4, 5, '#0f1d2d');
    rect(c, x - 2, y + j, w + 4, 0.8, col);
    rect(c, x - 1, y + j + 3, w + 2, 0.6, '#365061');
    rect(c, x + w * 0.53, y + j + 1, w * 0.3, 1.6, '#ffc87593');
  }
}
function coast(c: C, v: View) {
  const { id, x, t } = v;
  const dim = id === 'coast_stormwall' || id === 'coast_smuggler' || id === 'coast_underpier';
  const s = tint(sky.coast, night, dim ? 0.62 : id === 'coast_beacon' ? 0.46 : 0.09);
  const seaY = id === 'coast_cliff' ? 195 : 175;
  heavens(c, v, s, 0.5, 0, dim ? 0.25 : 0.95, 347);
  clouds(c, v, 62, 230, 123, 0.045, 0.53, 6);
  skyline(c, v, seaY + 8, 454, 0.109, 0.52);
  // The suspension bridge that the high route just left trails off to the west.

  if (id === 'coast_cliff' || id === 'coast_stormwall') {
    const tx = (id === 'coast_cliff' ? 444 : 288) - v.cx * 0.39;
    for (let i = 3; i >= 0; i--) {
      const l = tx + 124 * i;
      part(c, 'pylon', l - 33, 51 + 19 * i, 78, 139, 0.91 - i * 0.12);
      wire(c, l - 2, 114 + 7 * i, l + 119, 121 + 7 * i, 45, '#252841b0');
    }
  }
  if (id === 'coast_tideworks' || id === 'coast_underpier') {
    const tx = 287 - v.cx * 0.44;
    turbine(c, tx, 189 - v.y * 0.46, 123, t * 0.8, false);
    rect(c, 0, 0, 480, 270, '#1d26376b');
  }
  rect(c, 0, 0, 480, seaY, gradient(c, 0, seaY - 75, 0, 76, '#ffe5c400', '#e9b59245'));
  sea(c, v, seaY, dim ? '#506580' : '#d39375', '#102644', 347 - 25 * sin(x * 0.00079));
  traffic(c, v, 136, 0.84);
  birds(c, v, 202, 81);
  // Breakwaters, their silhouettes behind the playable grade.
  row(221, 31 - v.x * 0.32, 131, (u, i) => {
    const h = 27 + 26 * cos(i * 5);
    part(c, 'pylon', u - 25, seaY - h - 12, 56, 105, 0.89);
    part(c, 'girder', u, seaY + 6, 222, 9, 0.76);
    wire(c, u, seaY - h * 0.61, u + 221, seaY - 17, 48, '#27233d95', 0.8);
  });
  if (id === 'coast_walk' || id === 'coast_beacon' || id === 'coast_smuggler') {
    coastalTower(
      c,
      (id === 'coast_walk' ? 392 : 321) - v.cx * 0.61,
      201 - v.y * 0.15,
      id === 'coast_walk' ? 131 : 169,
      t,
      1,
    );
  }
  if (id === 'coast_underpier' || id === 'coast_smuggler' || id === 'coast_beacon' || id === 'coast_tideworks') {
    row(350, -x * 0.65, 220, (u) => {
      part(c, 'vault', u - 191, -62 - v.cy * 0.2, 382, 344, 0.94);
      if (id === 'coast_smuggler') part(c, 'skiff', u - 75, 147 + sin(t) * 1.5, 162, 42);
    });
  }
  rect(c, 0, 155, 480, 115, gradient(c, 0, 156, 0, 88, '#29183b00', '#1816308c'));
}
function tide(c: C, v: View) {
  const { id, t, x, y } = v;
  heavens(c, v, sky.tide, 0, 0, 0);
  const reservoir = id === 'tide_cistern' || id === 'tide_gallery';
  const vault = id === 'tide_reliquary' || id === 'tide_vault';
  const water = 196 + 27 * sin(x * 0.0031) - y * 0.11;
  row(177, -x * 0.17, 134, (u, i) => {
    const h = 150 + sin(i * 33) * 56;
    part(c, 'pylon', u - 72, water - h, 123, 250, 0.44);
    rect(c, u - 3, water - h + 14, 6, h, gradient(c, 0, water - h, 0, h, '#a6fcdd86', '#56d9ae08'));
  });
  row(341, 192 - x * 0.43, 169, (a, i) => {
    const b = 122 - y * 0.5 + cos(i * 56) * 46;
    for (let k = 0; k < 2; k++) {
      turbine(c, a, b + k * 256, reservoir ? 119 : vault ? 70 : 89, (i % 2 ? 1 : -1) * t * 0.86, v.lit);
    }
  });
  rect(c, 0, 0, 480, 270, gradient(c, 0, 0, 0, 270, '#06122799', '#06333b81', '#071526cf'));
  if (vault) {
    const u = 355 - v.cx * 0.51;
    observatory(c, u, 154, 254, t, false);
    glow(c, u, 132, 120, 130, '#78f8bd', 0.31);
  }
  sea(c, v, water, '#46a394', '#082032', 253);
  row(268, -x * 0.63, 158, (a, i) => {
    part(c, 'vault', a - 162, -39 - y * 0.24, 324, 367, 0.86);
    for (let j = 0; j < 3; j++) {
      const k = a - 106 + 10 * j;
      pipes(c, k, -47 - mod(y * 0.6, 47), 6 + j * 2, 394, '#769d9d');
      const drip = mod(t * (1.1 + j * 0.05) + i + j * 0.47, 1);
      const dy = 28 + drip * drip * (water - 28);
      line(c, k + 21, dy, k + 21, dy + 5 * drip, '#b5f9ed9e', 0.65);
    }
    const a1 = a + 27;
    poly(
      c,
      gradient(c, 0, 7, 0, 232, '#7fe2c532', '#538ac10a'),
      a1 + 28,
      0,
      a1 + 55,
      0,
      a1 - 32,
      221,
      a1 - 106,
      221,
    );
    light(c, a - 88, 37, 16, '#ff904f');
    if (reservoir || id === 'tide_sluice') {
      const xx = a + 44;
      for (let j = 0; j < 22; j++) {
        const b = mod(t * (82 + j * 7) + j * 23, 230);
        rect(c, xx + j * 0.68, b, 0.8, 4 + sin(j) * 3, '#b1ffe983');
      }
      glow(c, xx + 7, 135, 17, 142, '#61e3c2', 0.28);
    }
  });
  for (let j = 0; j < 16; j++) {
    const u = mod(j * 131.1 - x * 0.51 + sin(t * 0.83 + j) * 7, 487) - 3;
    const k = mod(-t * (5 + (j % 3)) + j * 63, 220) + 20;
    arc(c, u, k, 0.7 + (j % 4) * 0.46, '#b8ffead7', 0.48, 1.5, 5.2);
  }
  rect(c, 0, 175, 480, 95, gradient(c, 0, 175, 0, 88, '#12434b00', '#001525ac'));
}

export function suspensionCell(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  n: number,
  warm: boolean,
) {
  const cyan = warm ? '#ff7978' : '#5ff4ff';
  rect(
    c,
    x - w / 2,
    y,
    w,
    h,
    gradient(c, x - w / 2, 0, w, 0, '#0b263e', cyan + '99', '#132445', '#103251', cyan + '68', '#0a192b'),
  );
  rect(c, x - w * 0.35, y, w * 0.028, h, '#e5f6ffe6');
  rect(c, x + w * 0.23, y, w * 0.087, h, '#a5efff52');
  for (let i = 0; i < 12; i++) {
    const a = x + sin(i * 83 + n) * w * 0.38,
      b = y + mod(i * 19 - t * 6, h);
    rect(c, a, b, 1, 1.5, '#c5feff73');
  }
  c.save();
  c.translate(x, y + h * 0.51 + sin(t + n * 3) * 5);
  c.rotate(t * 0.21 + n);
  for (let j = 0; j < 3; j++) {
    c.rotate(TAU / 3);
    poly(c, cyan + 'ae', 0, -w * 0.42, w * 0.11, -3, -3, 3, -w * 0.09, -6);
    line(c, 0, -w * 0.42, -3, 3, '#f1fcffab', 0.5);
  }
  c.restore();
  // Keep the specimen, scan and bubbles inside the glass. The ribbed
  // casing is transparent in its centre and follows the same projection.
  const r = w * 0.72;
  const sy = (h * 13) / 118;
  cut(c, 'fittings', warm ? 384 : 0, 784 * 4, 384, 576, x - r, y - sy, r * 2, h + 2 * sy);
  const pulse = (1 + sin(t * 1.16 + n)) * 0.5;
  const v = y + 7 + pulse * (h - 14);
  rect(c, x - w * 0.43, v, w * 0.86, 0.68, cyan + '66');
  glow(c, x, v, w * 0.49, 5, cyan, 0.19);
  glow(c, x, y + h - 5, w * 0.53, 13, cyan, 0.27);
}
function lab(c: C, v: View) {
  const { id, x, t, y } = v;
  const warm = id === 'lab_quarantine' || id === 'lab_service';
  const cold = id === 'lab_coolant' || id === 'lab_matrix';
  const glass = id === 'lab_cells' || id === 'lab_quarantine';
  const col = warm ? '#ff7761' : cold ? '#80ffdf' : '#69cbff';
  heavens(c, v, tint(sky.lab, sky.hangar, warm ? 0.54 : 0), 0, 0, 0);
  skyline(c, v, 202 - y * 0.07, 500, 0.1, 0.58);
  for (let i = 0; i < 3; i++) {
    const w = 4 + i * 2;
    row(127, -x * 0.23 + i * 13, 12, (u) => rect(c, u, -6, w, 300, '#192846b0'));
  }
  if (!glass) {
    const u = 323 - v.cx * 0.52;
    if (id === 'lab_observation') {
      for (let i = 0; i < 4; i++) suspensionCell(c, 120 + i * 286 - v.cx * 0.67, 50, 81, 153, t, i, false);
    } else if (id === 'lab_lift') {
      part(c, 'hoist', u - 119, -82 - y * 0.43, 229, 560);
      for (let i = 0; i < 16; i++) rect(c, u + sin(i * 343) * 50, mod(-t * 66 + i * 21, 291), 0.8, 9, '#8ad9fc93');
    } else if (cold) {
      turbine(c, u, 154 - y * 0.38, 136, t * 1.4, true);
      if (y > 10) turbine(c, u, 457 - y * 0.38, 133, -t * 1.4, true);
    } else observatory(c, u, 146 - y * 0.28, 421, t, false);
  }
  rect(c, 0, 0, 480, 270, gradient(c, 0, 0, 0, 270, '#0916327a', '#14204361', '#070c24c7'));
  row(glass ? 142 : 308, 86 - x * 0.55, 129, (u, i) => {
    if (glass) {
      const h = i % 2 ? 139 : 113;
      suspensionCell(c, u, 129 - h * 0.5, 61, h, t, i, warm);
      for (const d of [-1, 1]) wire(c, u + d * 15, 122 - h * 0.5, u + d * 48, -20, 22, '#0f1731', 2);
    }
    for (const h of [16, 194]) {
      part(c, 'girder', u - 80, h, glass ? 144 : 309, 11, 0.76);
      rect(c, u + 28, h - 1, 39, 1.5, col + '95');
    }
    for (let j = 0; j < 2; j++) {
      const a = u - 72 + j * 8;
      pipes(c, a, -71 - mod(y * 0.6, 49), j ? 5 : 11, 452, '#718caa');
      for (let k = 0; k < 9; k++) rect(c, a + 1, 68 + k * 7, j ? 1 : 4, 1, k % 3 ? '#384a6b' : col);
    }
    light(c, u - 65, 44, 13, col);
    if (id === 'lab_resonance' || id === 'lab_maze' || id === 'lab_service') {
      for (let j = 0; j < 4; j++) {
        rect(c, u + 43, 52 + j * 32, 71, 28, '#0b1835d5');
        for (let k = 0; k < 11; k++)
          rect(c, u + 46 + k * 6, 57 + j * 32, 4, 17, (k + j) % 5 ? '#3150739c' : col + '88');
      }
    }
    const tx = u + 16;
    rect(c, tx, 32, 26, 3, col);
    poly(c, gradient(c, 0, 35, 0, 151, col + '33', col + '00'), tx, 35, tx + 26, 35, tx + 78, 197, tx - 62, 197);
  });
  glow(c, 230, 160, 247, 151, col, 0.11);
  rect(c, 0, 0, 480, 270, gradient(c, 0, 0, 0, 270, '#070e2964', '#061a2a13', '#07132970'));
}

function cathedralGlass(c: C, x: number, y: number, r: number, t: number) {
  c.save();
  c.translate(x, y);
  const size = (r * 80) / 67;
  cut(c, 'fittings', 192 * 4, 784 * 4, 640, 640, -size, -size, size * 2, size * 2);
  spin(c, 'collar', 0, 0, r * 0.59, t * 0.051);
  glow(c, 0, 0, r * 0.52, r * 0.52, '#ff9264', 0.54);
  disk(c, 0, 0, r * 0.167, '#622b49');
  arc(c, 0, 0, r * 0.172, '#ffcb85', 0.87);
  arc(c, 0, 0, r * 0.196, '#551f42', 1.54);
  for (let i = 0; i < 8; i++) {
    c.rotate(PI / 4);
    poly(c, i % 2 ? '#ee996a' : '#ffe7ad', 0, -r * 0.15, 1.64, -r * 0.066, 0, 0, -1.64, -r * 0.066);
  }
  light(c, 0, 0, r * 0.19, '#ffedaf');
  c.restore();
}
function lancet(c: C, u: number, y: number, w: number, h: number, col: string) {
  c.save();
  c.translate(u, y);
  c.beginPath();
  c.moveTo(-w, h);
  c.lineTo(-w, w * 1.6);
  c.quadraticCurveTo(-w, w * 0.66, 0, 0);
  c.quadraticCurveTo(w, w * 0.66, w, w * 1.6);
  c.lineTo(w, h);
  c.closePath();
  c.fillStyle = gradient(c, 0, 0, 0, h, col, '#49204d', '#181534');
  c.fill();
  c.strokeStyle = '#24142e';
  c.lineWidth = 4;
  c.stroke();
  c.strokeStyle = '#d7a06e92';
  c.lineWidth = 1;
  c.stroke();
  for (let k = -2; k <= 2; k++) rect(c, k * w * 0.32, w * 1.1, 0.9, h - w * 1.1, '#211b3ba1');
  for (let j = w * 1.3; j < h; j += 13) {
    line(c, -w, j, w, j, '#2816309c', 1);
    for (const sign of [-1, 1]) line(c, 0, j, sign * w, j + 14, '#392144ab', 0.76);
  }
  c.restore();
}
function choir(c: C, v: View) {
  const { id, x, y, t } = v;
  const organ = id === 'choir_organ' || id === 'choir_belfry';
  const crypt = id === 'choir_crypt' || id === 'choir_reliquary';
  heavens(c, v, sky.choir, 0.66, 0, 0);
  part(c, 'skyline', -65, -53, 605, 276, 0.31);
  const center = 238 + (v.id === 'choir_organ' ? 0 : 54) - v.cx * 0.14;
  row(124, center - x * 0.21, 80, (u, i) => {
    lancet(c, u, 17 + sin(i) * 16, 44, 270, i % 2 ? '#8b4d89' : '#5471ba');
    if (crypt || organ)
      for (let k = 0; k < 6; k++) {
        const h = 73 + Math.abs(k - 3) * 22 + 14 * cos(i * 13);
        pipes(c, u + k * 9 - 32, 218 - h, 9, h, '#ecc18d');
      }
  });
  if (!crypt) {
    const cy = 108 - v.cy * 0.29;
    cathedralGlass(c, center, cy, organ ? 92 : 76, t);
    if (id === 'choir_belfry') {
      part(c, 'vault', center - 186, 90 - y * 0.33, 372, 314);
      cathedralGlass(c, center, 398 - y * 0.37, 68, t);
    }
  }
  row(224, 27 - x * 0.62, 172, (u, i) => {
    if (!crypt && (Math.abs(u - 105 - center) < 86 || Math.abs(u + 105 - center) < 86)) return;
    part(c, 'vault', u - 137, -30, 274, 328, 0.87);
    for (let n = -1; n < 2; n++) pipes(c, u - 105 + n * 8, -36, 9, 342, '#9f7982');
    const py = 36 + 23 * mod(i * 5, 3);
    line(c, u - 69, 0, u - 69, py, '#140916', 1);
    disk(c, u - 69, py, 3, '#ffe2a7');
    light(c, u - 69, py, 19, '#ff975d');
    for (let j = 0; j < 3; j++) {
      const z = u + 10 + j * 24;
      poly(c, gradient(c, 0, 0, 0, 241, '#ffc8c431', '#ff9c5f00'), z + 6, 0, z + 26, 0, z - 73, 261, z - 141, 261);
    }
  });
  if (!crypt) {
    const r = organ ? 92 : 76;
    for (const d of [-1, 1]) {
      const u = center + d * (r + 15);
      for (let i = 0; i < 3; i++) pipes(c, u + d * i * 8, -9, 7 + i * 2, 310, '#c59384');
      for (let i = 0; i < 4; i++) {
        const a = u + d * 6,
          b = 44 + i * 49;
        rect(c, a - 8, b, 19, 4, '#321f37');
        rect(c, a - 8, b, 18, 1, '#dfae79');
        poly(c, '#d39669', a, b + 2, a + 3, b + 7, a, b + 12, a - 3, b + 7);
      }
      const a = center + d * r * 0.83;
      line(c, a, 0, a, 74, '#210f25', 0.9);
      glow(c, a, 78, 26, 32, '#ff9d6c', 0.57);
      disk(c, a, 78, 3.2, '#ffefb5');
    }
  }
  rect(c, 0, 0, 480, 270, gradient(c, 0, 0, 0, 248, '#180e2b3b', '#2c133736', '#210e2dde'));
  glow(c, center, 82, 151, 136, '#ee7586', crypt ? 0.1 : 0.24);
}

function stratosphere(c: C, v: View) {
  const { x, y, t, id } = v;
  const observatoryHall = id === 'sky_archive' || id === 'sky_orrery' || id === 'sky_gambit';
  const wing = id === 'sky_wing' || id === 'sky_peak';
  const s = observatoryHall ? night : tint(sky.sky, night, wing ? 0.31 : 0.06);
  heavens(c, v, s, 1, observatoryHall ? 0.93 : 0.48, observatoryHall ? 0.16 : 0.55);
  skyline(c, v, 189, 461, 0.08, 0.5);
  clouds(c, v, 105, 249, 118, 0.14, 0.84, 7);
  const u = 309 - v.cx * 0.28;
  const h = wing ? 204 : 163;
  if (observatoryHall) {
    observatory(c, u, 143, 365, t, false);
    for (let i = 0; i < 3; i++) {
      const a = t * 0.16 + i * 2;
      const a1 = u + cos(a) * 151,
        b1 = 132 + sin(a) * 47;
      disk(c, a1, b1, 5 - i, '#799acb');
      light(c, a1 - 2, b1, 8, '#9aeaff');
    }
  } else if (wing) {
    ring(c, u, h, 403, t, v.lit, true);
  } else {
    const radius = id === 'sky_gate' ? 187 : 113;
    part(c, 'pylon', u - 108, 19 - y * 0.08, 216, 421);
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate(u, 106 - y * 0.085);
      c.scale(1, 0.28);
      c.rotate(t * 0.06 + i * 2);
      spin(c, 'collar', 0, 0, radius * 2 - i * 45, t * 0.16);
      c.restore();
    }
    if (id === 'sky_belltower') turbine(c, u, 105 - y * 0.17, 92, t * 1.77, false);
    glow(c, u, 120, 103, 172, '#a9eaff', 0.27);
  }
  clouds(c, v, 138, 272, 146, 0.249, 0.87, 0);
  traffic(c, v, 122, 0.94);
  row(407, -x * 0.52, 149, (a) => {
    part(c, 'pylon', a - 41, 39 - y * 0.18, 95, 271, 0.88);
    wire(c, a, 104 - y * 0.18, a + 406, 95 - y * 0.18, 138, '#203356b1', 1);
    wire(c, a, 104 - y * 0.18, a + 406, 95 - y * 0.18, 122, '#1d314daa', 0.5);
    if (observatoryHall || id === 'sky_belltower') part(c, 'vault', a - 36, -28, 478, 335, 0.6);
  });
  rect(c, 0, 36, 480, 234, gradient(c, 0, 37, 0, 224, '#1e276500', '#42529024', '#122141bb'));
}
function hangar(c: C, v: View) {
  const { id, x, y, t } = v;
  const hot = id === 'hangar_reactor' || id === 'hangar_foundry';
  const open = id === 'hangar_catwalk' || id === 'hangar_assembly';
  heavens(c, v, sky.hangar, 0.57, 0, 0.92, 212);
  skyline(c, v, 198, 500, 0.093, 0.69);
  if (!hot) harbour(c, 331 - v.cx * 0.24, 174, 343, t, false);
  else
    for (let i = 0; i < 2; i++) {
      const a = 176 + i * 333 - v.cx * 0.43;
      turbine(c, a, 107 - y * 0.17, 127, -t * 0.73, false);
      glow(c, a, 103, 164, 134, '#fe5e2b', 0.52);
      for (let j = 0; j < 3; j++) {
        const u = a - 93 + 27 * j;
        rect(c, u, 9, 14, 217, gradient(c, u, 0, 14, 0, '#d73824aa', '#ffde79f6', '#ec532680'));
        glow(c, u + 8, 104, 28, 162, '#ff612e', 0.42);
      }
    }
  if (open) traffic(c, v, 129, 1);
  else {
    part(c, 'skiff', 65 - v.cx * 0.34, 81 + sin(t) * 3, 400, 104, 0.85);
    rect(c, 0, 0, 480, 270, '#3b142f68');
  }
  // Gantry cranes are suspended by two taut lines. Trolleys move with the hook.
  row(309, 23 - x * 0.54, 300, (a, i) => {
    const h = 32 - y * 0.12 + 11 * sin(i * 23);
    part(c, 'girder', a, h, 313, 19);
    const px = a + 154 + sin(t * 0.29 + i) * 73;
    const l = 39 + sin(t * 0.5 + i * 83) * 22;
    for (const d of [-5, 5]) rect(c, px + d, h + 14, 1, l, '#1a1323');
    part(c, 'freight', px - 19, h + 14 + l, 38, 26);
    rect(c, px - 12, h + 8, 24, 11, '#281c2c');
    rect(c, px - 11, h + 12, 21, 3, '#d87443');
    light(c, px, h + 9, 10, '#ffc75e');
    part(c, 'pier', a - 73, h + 15, 146, 296, 0.93);
    light(c, a, h + 24, 11, '#ff6539');
    if (!open) part(c, 'cables', a, -20, 312, 73);
  });
  row(161, -x * 0.81, 63, (a) => {
    rect(c, a, 165, 7, 105, '#211626');
    wire(c, a, 169, a + 161, 169, 38, '#201e31', 1);
    rect(c, a + 2, 163, 3, 5, '#ffe28a');
    glow(c, a + 3, 165, 13, 15, '#ef6434');
  });
  rect(c, 0, 0, 480, 270, gradient(c, 0, 0, 0, 246, '#1f132b4f', '#4b243331', '#220f27ce'));
}
function wheel(c: C, x: number, y: number, r: number, t: number) {
  for (const d of [-1, 1]) {
    line(c, x, y, x + d * r * 0.6, y + r * 1.42, '#3d2d4c', 5);
    line(c, x, y, x + d * r * 0.6, y + r * 1.42, '#ce835f', 0.7);
  }
  for (const k of [0.43, 0.96, 1]) arc(c, x, y, k * r, '#492a43', 2);
  arc(c, x, y, r * 0.98, '#ffd89c', 0.8);
  for (let i = 0; i < 18; i++) {
    const a = t * 0.059 + (TAU * i) / 18;
    const u = x + cos(a) * r,
      h = y + sin(a) * r;
    line(c, x, y, u, h, '#553049', 0.87);
    line(c, u, h, x + cos(a + 0.35) * r * 0.43, y + sin(a + 0.35) * r * 0.43, '#713551', 0.56);
    rect(c, u - 5, h, 10, 8, i % 2 ? '#962e52' : '#164c59');
    rect(c, u - 4, h + 1, 8, 3.2, '#ffe8a1');
    glow(c, u, h + 2, 7, 8, '#ffba61', 0.58);
  }
  disk(c, x, y, 8, '#502741');
  light(c, x, y, 13);
}
function haven(c: C, v: View) {
  const { t, x, id } = v;
  const dusk = id === 'haven_lane';
  heavens(c, v, tint(sunset, night, dusk ? 0.34 : 0.16), 0.41, 0.29, 0);
  clouds(c, v, 64, 242, 112, 0.068, 0.39, 10);
  sunlight(c, 106 - v.cx * 0.07, 111, t, 0.96, 19);
  skyline(c, v, 174, 337, 0.12, 0.39);
  sea(c, v, 169, '#f0a06c', '#204266', 115);
  if (id === 'haven_view') {
    harbour(c, 371 - v.cx * 0.21, 150, 189, t, false);
    birds(c, v, 163, 98);
  } else wheel(c, (dusk ? 351 : 231) - v.cx * 0.46, 103, dusk ? 82 : 68, t);
  // Tiled roofs with a paper lantern fringe on the sheltered boardwalk.
  row(149, -x * 0.43, 126, (u, i) => {
    const h = 159 + cos(i * 14) * 15 + (id === 'haven_view' ? 39 : 0);
    const stall = mod(i, 3);
    if (stall !== 1) {
      rect(c, u + 22, h - 32, 9, 32, '#382543');
      rect(c, u + 20, h - 33, 13, 3, '#55344b');
      for (let s = 0; s < 3; s++)
        glow(
          c,
          u + 23 + sin(t + s) * 3 + s * 4,
          h - 34 - s * 9 - 5 * sin(t + s),
          4 + s * 3,
          9,
          '#fff2db',
          0.25 - s * 0.06,
        );
    }
    cut(c, 'fittings', stall * 512, 640 * 4, 512, 576, u - 9, h - 38, 144, 144);
    for (const px of [u + 10, u + 115]) {
      light(c, px, h + 9, 9.8, '#ff9546', 0.53 + 0.14 * sin(t * 2.4 + i + px));
    }
  });
  row(198, -x * 0.79, 219, (u) => {
    const k = 44 + sin(x * 0.0008) * 7;
    rect(c, u - 2, k - 13, 4, 225, gradient(c, u - 2, 0, 4, 0, '#331b2e', '#673a36', '#281e36', '#ba6a42'));
    for (const dy of [-13, -3, 4, 76, 142, 160]) {
      rect(c, u - 3, k + dy, 6, 3, '#31172b');
      rect(c, u - 2.6, k + dy + 0.41, 5.2, 0.72, '#f2b263');
    }
    disk(c, u, k - 14, 2, '#b67146');
    wire(c, u, k, u + 198, k, 68, '#2c1b32', 0.93);
    for (let j = 0; j < 7; j++) {
      const a = (j + 0.5) / 7,
        px = u + a * 198,
        py = k + a * (1 - a) * 136;
      const tone = j % 3 ? '#ffad4e' : '#ff6e60';
      line(c, px, py, px, py + 5, '#542c47', 0.65);
      disk(c, px, py + 8, 3.9, tone);
      rect(c, px - 0.5, py + 12, 1, 3, tone);
      light(c, px, py + 8, 12, tone);
    }
  });
  rect(c, 0, 152, 480, 118, gradient(c, 0, 155, 0, 103, '#33173100', '#281632d1'));
}
export function district(c: C, v: View) {
  switch (v.zone) {
    case 'coast':
      return coast(c, v);
    case 'tide':
      return tide(c, v);
    case 'lab':
      return lab(c, v);
    case 'choir':
      return choir(c, v);
    case 'sky':
      return stratosphere(c, v);
    case 'hangar':
      return hangar(c, v);
    case 'haven':
      return haven(c, v);
  }
}
