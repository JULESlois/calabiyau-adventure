import assert from 'node:assert/strict';
import test from 'node:test';
import { walkArc } from '../scripts/walk-arc';
import { Engine } from '../src/game/Engine';
import { TILE } from '../src/game/constants';
import { LANDINGS } from '../src/game/states/TitleState';
import { PlayState } from '../src/game/states/PlayState';
import { ROOMS } from '../src/game/world/world';
import {
  ARC,
  DOME_RIM,
  PORT_DECK,
  GATE_BEAM,
  LAB_CANOPY,
  WIND_HUB,
  SHRINE_PILLARS,
  CORE_GALLERY,
  bayMiddle,
  bayWidth,
} from '../src/game/world/arc';
import { projection, startOf } from '../src/game/render/stratos/view';
import { parseWorldSave } from '../src/game/save';

const path = ['coast_start', ...ARC.map((a) => a.id), 'coast_walk'];
test('upper lighthouse exit, all four crystals, beacon and return use ordinary player physics', () => {
  const { rooms, world, stood } = walkArc();
  assert.deepEqual(rooms, path);
  assert.equal(world.abilities.size, 0);
  assert.equal([...world.crystals].filter((k) => k.startsWith('arc_')).length, 4);
  assert.equal(world.benchRoom, 'arc_gate');
  assert.ok(world.activatedBeacons.has('arc_gate'));
  assert.equal(parseWorldSave(world.serialize())?.benchRoom, 'arc_gate');
  for (const k of [
    'coast_start@128',
    'arc_gate@192',
    'arc_core@144',
    'arc_dome@160',
    'arc_port@208',
    'coast_walk@128',
  ])
    assert.ok(stood.has(k), k);
});
test('all arc rooms have a reverse path with no upgrades', () => {
  const { rooms, world } = walkArc(true);
  assert.deepEqual(rooms, [...path].reverse());
  assert.equal(world.abilities.size, 0);
});
test('landmark caps are continuous at every tile and match the projected deck at close range', () => {
  for (const [id, bays, tile] of [
    ['arc_gate', [GATE_BEAM], '#'],
    ['arc_core', [CORE_GALLERY], '='],
    ['arc_dome', DOME_RIM, '#'],
    ['arc_port', [PORT_DECK], '#'],
    ['lab_observation', [LAB_CANOPY], '='],
    ['sky_windworks', [WIND_HUB], '='],
    ['coast_shrine', SHRINE_PILLARS, '#'],
  ] as const) {
    for (const b of bays) {
      assert.equal(ROOMS[id].rows[b[2]].slice(b[0], b[1]), tile.repeat(b[1] - b[0]));
      const mid = startOf(id) + bayMiddle(b),
        width = bayWidth(b),
        deck = b[2] * TILE;
      for (let offset = -width / 2; offset < width / 2; offset += 3) {
        const camera = mid - 240 + offset;
        const p = projection(camera, mid, width, deck);
        assert.ok(p.ground);
        assert.equal(p.k, 1);
        assert.equal(p.x - width / 2, startOf(id) + b[0] * TILE - camera);
        assert.equal(p.y, deck);
      }
      assert.ok(projection(mid - 2200, mid, width, deck).k < 0.35);
    }
  }
});
test('tour starts on safe ground in every zone and does not write a regular save', () => {
  const noop = () => {};
  const engine = Object.assign(Object.create(Engine.prototype) as Engine, {
    input: { down: () => false, pressed: () => false },
    settings: { shake: 0 },
    audio: { playSong: noop, setMusicState: noop, playStinger: noop, sfx: noop },
  });
  const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let writes = 0;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      setItem() {
        writes++;
      },
      removeItem() {
        writes++;
      },
    },
  });
  try {
    for (const [room, col] of LANDINGS) {
      engine.state = null;
      engine.startTour(room, col);
      assert.ok(engine.touring);
      assert.equal(ROOMS[room].rows[14][col], '#');
      const current = engine.state as unknown as PlayState;
      assert.equal(current.roomId, room);
      assert.equal(current.player.y, 224);
      engine.persistWorld();
    }
    assert.equal(writes, 0);
    engine.persistWorld = () => {};
    engine.newGame();
    assert.equal(engine.touring, false);
  } finally {
    if (before) Object.defineProperty(globalThis, 'localStorage', before);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

test('touch jump and direction stay independent and do not repeat single presses', async () => {
  const { Input } = await import('../src/game/Input');
  const input = new Input();
  input.touch(2, ['right']);
  input.touch(6, ['jump', 'confirm']);
  assert.ok(input.pressed('jump') && input.down('right'));
  input.endFrame();
  input.touch(2);
  assert.ok(!input.down('right') && !input.pressed('jump') && input.down('jump'));
  input.touch(6);
  assert.ok(!input.down('confirm') && !input.down('jump'));
});
