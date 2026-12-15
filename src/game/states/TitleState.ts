import { drawChar, type CharPose } from '../render/sprites';
import type { Engine, GameState } from '../Engine';
import { type C, arc, flag, glow, gradient, light, line, part, poly, rect, sin } from '../render/stratos/art';
import { viewOf } from '../render/stratos/view';
import { backdrop } from '../render/stratos/scene';
import { ROOMS, ZONES } from '../world/world';

const SERIF = '"Noto Serif CJK SC","Songti SC",SimSun,serif';
const SANS = '"Microsoft YaHei","Noto Sans CJK SC",sans-serif';
type Menu = 'main' | 'confirmNew' | 'tour';

// Safe landings in the real map. The tour uses a throwaway WorldState.
export const LANDINGS = [
  ['arc_span', 4],
  ['coast_start', 9],
  ['tide_entry', 8],
  ['lab_observation', 4],
  ['choir_nave', 9],
  ['sky_corridor', 12],
  ['hangar_assembly', 4],
  ['haven_lane', 24],
] as const;

export class TitleState implements GameState {
  private menu: Menu = 'main';
  private sel = 0;
  private time = 0;
  private hasSave = false;

  constructor(private engine: Engine) {}
  enter() {
    this.engine.audio.playSong('title');
    this.menu = 'main';
    this.sel = 0;
    this.hasSave = this.engine.hasSave();
  }
  private items() {
    if (this.menu === 'tour') return LANDINGS.map(([id]) => ZONES[ROOMS[id].zone].name);
    if (this.menu === 'confirmNew') return ['重新开始', '取消'];
    return this.hasSave ? ['继续冒险', '区域漫游', '新的冒险'] : ['开始冒险', '区域漫游'];
  }
  private choose() {
    this.engine.audio.sfx('pickup');
    if (this.menu === 'tour') {
      const [room, col] = LANDINGS[this.sel];
      this.engine.startTour(room, col);
      return;
    }
    if (this.menu === 'confirmNew') {
      if (this.sel === 0) this.engine.newGame();
      else this.back();
      return;
    }
    if (this.sel === 0) {
      if (this.hasSave) this.engine.continueGame();
      else this.engine.newGame();
    } else if (this.sel === 1) {
      this.menu = 'tour';
      this.sel = 0;
    } else {
      this.menu = 'confirmNew';
      this.sel = 1;
    }
  }
  private back() {
    this.sel = this.menu === 'tour' ? 1 : 0;
    this.menu = 'main';
  }
  private rowY(i: number) {
    return this.menu === 'tour' ? 61 + i * 21 : 149 + i * 24;
  }
  pointer(x: number, y: number, activate: boolean) {
    if (this.menu === 'tour' && x >= 22 && x <= 154 && y >= 15 && y <= 42) {
      if (activate) this.back();
      return true;
    }
    if (x < 23 || x > 180) return false;
    const i = this.items().findIndex((_, i) => Math.abs(this.rowY(i) - y) < 10.5);
    if (i < 0) return false;
    this.sel = i;
    if (activate) this.choose();
    return true;
  }
  update(dt: number) {
    this.time += dt;
    const input = this.engine.input;
    if (input.pressed('up') || input.pressed('down')) {
      const n = this.items().length;
      this.sel = (this.sel + n + (input.pressed('up') ? -1 : 1)) % n;
      this.engine.audio.sfx('ui');
    }
    if (input.pressed('confirm') || input.pressed('shoot')) this.choose();
    else if (this.menu !== 'main' && (input.pressed('pause') || input.pressed('skill'))) {
      this.back();
      this.engine.audio.sfx('ui');
    }
  }
  render(c: C) {
    const t = this.time,
      tour = this.menu === 'tour';
    const id = tour ? LANDINGS[this.sel][0] : 'coast_start';
    const r = ROOMS[id];
    const cam = tour ? Math.max(0, (r.rows[0].length * 16 - 480) * 0.32) : 148 + sin(t * 0.14) * 13;
    const v = viewOf(r, cam, 0, t, 0, false, false);
    c.save();
    c.imageSmoothingEnabled = true;
    backdrop(c, v);
    rect(c, 0, 0, 480, 270, gradient(c, 0, 0, 303, 0, '#060d1afc', '#0a1425f4', '#0d1b30b9', '#18244100'));
    rect(c, 0, 173, 480, 97, gradient(c, 0, 173, 0, 96, '#030c2000', '#071123d9'));
    if (!tour) {
      part(c, 'pier', 348, 222, 125, 186);
      part(c, 'girder', 254, 240, 278, 30);
      part(c, 'causeway', 248, 222, 270, 49);
      part(c, 'rail', 381, 193, 89, 31);
      part(c, 'freight', 430, 194, 45, 30);
      flag(c, 426, 222, 78, t);
      rect(c, 248, 222, 234, 1.2, '#ffda90');
      glow(c, 282, 222, 39, 6, '#ffc576', 0.47);
      c.imageSmoothingEnabled = false;
      const pose: CharPose = {
        runPhase: 0,
        moving: false,
        moveSpeed: 0,
        airborne: false,
        vy: 0,
        takeoff: 0,
        landing: 0,
        turning: 0,
        paper: false,
        stringMode: 'normal',
        meleeT: 0,
        meleeStep: 0,
        shootFlash: 0,
        hurtFlash: false,
        time: t,
      };
      c.save();
      c.translate(293, 222);
      c.scale(1.57, 1.57);
      drawChar(c, 'kanami', 36, 0, -1, { ...pose, time: t + 1.3 });
      drawChar(c, 'michele', 0, 0, -1, pose);
      c.restore();
    }
    c.restore();
    if (!this.engine.hasUiSurface) this.renderUi(c);
  }
  renderUi(c: C) {
    const t = this.time,
      tour = this.menu === 'tour';
    const gold = '#ffda91',
      ivory = '#fff5df';
    c.save();
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    const text = (s: string, x: number, y: number, size: number, col: string, serif = false, bold = false) => {
      c.font = (bold ? 'bold ' : '') + size + 'px ' + (serif ? SERIF : SANS);
      c.fillStyle = col;
      c.fillText(s, x, y);
    };
    if (tour) {
      text('‹   区域漫游', 32, 28, 13, ivory, true, true);
      line(c, 33, 44, 142, 44, '#fed99f57', 0.5);
      text('自由试玩  ·  不写入存档', 34, 241, 7.8, '#ffd39c');
      text(ROOMS[LANDINGS[this.sel][0]].name, 321, 238, 11, ivory, true, true);
    } else {
      arc(c, 41, 46, 8, gold, 0.85);
      poly(c, gold, 41, 34, 42.5, 46, 41, 58, 39.5, 46);
      line(c, 29, 46, 53, 46, gold, 0.45);
      text('卡 拉 比 丘', 60, 46, 9, gold, true, true);
      text('S T R I N O V A', 130, 46, 6.6, gold);
      for (const [i, char] of [...'弦间冒险'].entries()) text(char, 29 + i * 42, 84, 38, ivory, true, true);
      line(c, 33, 116, 81, 116, '#f6ce858c', 0.45);
      text('S T R I N G B O U N D', 89, 116, 6, gold);
      line(c, 166, 116, 194, 116, '#f6ce858c', 0.45);
      if (this.menu === 'confirmNew') text('将覆盖原有存档', 37, 133, 8, '#ffb48f');
      if (this.menu === 'main' && this.sel === 1) text('8 区  ·  不存档', 116, 173, 7, '#ccdae5');
      text('同人作品  ·  非官方  ·  仅供学习交流', 33, 249, 6.8, '#8294aa');
    }
    this.items().forEach((name, i) => {
      const y = this.rowY(i),
        on = i === this.sel;
      if (on) {
        rect(c, 30, y - 9, 131, 18, gradient(c, 30, y, 131, 0, '#ffc67226', '#ffda9700'));
        const x = 38 + sin(t * 3) * 0.9;
        poly(c, gold, x, y - 4, x + 4, y, x, y + 4, x - 4, y);
        light(c, x, y, 9, gold, 0.53);
      }
      text(name, 51, y, tour ? 10.4 : 11.4, on ? gold : '#d1d7e0', true, on);
    });
    c.restore();
  }
}
