import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { type Engine } from '../src/game/Engine';
import { TILE } from '../src/game/constants';
import { parseRows, T_ONEWAY, T_SOLID } from '../src/game/levels/levels';
import { viewOf } from '../src/game/render/stratos/view';
import { buildBands, drawTerrain } from '../src/game/render/stratos/terrain';
import { ART, bindArt, ready, type C } from '../src/game/render/stratos/art';
import { PlayState } from '../src/game/states/PlayState';
import { WorldState } from '../src/game/world/WorldState';
import { ROOMS } from '../src/game/world/world';

test('terrain strips match every collision cell including the post-warden variations', () => {
  for (const room of Object.values(ROOMS)) {
    for (const rows of [room.rows, room.corrupted]) {
      if (!rows) continue;
      const level = parseRows(rows),
        bands = buildBands(level);
      const grid = new Uint8Array(level.tiles.length);
      assert.equal(buildBands(level), bands);
      for (const b of bands) {
        assert.ok(b.w > 0 && b.w % TILE === 0);
        assert.ok(b.depth >= 0 && b.depth <= 4);
        for (let x = b.x; x < b.x + b.w; x += TILE) {
          const i = (b.y / TILE) * level.w + x / TILE;
          assert.equal(grid[i], 0, room.id);
          assert.equal(b.top, level.tiles[i - level.w] !== T_SOLID, room.id);
          assert.equal(b.bottom, level.tiles[i + level.w] !== T_SOLID, room.id);
          grid[i] = b.shelf ? T_ONEWAY : T_SOLID;
        }
      }
      assert.deepEqual(
        grid,
        level.tiles.map((t) => (t === T_ONEWAY || t === T_SOLID ? t : 0)),
        room.id,
      );
    }
  }
});

test('two near sheets and the entire game painter render all rooms without touching the simulation', async () => {
  const images = Object.fromEntries(
    await Promise.all(
      ART.map(async (name) => [name, await loadImage(readFileSync('public/stratos/' + name + '.webp'))] as const),
    ),
  );
  assert.equal(images.facades.width, 4 * 384);
  assert.equal(images.facades.height, 4 * 96 * 8);
  assert.equal(images.fittings.width, 4 * 384);
  assert.equal(images.fittings.height, 4 * (80 * 8 + 144 + 160));
  bindArt(images as unknown as Parameters<typeof bindArt>[0]);
  assert.equal(ready(), true);
  const c = createCanvas(480, 270).getContext('2d') as unknown as C;
  const noop = () => {};
  const engine = {
    world: new WorldState(),
    input: { down: () => false, pressed: () => false, lastDevice: 'keyboard' },
    settings: { shake: 0 },
    hasUiSurface: true,
    hasSave: () => false,
    persistWorld: noop,
    audio: { playSong: noop, sfx: noop, setMusicState: noop, playStinger: noop },
  } as unknown as Engine;
  try {
    for (const room of Object.values(ROOMS)) {
      for (const variant of [false, true]) {
        if (variant && !room.corrupted && room.zone !== 'haven') continue;
        engine.world = new WorldState();
        if (variant)
          for (const key of ['boss:warden', 'rescue:kanami', 'boss:arbiter', 'boss:guardian'])
            engine.world.flags.add(key);
        const state = new PlayState(engine, room.id, { kind: 'start' });
        state.time = variant ? 8 : 3;
        state.camX = Math.max(0, (state.level.w * TILE - 480) * 0.5);
        state.camY = Math.max(0, state.level.h * TILE - 270);
        state.mechanics.syncMoversToTime(true);
        state.mechanics.updateBeams(0);
        const tiles = state.level.tiles.slice(),
          save = JSON.stringify(engine.world.serialize());
        c.clearRect(0, 0, 480, 270);
        c.save();
        state.render(c);
        c.restore();
        assert.ok(c.getImageData(240, 135, 1, 1).data[3] > 0, room.id);
        assert.deepEqual(state.level.tiles, tiles, room.id);
        assert.equal(JSON.stringify(engine.world.serialize()), save, room.id);
      }
    }
    // During the vertical alignment of the ramp the camera sees past the last collision row.
    const pier = createCanvas(480, 364).getContext('2d') as unknown as C;
    for (const id of ['arc_span', 'arc_port']) {
      const room = ROOMS[id],
        l = parseRows(room.rows);
      const cx = id === 'arc_span' ? 0 : l.w * TILE - 480;
      pier.clearRect(0, 0, 480, 364);
      pier.save();
      pier.translate(-cx, -2);
      drawTerrain(pier, l, viewOf(room, cx, 2, 4.2, 0.5, false, false), room.transition?.to, 94);
      pier.restore();
      for (const x of [57, 195, 399]) {
        const data = pier.getImageData(x, 274, 1, 88).data;
        const shades = new Set<number>();
        for (let i = 0; i < data.length; i += 4) {
          assert.ok(data[i + 3] > 200, id);
          shades.add(data[i + 1]);
        }
        assert.ok(shades.size > 6, id);
      }
    }
  } finally {
    bindArt({});
  }
});
