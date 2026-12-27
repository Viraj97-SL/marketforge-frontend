"use client";
import { useEffect } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Measures the page, then returns the style change to make, or null when there is none. */
export type ScrollUpdate = () => (() => void) | null;

const updates = new Set<ScrollUpdate>();
let frame = 0;

// All measuring happens before any writing, so the browser lays the page out once per frame.
function run() {
  frame = 0;
  [...updates].map((update) => update()).forEach((write) => write?.());
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(run);
}

/**
 * Runs `update` at most once per frame while the page scrolls or resizes.
 * Does nothing for visitors who asked for less motion, so the CSS defaults
 * (the finished state) stay in place. `update` must be stable (useCallback).
 */
export function useScrollFrame(update: ScrollUpdate) {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    if (updates.size === 0) {
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
    }
    updates.add(update);
    schedule();
    return () => {
      updates.delete(update);
      if (updates.size > 0) return;
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reducedMotion, update]);
}
