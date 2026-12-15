import type { RoomDef } from './world';
import { TILE } from '../constants';

// The ring's lower chord, observatory terraces and port deck share one drawing
// and collision plan. Each [from, to) interval is measured in 16 px bays.
export type Bay = readonly [number, number, number];
// Original landmarks use the very same grid coordinates as their playable caps.
export const SHRINE_PILLARS: Bay[] = [
  [17, 18, 12],
  [23, 24, 12],
];
export const WIND_HUB: Bay = [27, 34, 6];
export const LAB_CANOPY: Bay = [23, 35, 8];
export const GATE_BEAM: Bay = [18, 38, 12];
export const DOME_RIM: Bay[] = [
  [13, 18, 12],
  [18, 34, 10],
  [34, 39, 12],
];
export const PORT_DECK: Bay = [16, 44, 13];
export const CORE_GALLERY: Bay = [15, 29, 9];
export const ARC = [
  { id: 'arc_span', name: '天穹 · 迎风引桥', width: 52 },
  { id: 'arc_gate', name: '环门 · 下弦桥', width: 56 },
  { id: 'arc_core', name: '云下 · 轮机室', width: 44 },
  { id: 'arc_dome', name: '星落 · 穹顶观测台', width: 52 },
  { id: 'arc_port', name: '落日 · 系泊港', width: 60 },
] as const;
export const ARC_START = ARC[0].id;
export const ARC_END = ARC[ARC.length - 1].id;
export const bayMiddle = (b: Bay) => ((b[0] + b[1]) * TILE) / 2;
export const bayWidth = (b: Bay) => (b[1] - b[0]) * TILE;

export function buildArc(): RoomDef[] {
  return ARC.map(({ id, name, width }, i) => {
    const g = Array.from({ length: 17 }, () => Array<string>(width).fill('.'));
    const span = ([left, right, row]: Bay, char = '=', depth = 1) => {
      for (let y = row; y < row + depth; y++) g[y].fill(char, left, right);
    };
    const put = (x: number, row: number, mark: string) => {
      g[row][x] = mark;
    };
    span([0, width, 14], '#', 3);
    switch (id) {
      case 'arc_span':
        span([13, 19, 12]);
        span([19, 27, 10]);
        span([27, 33, 12]);
        put(23, 9, '*');
        put(36, 13, '1');
        put(45, 13, 'h');
        break;
      case 'arc_gate': {
        const [l, r, h] = GATE_BEAM;
        span([l, r, 14], '.', 3);
        span(GATE_BEAM, '#');
        for (const x of [l, r - 1]) span([x, x + 1, h + 1], '#', 16 - h);
        put(28, h - 1, 'T');
        break;
      }
      case 'arc_core':
        span(CORE_GALLERY);
        span([6, 11, 12]);
        span([11, 15, 10]);
        span([29, 33, 10]);
        span([33, 38, 12]);
        put(22, 8, '*');
        put(20, 13, '1');
        put(33, 8, '2');
        put(39, 13, 'h');
        break;
      case 'arc_dome':
        for (const tier of DOME_RIM) span(tier, '#', 14 - tier[2]);
        span([21, 31, 8]);
        put(26, 7, '*');
        put(44, 13, '1');
        put(47, 13, 'e');
        break;
      case 'arc_port':
        // The 16 px abutments give the player a full stride before each stair.
        span([12, PORT_DECK[0], 13], '#');
        span(PORT_DECK, '#');
        span([PORT_DECK[1], 48, 13], '#');
        span([13, 19, 11]);
        span([19, 24, 9]);
        span([24, 36, 8]);
        span([36, 41, 9]);
        span([41, 47, 11]);
        put(30, 7, '*');
        put(33, 12, '1');
        put(49, 13, 'h');
        break;
    }
    const first = id === ARC_START;
    const last = id === ARC_END;
    return {
      id,
      name,
      zone: 'arc',
      mapX: 1 + i,
      mapY: 1,
      rows: g.map((row) => row.join('')),
      transition: first ? { to: 'coast', toSide: 'left' } : last ? { to: 'coast', toSide: 'right' } : undefined,
      exits: [
        {
          side: 'left',
          from: 11,
          to: 13,
          target: first ? 'coast_start' : ARC[i - 1].id,
          ex: first ? 46 : ARC[i - 1].width - 4,
          ey: first ? 7 : 13,
        },
        { side: 'right', from: 11, to: 13, target: last ? 'coast_walk' : ARC[i + 1].id, ex: 3, ey: last ? 7 : 13 },
      ],
    };
  });
}
