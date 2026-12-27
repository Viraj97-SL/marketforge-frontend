import type { DotGroup, DotScene, DotTone } from "./story-data";

export interface DotTarget { x: number; y: number; tone: DotTone; alpha: number; }
export interface DotLabel { x: number; y: number; text: string; detail?: string; tone: DotTone; align: "left" | "centre"; above?: boolean; }
export interface DotFrame {
  dots: DotTarget[];
  labels: DotLabel[];
  /** The median marker on the pay chart. */
  marker: { x: number; top: number; bottom: number } | null;
  radius: number;
}

/** Angle between neighbours that packs dots evenly, as in a sunflower head. */
const GOLDEN_ANGLE = 2.39996;
const NARROW = 520;
const BIN_PAIR = 2;
const DOTS_PER_ROW = 3;
const PAY_TICKS = [20_000, 120_000, 150_000];
/** Room one label such as £120k needs, in pixels. */
const TICK_WIDTH = 46;

const groupLabel = (group: DotGroup) => `*${group.count.toLocaleString("en-GB")}* ${group.label}`;

function cluster(total: number, x: number, y: number, spacing: number, paint: (index: number) => { tone: DotTone; alpha: number }): DotTarget[] {
  return Array.from({ length: total }, (_, index) => {
    const distance = spacing * Math.sqrt(index + 0.5);
    const angle = index * GOLDEN_ANGLE;
    return { x: x + distance * Math.cos(angle), y: y + distance * Math.sin(angle), ...paint(index) };
  });
}
const solid = (tone: DotTone) => () => ({ tone, alpha: 1 });
const clusterRadius = (total: number, spacing: number) => spacing * Math.sqrt(total);

/** Spacing at which `total` dots fill a circle with this share of the smaller side as its radius. */
const spacingFor = (total: number, share: number, width: number, height: number) => (Math.min(width, height) * share) / Math.sqrt(Math.max(total, 1));
const radiusFor = (spacing: number, width: number, height: number) =>
  Math.max(1.2, Math.min(Math.min(width, height) * 0.0042, spacing * 0.42));

function single(scene: Extract<DotScene, { kind: "all" | "share" }>, width: number, height: number): DotFrame {
  const hit = scene.kind === "share" ? scene.hit : 0;
  const spacing = spacingFor(scene.total, 0.435, width, height);
  const paint = scene.kind === "all"
    ? solid("plain")
    : (index: number) => (index < hit ? { tone: "highlight" as const, alpha: 1 } : { tone: "quiet" as const, alpha: 0.75 });
  return {
    dots: cluster(scene.total, width / 2, height / 2, spacing, paint),
    labels: scene.kind === "share"
      ? [{ x: width / 2, y: height / 2 - clusterRadius(scene.total, spacing) - 8, text: scene.label, tone: "highlight", align: "centre", above: true }]
      : [],
    marker: null,
    radius: radiusFor(spacing, width, height),
  };
}

function cities(scene: Extract<DotScene, { kind: "cities" }>, width: number, height: number): DotFrame {
  const isNarrow = width < NARROW;
  const total = [scene.top, ...scene.others, ...scene.rest].reduce((sum, group) => sum + group.count, 0);
  const spacing = spacingFor(total, 0.325, width, height);
  const topX = width * (isNarrow ? 0.3 : 0.36);
  const listX = width * (isNarrow ? 0.66 : 0.74);
  const listY = [0.1, 0.23, 0.33, 0.425, 0.515, 0.595];
  const restX = [0.74, 0.3];

  const main = cluster(scene.top.count, topX, height * 0.4, spacing, solid("highlight"));
  const others = scene.others.flatMap((group, index) => cluster(group.count, listX, height * listY[index], spacing, solid(group.tone)));
  const rest = scene.rest.flatMap((group, index) => cluster(group.count, width * restX[index], height * 0.8, spacing * 0.9, solid(group.tone)));
  return {
    dots: [...main, ...others, ...rest],
    labels: [
      { x: topX, y: height * 0.4 - clusterRadius(scene.top.count, spacing) - 8, text: groupLabel(scene.top), tone: "highlight", align: "centre", above: true },
      ...scene.others.map((group, index): DotLabel => ({ x: listX + clusterRadius(group.count, spacing) + 12, y: height * listY[index] - 10, text: groupLabel(group), tone: "plain", align: "left" })),
      ...scene.rest.map((group, index): DotLabel => ({ x: width * restX[index], y: height * 0.8 + clusterRadius(group.count, spacing * 0.9) + 8, text: groupLabel(group), tone: group.tone, align: "centre" })),
    ],
    marker: null,
    radius: radiusFor(spacing, width, height),
  };
}

