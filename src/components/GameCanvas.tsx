import { useEffect, useRef, useState } from 'react';
import { TitleState } from '../game/states/TitleState';
import { TouchPad } from './TouchPad';
import { Engine } from '../game/Engine';
import { VIEW_W, VIEW_H } from '../game/constants';
import { calculateSceneSize } from './canvasSizing';

export default function GameCanvas() {
  const [touch, setTouch] = useState(false);
  const [atTitle, setTitle] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const uiCanvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const uiCanvas = uiCanvasRef.current;
    if (!canvas) return;
    // React 18 StrictMode mounts twice in dev — guard against double engine.
    if (engineRef.current) return;

    const engine = new Engine(canvas);
    engineRef.current = engine;
    engine.onTitleChange = setTitle;
    engine.start();
    const titlePointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') setTouch(true);
      const bounds = canvas.getBoundingClientRect();
      const hit =
        engine.state instanceof TitleState &&
        engine.state.pointer(
          ((e.clientX - bounds.left) * VIEW_W) / bounds.width,
          ((e.clientY - bounds.top) * VIEW_H) / bounds.height,
          e.type === 'pointerdown',
        );
      canvas.style.cursor = hit ? 'pointer' : '';
    };
    canvas.addEventListener('pointermove', titlePointer);
    canvas.addEventListener('pointerdown', titlePointer);

    const fit = () => {
      const shell = canvas.parentElement?.parentElement ?? canvas.parentElement;
      if (!shell) return;
      const display = calculateSceneSize(shell.clientWidth, shell.clientHeight, VIEW_W, VIEW_H);
      const density = display.width >= 1440 ? 3 : 2;
      if (canvas.width !== VIEW_W * density) {
        canvas.width = VIEW_W * density;
        canvas.height = VIEW_H * density;
      }
      canvas.style.width = `${display.width}px`;
      canvas.style.height = `${display.height}px`;
      if (uiCanvas) {
        // UI 画布按显示分辨率(含 dpr)开背板:文字在真实像素上栅格化,
        // 场景纹理使用 2–3 倍背板，角色保留原始像素 —— 像素风与可读性各取所需。
        const dpr = window.devicePixelRatio || 1;
        uiCanvas.style.width = `${display.width}px`;
        uiCanvas.style.height = `${display.height}px`;
        uiCanvas.width = Math.max(1, Math.round(display.width * dpr));
        uiCanvas.height = Math.max(1, Math.round(display.height * dpr));
        engine.setUiSurface(uiCanvas, display.scale * dpr);
      }
    };
    fit();
    window.addEventListener('resize', fit);
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
    if (canvas.parentElement) resizeObserver?.observe(canvas.parentElement);

    return () => {
      window.removeEventListener('resize', fit);
      resizeObserver?.disconnect();
      canvas.removeEventListener('pointermove', titlePointer);
      canvas.removeEventListener('pointerdown', titlePointer);
      engine.stop();
      engineRef.current = null;
    };
  }, []);

  return (
    <>
      <div className="game-canvas-stack" style={{ position: 'relative', display: 'inline-block' }}>
        <canvas
          ref={canvasRef}
          className="game-canvas"
          width={VIEW_W}
          height={VIEW_H}
          tabIndex={0}
          aria-label="卡拉比丘弦间冒险游戏画面"
          aria-describedby="game-controls"
        >
          当前浏览器不支持 Canvas，无法运行游戏。
        </canvas>
        <canvas
          ref={uiCanvasRef}
          className="game-canvas-ui"
          aria-hidden="true"
          style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}
        />
      </div>
      {touch && !atTitle && engineRef.current && <TouchPad engine={engineRef.current} />}
      <p id="game-controls" className="sr-only">
        A、D 移动，空格跳跃，J 射击，K 近战，L 技能，Shift 弦化或空中飘飞，E 贴墙，F 交互，Escape 暂停。
      </p>
    </>
  );
}
