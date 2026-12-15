import { TILE, VIEW_W } from '../../constants';
import { type RoomDef, type ZoneId, ROOMS } from '../../world/world';
import { ARC, GATE_BEAM, DOME_RIM, PORT_DECK, bayMiddle } from '../../world/arc';
import { ramp, lerp, color } from './art';

export type Sky = readonly [string, string, string, string, string];
export const sky: Record<ZoneId, Sky> = {
  coast: ['#313863', '#b67277', '#ffe09c', '#ffb563', '#755972'],
  tide: ['#041424', '#0b4256', '#489d96', '#8afcdd', '#12424e'],
  lab: ['#060f29', '#20497d', '#85e7fc', '#51dfff', '#1c3168'],
  choir: ['#170f32', '#502d6b', '#f49586', '#ffc585', '#5e284a'],
  sky: ['#101e4a', '#3d76a8', '#e9c9ee', '#ffcf90', '#7489b5'],
  hangar: ['#271e40', '#a94542', '#ffac51', '#ff7737', '#8e495b'],
  haven: ['#273563', '#b25870', '#ffc980', '#ff975b', '#b64b56'],
  arc: ['#193965', '#78b0d4', '#ffe8bb', '#ffe0a4', '#7895c1'],
};
export const night: Sky = ['#040e25', '#14375e', '#929fc8', '#79ebff', '#28507f'];
export const sunset: Sky = ['#292247', '#ad595f', '#ffb47e', '#ffab64', '#7e496c'];
export const machine: Sky = ['#050d1c', '#164761', '#79b4bb', '#4ddced', '#0c3a57'];
export function tint(a: Sky, b: Sky, k: number): Sky {
  return a.map((v, i) => color(v, b[i], k)) as unknown as Sky;
}
const tracks = [
  [
    'coast_start',
    ...ARC.map((a) => a.id),
    'coast_walk',
    'coast_cliff',
    'coast_shrine',
    'coast_underpier',
    'coast_tideworks',
  ],
  ['coast_smuggler', 'coast_stormwall', 'coast_beacon'],
  ['haven_view', 'haven_lane', 'haven_gate'],
  ['tide_entry', 'tide_cistern', 'tide_pumps', 'tide_sluice', 'tide_gallery', 'tide_vault'],
  [
    'lab_gate',
    'lab_observation',
    'lab_cells',
    'lab_resonance',
    'lab_maze',
    'lab_coolant',
    'lab_quarantine',
    'lab_matrix',
  ],
  ['choir_nave', 'choir_crypt', 'choir_belfry'],
  ['choir_ambulatory', 'choir_scriptorium', 'choir_organ'],
  ['sky_gate', 'sky_corridor', 'sky_windworks', 'sky_wing', 'sky_orrery', 'sky_peak'],
  ['sky_archive', 'sky_belltower', 'sky_gambit'],
  ['hangar_assembly', 'hangar_gate', 'hangar_boss'],
  ['hangar_foundry', 'hangar_catwalk', 'hangar_hold'],
];
const track = new Map<string, { line: string; x: number }>();
tracks.forEach((path) => {
  const line = path[0];
  let x = 0;
  for (const id of path) {
    track.set(id, { line, x });
    x += ROOMS[id].rows[0].length * TILE;
  }
});
export const startOf = (id: string) => track.get(id)!.x;
export const GATE_X = startOf('arc_gate') + bayMiddle(GATE_BEAM);
export const DOME_X = startOf('arc_dome') + bayMiddle(DOME_RIM[1]);
export const PORT_X = startOf('arc_port') + bayMiddle(PORT_DECK);
export const ENGINE_X = startOf('arc_core') + (ROOMS.arc_core.rows[0].length * TILE) / 2;
export const COAST_X = startOf('coast_walk');

export interface View {
  id: string;
  zone: ZoneId;
  line: string;
  x: number;
  y: number;
  cx: number;
  cy: number;
  t: number;
  mix: number;
  lit: boolean;
  corrupt: boolean;
}
export function viewOf(
  room: RoomDef,
  cx: number,
  cy: number,
  t: number,
  mix: number,
  lit: boolean,
  corrupt: boolean,
): View {
  const path = track.get(room.id);
  return {
    id: room.id,
    zone: room.zone,
    line: path?.line ?? '',
    x: (path?.x ?? room.mapX * 480) + cx,
    y: cy,
    cx,
    cy,
    t,
    mix,
    lit,
    corrupt,
  };
}
export function adjoining(a: View, b: View) {
  return a.line !== '' && a.line === b.line && Math.abs(Math.abs(a.x - b.x) - VIEW_W) < 2.5;
}

// Each landmark is projected from a fixed chainage. Its final bay width is set by
// the actual collision grid. Once the chord reaches the viewport, parallax is 1:1.
export function projection(cam: number, origin: number, span: number, y: number, depth = 1) {
  const d = origin - cam - 240;
  const dist = Math.abs(d);
  const lock = 240 + span / 2;
  const far = ramp(lock, lock + 465 * depth, dist);
  const k = 1 / (1 + (Math.max(0, dist - lock) / (500 * depth)) ** 1.25);
  const x = dist <= lock ? 240 + d : 240 + Math.sign(d) * lerp(lock, 79 + 39 * k, far);
  return { x, y: lerp(158, y, k), k, d, ground: dist <= lock };
}
export function routeSky(x: number): Sky {
  const q = x + 240;
  let s = tint(sky.coast, sky.arc, 0.55 + 0.45 * ramp(170, 930, q));
  s = tint(s, machine, ramp(GATE_X + 110, ENGINE_X - 65, q));
  s = tint(s, night, ramp(ENGINE_X + 30, DOME_X - 210, q));
  s = tint(s, sunset, ramp(DOME_X + 138, PORT_X - 150, q));
  return tint(s, sky.coast, ramp(PORT_X + 120, COAST_X + 190, q));
}
