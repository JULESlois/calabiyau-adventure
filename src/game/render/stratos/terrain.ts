import { T_SOLID, T_ONEWAY, type ParsedRows } from '../../levels/levels';
import { ROOMS, type ZoneId } from '../../world/world';
import { TILE } from '../../constants';
import { type View } from './view';
import { type C, color, light, rect, part } from './art';
import { veneer, brace, scenery, lowerFrame, plaque } from './dressing';
import { siteCaps } from './sites';
import { arcDeck } from './landmarks';

export type Metal = readonly [string, string, string, string, string];
// Upper edge, body, shadow, status lamp, reflected sky.
const finish: Record<ZoneId, Metal> = {
  arc: ['#fff6d9', '#496789', '#0c1929', '#ffbf58', '#c8e9ff'],
  coast: ['#ffe0a2', '#695168', '#201b30', '#ffae4c', '#f8af83'],
  tide: ['#affaea', '#315662', '#0c1e2a', '#79ffe3', '#88cbc1'],
  choir: ['#ffdfac', '#6a4861', '#22132c', '#ffc06b', '#eaa171'],
  lab: ['#cff7ff', '#415275', '#0c112b', '#6aeeff', '#899ad6'],
  sky: ['#fff7dc', '#66799d', '#172339', '#90edff', '#e0d5ff'],
  hangar: ['#ffe5b7', '#614052', '#23192c', '#ff763f', '#e8946b'],
  haven: ['#ffdaa4', '#875337', '#311b29', '#ffab5c', '#ffc282'],
};
export interface Band {
  depth: number;
  x: number;
  y: number;
  w: number;
  shelf: boolean;
  top: boolean;
  bottom: boolean;
}
const contours = new WeakMap<ParsedRows, Band[]>();
// Merge adjacent tiles with identical exposed faces. Wall tops, cables, caps,
// deck shadows and handrails now all start/end at physical tile boundaries.
export function buildBands(level: ParsedRows) {
  let found = contours.get(level);
  if (found) return found;
  const bands: Band[] = [];
  const { tiles, w, h } = level;
  for (let r = 0; r < h; r++) {
    let prev: Band | undefined;
    for (let i = 0; i < w; i++) {
      const index = r * w + i,
        k = tiles[index];
      if (k !== T_SOLID && k !== T_ONEWAY) {
        prev = undefined;
        continue;
      }
      const shelf = k === T_ONEWAY,
        top = r === 0 || tiles[index - w] !== T_SOLID,
        bottom = tiles[index + w] !== T_SOLID;
      let depth = 0;
      if (!shelf) while (depth < r && tiles[index - (depth + 1) * w] === T_SOLID) depth++;
      if (depth > 2) depth = 3 + ((depth - 3) % 2);
      if (prev && prev.depth === depth && prev.shelf === shelf && prev.top === top && prev.bottom === bottom) {
        prev.w += TILE;
        continue;
      }
      prev = { depth, x: i * TILE, y: r * TILE, w: TILE, shelf, top, bottom };
      bands.push(prev);
    }
  }
  contours.set(level, bands);
  return bands;
}

export function drawTerrain(c: C, l: ParsedRows, v: View, to?: ZoneId, exposedDepth = 0) {
  const face = (ctx: C, b: Band, surface: ZoneId, paint: Metal) => veneer(ctx, b, surface, paint, v);
  const z = v.zone;
  const passage = ROOMS[v.id].transition;
  const seamX = Math.floor(l.w / 2) * TILE;
  const seamY = Math.floor(l.h / 2) * TILE;
  const material = (b: Band) => {
    if (!passage || z === 'arc') return z;
    const onTarget =
      passage.toSide === 'down'
        ? b.y >= seamY
        : passage.toSide === 'left'
          ? b.x + b.w / 2 < seamX
          : b.x + b.w / 2 >= seamX;
    return onTarget ? passage.to : z;
  };
  let m = finish[z];
  if (to) m = finish[v.zone].map((a, i) => color(a, finish[to][i], v.mix)) as unknown as Metal;
  if (v.corrupt) m = ['#fec6ff', '#6a347e', '#211333', '#ff66a6', '#be9cf7'];
  const bands = buildBands(l);
  const inFrame = (b: Band) =>
    b.x <= v.cx + 510 &&
    b.x + b.w > v.cx - 35 &&
    b.y >= v.cy - 138 &&
    b.y < v.cy + 313 + Math.max(0, exposedDepth);
  c.save();
  c.imageSmoothingEnabled = true;
  for (const b of bands)
    if (inFrame(b)) {
      const surface = material(b);
      if (b.shelf || b.bottom) brace(c, b, m, surface, l);
      scenery(c, v, l, b, surface);
    }
  // The upper route raises the camera across a 94 px change of grade.
  // Extend only the existing abutments, never a pit or a shelf.
  let faces = bands;
  if (exposedDepth > 0.01 && (v.id === 'arc_span' || v.id === 'arc_port')) {
    faces = bands.slice();
    for (const b of bands) {
      if (b.shelf || b.y + TILE !== l.h * TILE) continue;
      for (let step = 1; step <= Math.ceil(exposedDepth / TILE); step++) {
        const depth = b.depth + step;
        faces.push({
          ...b,
          y: b.y + TILE * step,
          depth: depth < 3 ? depth : 3 + ((depth - 3) % 2),
          top: false,
          bottom: false,
        });
      }
    }
  }
  for (const b of faces)
    if (inFrame(b)) {
      // Break the masonry into a fixed stone abutment and metal span.
      // Its join stays put even when the player doubles back.
      if (v.zone === 'arc' && to === 'coast' && !b.shelf && b.y >= 224) {
        const east = v.id === 'arc_port';
        const seam = east ? l.w * 16 - 144 : 144;
        const cut = Math.min(b.w, Math.max(0, seam - b.x));
        if (cut > 0) face(c, { ...b, w: cut }, east ? 'arc' : 'coast', m);
        if (cut < b.w) face(c, { ...b, x: b.x + cut, w: b.w - cut }, east ? 'coast' : 'arc', m);
      } else if (
        passage &&
        z !== 'arc' &&
        passage.toSide !== 'down' &&
        !b.shelf &&
        b.x < seamX &&
        b.x + b.w > seamX
      ) {
        // The seam is part of the building. The light blends with movement,
        // while neither half changes material as the player crosses the midpoint.
        const left = { ...b, w: seamX - b.x },
          right = { ...b, x: seamX, w: b.x + b.w - seamX };
        face(c, left, material(left), m);
        face(c, right, material(right), m);
        rect(c, seamX - 1, b.y, 2, 16, m[2]);
        if (b.top) light(c, seamX, b.y + 2, 4, m[3]);
      } else face(c, b, material(b), m);
    }
  if (v.id === 'coast_start') part(c, 'freight', 50, 207, 24, 17);
  if (v.id === 'arc_span') part(c, 'freight', 754, 202, 37, 22);
  siteCaps(c, v);
  if (v.zone === 'arc') arcDeck(c, v.id, v.t, v.lit);
  lowerFrame(c, v, l, bands);
  if (v.id === 'coast_start') plaque(c, l.w * 16 - 40, 108, 1);
  if (v.id === 'coast_walk') plaque(c, 40, 108, -1);
  c.restore();
}
