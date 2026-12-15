import { useState, type PointerEvent } from 'react';
import type { Engine } from '../game/Engine';
import type { Action } from '../game/Input';

// Each contact owns a distinct set of actions. Holding a direction never
// releases the jump or combat controls held by another finger.
export function TouchPad({ engine }: { engine: Engine }) {
  const [extra, setExtra] = useState(false);
  const [hidden, setHidden] = useState(false);
  const release = (e: PointerEvent<HTMLButtonElement>) => engine.input.touch(e.pointerId);
  const button = (text: string, ...actions: Action[]) => (
    <button
      type="button"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        engine.input.touch(e.pointerId, actions);
      }}
      onPointerUp={release}
      onLostPointerCapture={release}
      onPointerCancel={release}
    >
      {text}
    </button>
  );
  return (
    <div className="touch-pad" onContextMenu={(e) => e.preventDefault()}>
      <div className="touch-top">
        {!hidden && (
          <>
            {button('图', 'map')}
            {button('Ⅱ', 'pause')}
          </>
        )}
        <button onClick={() => setHidden(!hidden)} aria-label={hidden ? '显示按键' : '收起按键'}>
          {hidden ? '＋' : '−'}
        </button>
      </div>
      {!hidden && (
        <>
          <div className="touch-nav">
            {button('↑', 'up')}
            {button('←', 'left')}
            {button('↓', 'down')}
            {button('→', 'right')}
          </div>
          <div className="touch-acts">
            {extra && (
              <>
                {button('切换', 'switch')}
                {button('贴墙', 'wall')}
                {button('弦闪', 'dash')}
                {button('技能', 'skill')}
              </>
            )}
            <button onClick={() => setExtra(!extra)} aria-label="更多按键">
              {extra ? '−' : '···'}
            </button>
            {button('弦化', 'paper')}
            {button('交互', 'interact')}
            {button('斩', 'melee')}
            {button('射', 'shoot')}
            {button('跳', 'jump', 'confirm')}
          </div>
        </>
      )}
    </div>
  );
}
