import assert from "node:assert/strict";
import { test } from "node:test";
import { buildDotStory, sceneSummary, shareWords } from "../../src/components/market-dots/story-data.ts";
import { layoutScene } from "../../src/components/market-dots/dot-layout.ts";

const salary = (n, p50) => ({ salary_p25: p50, salary_p50: p50, salary_p75: p50, salary_sample_size: n, week_start: "2026-12-26" });
const FULL = {
  snapshot: { week_start: "2026-12-21", job_count: 1363, top_skills: { SQL: 125, Python: 355, "Generative AI": 116 } },
  history: { weeks: [{ week_start: "2026-12-07", job_count: 37 }, { week_start: "2026-12-14", job_count: 159 }, { week_start: "2026-12-21", job_count: 1363 }] },
  cities: {
    week_start: "2026-12-21", jobs_with_city: 1030,
    cities: [["London", 708], ["Manchester", 41], ["Bristol", 25], ["Cambridge", 24], ["Cardiff", 18]].map(([city, job_count]) => ({ city, job_count })),
  },
  histogram: { n: 40, p25: 55000, p50: 75000, p75: 95000, bins: Array.from({ length: 56 }, (_, i) => ({ min: 20000 + i * 2500, max: null, count: i < 40 ? 1 : 0 })) },
  benchmark: { salary_p50: 55587, year: 2026 },
  junior: salary(1, 37500), senior: salary(10, 85000), lead: salary(9, 100880),
  graduates: { computing_qualifiers: { academic_year: "202324", qualifiers_count: 30300 } },
  sponsors: { sample_size: 868, verified_pct: 0.171 },
};
const step = (input, id) => buildDotStory(input).find((item) => item.id === id);

test("tells all six parts in order when every figure is there", () => {
  assert.deepEqual(buildDotStory(FULL).map((item) => item.id), ["week", "cities", "skills", "pay", "levels", "sponsors"]);
});

test("leaves out every part whose figures are missing", () => {
  const nothing = Object.fromEntries(Object.keys(FULL).map((key) => [key, null]));
  assert.deepEqual(buildDotStory(nothing), []);
  assert.deepEqual(buildDotStory({ ...FULL, cities: null, histogram: null }).map((item) => item.id), ["week", "skills", "sponsors"]);
});

test("writes headlines from the figures", () => {
  assert.equal(step(FULL, "cities").title, "About two in three adverts with a city are in London.");
  assert.equal(step(FULL, "skills").title, "About one in four adverts ask for Python.");
  assert.equal(step(FULL, "sponsors").title, "About one in six employers can sponsor a visa.");
  assert.equal(step(FULL, "pay").title, "Half offer between £55,000 and £95,000.");
});

test("uses a fraction only when it is close, otherwise the percentage", () => {
  assert.equal(shareWords(0.25, "adverts"), "About one in four adverts");
  assert.equal(shareWords(0.38, "adverts"), "38% of adverts");
  assert.equal(shareWords(0.1, "those adverts"), "About one in ten of those adverts");
  assert.equal(shareWords(0.14, "those adverts"), "14% of those adverts");
});

test("explains the jump in adverts only when there is one", () => {
  assert.match(step(FULL, "week").note, /between 37 and 159/);
  const steady = { ...FULL, history: { weeks: [{ week_start: "2026-12-07", job_count: 1200 }, { week_start: "2026-12-14", job_count: 1300 }] } };
  assert.equal(step(steady, "week").note, undefined);
});

test("writes the academic year the usual way", () => {
  assert.match(step(FULL, "levels").body, /in 2023\/24\.$/);
});

test("gives the picture's own figures as text", () => {
  assert.match(sceneSummary(step(FULL, "cities").scene), /^London 708; .*other towns 214; no city given 333\.$/);
  assert.match(sceneSummary(step(FULL, "levels").scene), /lead or principal 9, typically £100,880/);
});

test("leaves out pay labels that would overlap", () => {
  const { scene } = step({ ...FULL, histogram: { ...FULL.histogram, p25: 75000, p75: 80000 } }, "pay");
  const ticks = layoutScene(scene, 390, 422).labels.filter((label) => label.text.endsWith("k"));
  assert.equal(ticks.filter((label) => label.text === "£75k").length, 1);
  assert.ok(!ticks.some((label) => label.text === "£80k"));
});

test("does not compare city and advert counts from different weeks", () => {
  const mixed = { ...FULL, cities: { ...FULL.cities, week_start: "2026-12-14" } };
  assert.equal(step(mixed, "cities").note, undefined);
});

test("draws exactly one dot for each item, inside the stage", () => {
  for (const [width, height] of [[850, 844], [390, 422]]) {
    for (const { id, scene } of buildDotStory(FULL)) {
      const { dots } = layoutScene(scene, width, height);
      const expected = { week: 1363, cities: 1363, skills: 1363, pay: 40, levels: 40, sponsors: 868 }[id];
      assert.equal(dots.length, expected, id);
      assert.ok(dots.every(({ x, y }) => x >= 0 && x <= width && y >= 0 && y <= height), `${id} at ${width}px`);
    }
  }
});

test("highlights exactly the counted share", () => {
  const { dots } = layoutScene(step(FULL, "skills").scene, 800, 800);
  assert.equal(dots.filter((dot) => dot.tone === "highlight").length, 355);
});