function pay(scene: Extract<DotScene, { kind: "pay" }>, width: number, height: number): DotFrame {
  const columns = scene.bins.filter((_, index) => index % BIN_PAIR === 0).map((bin, index) => ({
    from: bin.min,
    count: bin.count + (scene.bins[index * BIN_PAIR + 1]?.count ?? 0),
  }));
  const step = (columns[1]?.from ?? columns[0].from + 5000) - columns[0].from;
  const pad = width * 0.06;
  const columnWidth = (width - pad * 2) / columns.length;
  const highest = Math.max(1, ...columns.map((column) => Math.ceil(column.count / DOTS_PER_ROW)));
  const rowHeight = Math.min(columnWidth / DOTS_PER_ROW, (height * 0.66) / highest);
  const base = height * 0.84;
  const xOf = (value: number) => pad + ((value - columns[0].from) / step) * columnWidth;

  const dots = columns.flatMap((column, columnIndex) => Array.from({ length: column.count }, (_, index): DotTarget => {
    const middle = column.from + step / 2;
    const isMiddleHalf = middle > scene.p25 && middle < scene.p75;
    return {
      x: pad + columnIndex * columnWidth + columnWidth * (0.2 + (0.6 * (index % DOTS_PER_ROW)) / (DOTS_PER_ROW - 1)),
      y: base - Math.floor(index / DOTS_PER_ROW) * rowHeight - 4,
      tone: isMiddleHalf ? "plain" : "quiet",
      alpha: 1,
    };
  }));
  // Most important first: a tick with no room beside those already kept is left out.
  const ticks = [scene.p50, scene.p25, scene.p75, ...PAY_TICKS].reduce<number[]>(
    (kept, tick) => (kept.every((other) => Math.abs(xOf(other) - xOf(tick)) >= TICK_WIDTH) ? [...kept, tick] : kept), []);
  const top = base - highest * rowHeight - 14;
  return {
    dots,
    labels: [
      ...ticks.map((value): DotLabel => ({ x: xOf(value), y: base + 10, text: `£${Math.round(value / 1000)}k`, tone: value === scene.p50 ? "highlight" : "quiet", align: "centre" })),
      { x: xOf(scene.p50) + 8, y: top - 14, text: `Median £${scene.p50.toLocaleString("en-GB")}`, tone: "highlight", align: "left" },
    ],
    marker: { x: xOf(scene.p50), top, bottom: base },
    radius: radiusFor(rowHeight, width, height),
  };
}

function levels(scene: Extract<DotScene, { kind: "levels" }>, width: number, height: number): DotFrame {
  const total = scene.groups.reduce((sum, group) => sum + group.count, 0);
  const spacing = spacingFor(total, 0.333, width, height);
  const places = [[0.27, 0.24], [0.72, 0.24], [0.27, 0.68], [0.7, 0.68]];
  const spread = (tone: DotTone) => spacing * (tone === "highlight" ? 1.5 : tone === "quiet" ? 0.8 : 1);
  return {
    dots: scene.groups.flatMap((group, index) => cluster(group.count, width * places[index][0], height * places[index][1], spread(group.tone), solid(group.tone))),
    labels: scene.groups.map((group, index): DotLabel => ({
      x: width * places[index][0],
      y: height * places[index][1] + clusterRadius(group.count, spread(group.tone)) + 10,
      text: groupLabel(group), detail: group.detail, tone: group.tone, align: "centre",
    })),
    marker: null,
    radius: radiusFor(spacing * 0.8, width, height),
  };
}

/** Where every dot and label of a scene goes on a stage of this size. */
export function layoutScene(scene: DotScene, width: number, height: number): DotFrame {
  switch (scene.kind) {
    case "all":
    case "share": return single(scene, width, height);
    case "cities": return cities(scene, width, height);
    case "pay": return pay(scene, width, height);
    case "levels": return levels(scene, width, height);
  }
}
