"use client";
import { useCallback, useRef, type ReactNode } from "react";
import { clamp01, easeOut, useScrollFrame } from "@/lib/use-scroll-frame";

interface ScrollProgressProps {
  children?: ReactNode;
  className?: string;
  /** Where the element's top sits when progress starts: 1 is the bottom of the screen, 0 the top. */
  start?: number;
  /** How much scrolling, in screen heights, takes progress from 0 to 1. */
  distance?: number;
  /** Progress moves evenly with the scroll instead of slowing towards the end. */
  linear?: boolean;
}

/**
 * Writes scroll progress to the CSS variable --p on its own element.
 * scroll-film.css decides what moves. Without JavaScript, or with reduced
 * motion, --p is never set and the CSS falls back to the finished state.
 */
export function ScrollProgress({ children, className, start = 1, distance = 0.6, linear = false }: ScrollProgressProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shownRef = useRef("");

  const update = useCallback(() => {
    const element = ref.current;
    if (!element) return null;
    const screen = window.innerHeight;
    const raw = clamp01((screen * start - element.getBoundingClientRect().top) / (screen * distance));
    const progress = (linear ? raw : easeOut(raw)).toFixed(4);
    if (progress === shownRef.current) return null;
    return () => {
      shownRef.current = progress;
      element.style.setProperty("--p", progress);
    };
  }, [start, distance, linear]);

  useScrollFrame(update);
  return <div ref={ref} className={className}>{children}</div>;
}
