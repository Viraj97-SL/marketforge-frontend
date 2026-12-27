"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { layoutScene, type DotFrame, type DotTarget } from "./dot-layout";
import { Figures } from "./figures";
import type { DotScene, DotTone } from "./story-data";

type Rgb = readonly [number, number, number];
const COLOURS: Record<DotTone, Rgb> = { plain: [143, 136, 255], highlight: [255, 198, 92], quiet: [93, 91, 144] };
const MOVE_SECONDS = 0.85;
const MAX_DELAY_SECONDS = 0.35;
const EDGE = 4;

interface Dot { x: number; y: number; colour: Rgb; alpha: number; }

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const settle = (target: DotTarget): Dot => ({ x: target.x, y: target.y, colour: COLOURS[target.tone], alpha: target.alpha });

/** Dots a scene does not need fade out on a ring around the stage. */
function targetsFor(frame: DotFrame, total: number, width: number, height: number): Dot[] {
  const ring = Math.min(width, height) / 2;
  return Array.from({ length: total }, (_, index) => (frame.dots[index]
    ? settle(frame.dots[index])
    : { x: width / 2 + Math.cos(index * 1.7) * ring, y: height / 2 + Math.sin(index * 1.7) * ring, colour: COLOURS.quiet, alpha: 0 }));
}

function draw(context: CanvasRenderingContext2D, dots: Dot[], radius: number, width: number, height: number) {
  context.clearRect(0, 0, width, height);
  for (const dot of dots) {
    if (dot.alpha < 0.02) continue;
    context.globalAlpha = dot.alpha;
    context.fillStyle = `rgb(${dot.colour.map(Math.round).join()})`;
    context.beginPath();
    context.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
    context.fill();
  }
}

/** The moving picture beside the story. Hidden from screen readers: the steps hold every figure as text. */
export function DotStage({ scenes, active }: { scenes: DotScene[]; active: number }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const shownRef = useRef<{ dots: Dot[]; width: number; height: number } | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const frames = useMemo(
    () => (size.width > 0 && size.height > 0 ? scenes.map((scene) => layoutScene(scene, size.width, size.height)) : []),
    [scenes, size],
  );
  const frame = frames[active];

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !frame) return;
    const { width, height } = size;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    context.setTransform(scale, 0, 0, scale, 0, 0);

    const total = Math.max(...frames.map((item) => item.dots.length));
    const targets = targetsFor(frame, total, width, height);
    const shown = shownRef.current;
    const show = (dots: Dot[]) => {
      shownRef.current = { dots, width, height };
      draw(context, dots, frame.radius, width, height);
    };
    // First picture, a resized stage, or reduced motion: go straight to the finished scene.
    if (!shown || shown.dots.length !== total || shown.width !== width || shown.height !== height || reducedMotion) {
      show(targets);
      return;
    }

    const from = shown.dots;
    const delays = targets.map((_, index) => ((index * 0.618) % 1) * MAX_DELAY_SECONDS);
    const started = performance.now();
    let request = 0;
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - started) / 1000;
      show(targets.map((to, index) => {
        const t = easeInOut(Math.min(1, Math.max(0, (elapsed - delays[index]) / MOVE_SECONDS)));
        const start = from[index];
        return {
          x: mix(start.x, to.x, t),
          y: mix(start.y, to.y, t),
          alpha: mix(start.alpha, to.alpha, t),
          colour: [mix(start.colour[0], to.colour[0], t), mix(start.colour[1], to.colour[1], t), mix(start.colour[2], to.colour[2], t)],
        };
      }));
      if (elapsed < MOVE_SECONDS + MAX_DELAY_SECONDS) request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [frame, frames, reducedMotion, size]);

  // Labels are placed after they are measured, so long ones stay inside the stage.
  useLayoutEffect(() => {
    const box = labelsRef.current;
    if (!box || !frame) return;
    frame.labels.forEach((label, index) => {
      const element = box.children[index] as HTMLElement | undefined;
      if (!element) return;
      const left = label.align === "left" ? label.x : label.x - element.offsetWidth / 2;
      const top = label.above ? label.y - element.offsetHeight : label.y;
      element.style.left = `${Math.max(EDGE, Math.min(size.width - element.offsetWidth - EDGE, left))}px`;
      element.style.top = `${Math.max(EDGE, Math.min(size.height - element.offsetHeight - EDGE, top))}px`;
    });
  }, [frame, size]);

  return (
    <div ref={stageRef} className={`dots-stage${frame ? " is-ready" : ""}`} aria-hidden="true">
      <canvas ref={canvasRef} />
      {frame && (
        <div ref={labelsRef} key={active}>
          {frame.labels.map((label, index) => (
            <div key={index} className={`dots-label dots-${label.tone} dots-${label.align}`}>
              <Figures text={label.text} />
              {label.detail && <><br />{label.detail}</>}
            </div>
          ))}
        </div>
      )}
      {frame?.marker && (
        <div className="dots-marker" style={{ left: frame.marker.x - 1, top: frame.marker.top, height: frame.marker.bottom - frame.marker.top }} />
      )}
    </div>
  );
}
