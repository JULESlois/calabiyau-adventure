import { Engine, type GameState } from '../src/game/Engine';
import { DT } from '../src/game/constants';
import { type Action } from '../src/game/Input';
import { PlayState } from '../src/game/states/PlayState';
import { WorldState } from '../src/game/world/WorldState';

const jumpAt: Record<string, number[]> = {
  coast_start: [386, 466, 546],
  arc_span: [194, 290],
  arc_gate: [270],
  arc_core: [82, 162, 226],
  arc_dome: [190, 270, 322],
  arc_port: [169, 228, 287, 370],
};
const reverseAt: Record<string, number[]> = {
  coast_walk: [290, 226, 162],
  arc_port: [788],
  arc_dome: [640, 560],
  arc_gate: [624],
};
const noop = () => {};
export function walkArc(reverse = false, capture?: (state: GameState, tick: number) => void) {
  const world = new WorldState();
  world.flags.add('story:opening');
  world.flags.add('tutorial:start');
  const held = new Set<Action>(),
    pressed = new Set<Action>();
  const input = {
    pressed: (k: Action) => pressed.has(k),
    down: (k: Action) => held.has(k),
    lastDevice: 'keyboard',
  };
  const engine = Object.assign(Object.create(Engine.prototype) as Engine, {
    world,
    input,
    settings: { shake: 0 },
    persistWorld: noop,
    audio: { playSong: noop, playStinger: noop, sfx: noop, setMusicState: noop },
  });
  if (reverse)
    engine.startRoom('coast_walk', { kind: 'door', fromRoom: 'coast_cliff', fromSide: 'left', ex: 22, ey: 13 });
  else engine.startRoom('coast_start', { kind: 'start' });
  const rooms: string[] = [];
  let last = '',
    j = 0,
    hold = 0,
    rested = false,
    pause = 0,
    done = 0;
  const stood = new Set<string>();
  for (let frame = 0; frame < 4400; frame++) {
    const state: GameState = engine.state!;
    held.clear();
    pressed.clear();
    if (state instanceof PlayState) {
      const id = state.roomId,
        p = state.player,
        x = p.x;
      if (id !== last) {
        last = id;
        j = 0;
        rooms.push(id);
        if (reverse) state.enemies.length = 0;
        pause = rooms.length === 1 ? 36 : 0;
      }
      if (p.onGround) stood.add(id + '@' + p.y);
      if (id === (reverse ? 'coast_start' : 'coast_walk')) {
        if (++done > 42) return { rooms, world, stood };
      } else if (pause > 0) pause--;
      else {
        held.add(reverse ? 'left' : 'right');
        const trigger = (reverse ? reverseAt : jumpAt)[id]?.[j];
        if (trigger !== undefined && (reverse ? x <= trigger : x >= trigger) && p.onGround) {
          j++;
          pressed.add('jump');
          hold = 18;
        }
        if (!reverse) {
          if (
            (id === 'arc_span' && x > 490 && x < 649) ||
            (id === 'arc_core' && x > 200 && x < 599) ||
            (id === 'arc_port' && x > 459 && x < 600) ||
            (id === 'arc_dome' && x > 621 && x < 731)
          )
            held.add('shoot');
          if (id === 'arc_gate' && !rested && x >= 449) {
            held.clear();
            pressed.add('interact');
            rested = true;
            pause = 62;
          }
        }
        if (hold > 0) {
          held.add('jump');
          hold--;
        }
      }
    }
    state.update(DT);
    capture?.(engine.state!, frame);
  }
  const s = engine.state as PlayState;
  throw new Error(
    rooms.join('>') + ' stalled at ' + s.player?.x + ' / ' + s.player?.y + ' ' + s.overlay + ' ' + [...stood],
  );
}
