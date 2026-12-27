"use client";
import { useCallback, useRef, type CSSProperties } from "react";
import { clamp01, easeOut, useScrollFrame } from "@/lib/use-scroll-frame";
import { FilmMedia } from "./film-media";
import type { FilmMediaItem } from "./film-media-list";

/** How the picture arrives. Each band on the page uses a different one. */
export type BandMove = "columns" | "blocks" | "travel" | "drive";

const COLUMN_COUNT = 7;
/** The travelling picture is wider than the screen; the same widths are in scroll-film.css. */
const TRAVEL_SIZES = "(max-width: 1023px) 260vw, 125vw";
const GRID_WIDE = { columns: 14, rows: 8 };
const GRID_PHONE = { columns: 8, rows: 14 };
const BLOCK_COUNT = GRID_WIDE.columns * GRID_WIDE.rows;

/** When a block opens, 0 to 1: roughly left to right and bottom to top, slightly uneven. */
function blockTurn(index: number, grid: { columns: number; rows: number }) {
  const column = (index % grid.columns) / grid.columns;
  const row = Math.floor(index / grid.columns) / grid.rows;
  const uneven = ((index * 37) % 11) / 11;
  return (column * 0.55 + (1 - row) * 0.25 + uneven * 0.2).toFixed(3);
}

const BLOCKS = Array.from({ length: BLOCK_COUNT }, (_, index) => ({
  "--turn": blockTurn(index, GRID_WIDE),
  "--turn-phone": blockTurn(index, GRID_PHONE),
}) as CSSProperties);

/**
 * The CSS variables for one moment of the scroll. `pinned` runs 0 to 1 while
 * the picture is held on screen; `passing` covers the band's whole trip.
 */
function bandVars(move: BandMove, pinned: number, passing: number): Record<string, number> {
  switch (move) {
    case "columns":
      return {
        "--open-0": easeOut(clamp01(pinned / 0.42)),
        "--open-1": easeOut(clamp01((pinned - 0.05) / 0.42)),
        "--open-2": easeOut(clamp01((pinned - 0.1) / 0.42)),
        "--text": easeOut(clamp01((pinned - 0.4) / 0.25)),
      };
    case "blocks":
      return { "--open": clamp01(pinned / 0.6), "--text": clamp01((pinned - 0.55) / 0.2) };
    case "travel":
      return { "--travel": passing, "--text": easeOut(clamp01((pinned - 0.05) / 0.45)) };
    case "drive":
      return { "--travel": passing, "--text": easeOut(clamp01((pinned - 0.02) / 0.6)) };
  }
}

interface FilmBandProps {
  move: BandMove;
  media: FilmMediaItem;
  heading: string;
  sentence: string;
}

/** A full-screen picture held in place while its opening move plays with the scroll. */
export function FilmBand({ move, media, heading, sentence }: FilmBandProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const update = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return null;
    const screen = window.innerHeight;
    const { top, bottom, height } = section.getBoundingClientRect();
    if (top > screen || bottom < 0) return null;
    const pinned = clamp01(-top / (height - screen));
    const passing = clamp01((screen - top) / height);
    const vars = bandVars(move, pinned, passing);
    return () => Object.entries(vars).forEach(([name, value]) => section.style.setProperty(name, value.toFixed(4)));
  }, [move]);

  useScrollFrame(update);

  return (
    <section ref={sectionRef} className={`film-band film-band-${move}`}>
      <div className="film-pin">
        <div className="film-picture" aria-hidden="true"><FilmMedia media={media} sizes={move === "travel" ? TRAVEL_SIZES : undefined} /></div>
        {move === "columns" && (
          <div className="film-columns" aria-hidden="true">
            {Array.from({ length: COLUMN_COUNT }, (_, index) => <i key={index} />)}
          </div>
        )}
        {move === "blocks" && (
          <div className="film-blocks" aria-hidden="true">
            {BLOCKS.map((style, index) => <i key={index} style={style} />)}
          </div>
        )}
        <div className="film-band-text max-w-7xl mx-auto px-4 sm:px-6">
          <h3>{heading}</h3>
          <p>{sentence}</p>
        </div>
      </div>
    </section>
  );
}
