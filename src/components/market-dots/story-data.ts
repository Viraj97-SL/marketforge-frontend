import type {
  CitiesData, GraduateOutcomesData, SalaryBenchmarkRow, SalaryData, SalaryHistogramBin,
  SalaryHistogramData, SnapshotData, SnapshotHistoryData, SponsorVerificationData,
} from "@/lib/api";

export interface DotStoryInput {
  snapshot: SnapshotData | null;
  history: SnapshotHistoryData | null;
  cities: CitiesData | null;
  histogram: SalaryHistogramData | null;
  benchmark: SalaryBenchmarkRow | null;
  junior: SalaryData | null;
  senior: SalaryData | null;
  lead: SalaryData | null;
  graduates: GraduateOutcomesData | null;
  sponsors: SponsorVerificationData | null;
}

export type DotTone = "plain" | "highlight" | "quiet";
export interface DotGroup { count: number; label: string; detail?: string; tone: DotTone; }

export type DotScene =
  | { kind: "all"; total: number }
  | { kind: "share"; total: number; hit: number; label: string }
  | { kind: "cities"; top: DotGroup; others: DotGroup[]; rest: DotGroup[] }
  | { kind: "pay"; bins: SalaryHistogramBin[]; p25: number; p50: number; p75: number }
  | { kind: "levels"; groups: DotGroup[] };

export interface DotStep {
  id: string;
  title: string;
  /** Text between asterisks is a highlighted figure. */
  body: string;
  note?: string;
  scene: DotScene;
}

const CITY_GROUPS = 6;
const SMALL_SAMPLE = 100;
const FEW = 0.05;
/** The latest week counts as a jump when it is at least this many times the busiest earlier one. */
const JUMP = 2;
/** From this week we read more company boards, so earlier weeks do not compare. See CollectionNote. */
const WIDER_COLLECTION_WEEK = "2026-12-21";

const count = (value: number) => value.toLocaleString("en-GB");
const pounds = (value: number) => `£${count(Math.round(value))}`;
const jobs = (value: number) => `${count(value)} ${value === 1 ? "advert" : "adverts"}`;
const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** The source writes 2023/24 as 202324. */
const academicYear = (value: string) => value.replace(/^(\d{4})(\d{2})$/, "$1/$2");

const FRACTIONS: ReadonlyArray<readonly [number, string]> = [
  [1 / 10, "one in ten"], [1 / 6, "one in six"], [1 / 5, "one in five"], [1 / 4, "one in four"], [1 / 3, "one in three"],
  [1 / 2, "one in two"], [2 / 3, "two in three"], [3 / 4, "three in four"],
];

/** "About one in four adverts" when that is close to true, otherwise "38% of adverts". */
export function shareWords(share: number, things: string): string {
  const near = FRACTIONS.find(([value]) => Math.abs(share - value) <= value * 0.06);
  if (!near) return `${Math.round(share * 100)}% of ${things}`;
  return things.startsWith("those ") ? `About ${near[1]} of ${things}` : `About ${near[1]} ${things}`;
}

function weekStep({ snapshot, history }: DotStoryInput): DotStep | null {
  if (!snapshot?.job_count) return null;
  const earlier = (history?.weeks ?? []).filter((week) => week.week_start < snapshot.week_start).map((week) => week.job_count);
  const isJump = snapshot.week_start >= WIDER_COLLECTION_WEEK && earlier.length > 1 && snapshot.job_count >= JUMP * Math.max(...earlier);
  return {
    id: "week",
    title: "This is one week of UK AI hiring.",
    body: `We counted *${count(snapshot.job_count)}* adverts in the week of ${longDate(snapshot.week_start)}. Each one is a dot.`,
    note: isJump
      ? `Earlier weeks show between ${count(Math.min(...earlier))} and ${count(Math.max(...earlier))}. We were reading far fewer job boards then, so don’t read the jump as a hiring boom.`
      : undefined,
    scene: { kind: "all", total: snapshot.job_count },
  };
}

function cityStep({ cities, snapshot }: DotStoryInput): DotStep | null {
  const list = [...(cities?.cities ?? [])].sort((a, b) => b.job_count - a.job_count);
  const withCity = cities?.jobs_with_city ?? 0;
  const [top, ...others] = list;
  if (!top || others.length < 3 || withCity < top.job_count) return null;

  const shown = others.slice(0, CITY_GROUPS);
  const elsewhere = withCity - top.job_count - shown.reduce((sum, city) => sum + city.job_count, 0);
  // Only comparable when both figures describe the same week.
  const noCity = snapshot && snapshot.week_start === cities?.week_start ? snapshot.job_count - withCity : 0;
  const rest: DotGroup[] = [
    ...(elsewhere > 0 ? [{ count: elsewhere, label: "other towns", tone: "plain" as const }] : []),
    ...(noCity > 0 ? [{ count: noCity, label: "no city given", tone: "quiet" as const }] : []),
  ];
  return {
    id: "cities",
    title: `${shareWords(top.job_count / withCity, "adverts with a city")} are in ${top.city}.`,
    body: `${jobs(withCity)} name a city, and *${count(top.job_count)}* of those are in ${top.city}. ${others[0].city} has ${count(others[0].job_count)}, ${others[1].city} ${count(others[1].job_count)} and ${others[2].city} ${count(others[2].job_count)}.`,
    note: noCity > 0 ? `The other ${count(noCity)} do not name a single UK city.` : undefined,
    scene: {
      kind: "cities",
      top: { count: top.job_count, label: top.city, tone: "highlight" },
      others: shown.map((city) => ({ count: city.job_count, label: city.city, tone: "plain" })),
      rest,
    },
  };
}

function skillStep({ snapshot }: DotStoryInput): DotStep | null {
  const [first, second, third] = Object.entries(snapshot?.top_skills ?? {}).sort((a, b) => b[1] - a[1]);
  if (!snapshot?.job_count || !first || !second || !third || first[1] > snapshot.job_count) return null;
  return {
    id: "skills",
    title: `${shareWords(first[1] / snapshot.job_count, "adverts")} ask for ${first[0]}.`,
    body: `*${count(first[1])}* adverts name it. ${second[0]} comes second with ${count(second[1])}, and ${third[0]} third with ${count(third[1])}.`,
    note: "One advert can name several skills. Many short ones name none.",
    scene: { kind: "share", total: snapshot.job_count, hit: first[1], label: `*${count(first[1])}* of ${count(snapshot.job_count)} ask for ${first[0]}` },
  };
}

function payStep({ histogram, benchmark }: DotStoryInput): DotStep | null {
  if (!histogram?.n || histogram.p25 == null || histogram.p50 == null || histogram.p75 == null) return null;
  const { n, p25, p50, p75, bins } = histogram;
  const official = benchmark?.salary_p50;
  return {
    id: "pay",
    title: `Half offer between ${pounds(p25)} and ${pounds(p75)}.`,
    body: `Now the dots are the *${count(n)}* adverts we hold that state their pay. The middle one offers *${pounds(p50)}*.${official ? ` The official median for UK programmers is ${pounds(official)}.` : ""}`,
    note: official
      ? `Our adverts are AI roles only. The official figure (ONS ASHE ${benchmark.year}) covers all programmers and software developers.`
      : undefined,
    scene: { kind: "pay", bins, p25, p50, p75 },
  };
}

function levelStep({ histogram, junior, senior, lead, graduates }: DotStoryInput): DotStep | null {
  const total = histogram?.n ?? 0;
  if (!junior?.salary_sample_size || !senior?.salary_sample_size || !lead?.salary_sample_size) return null;
  if (junior.salary_p50 == null || senior.salary_p50 == null || lead.salary_p50 == null) return null;
  const entry = junior.salary_sample_size;
  const rest = total - entry - senior.salary_sample_size - lead.salary_sample_size;
  if (rest < 0) return null;

  const qualifiers = graduates?.computing_qualifiers;
  const typically = (value: number) => `typically ${pounds(value)}`;
  const notes = [
    entry < SMALL_SAMPLE ? `${jobs(entry)} is a small sample, so treat ${pounds(junior.salary_p50)} as a rough guide.` : "",
    rest > 0 ? `${jobs(rest)} state no level, or another one.` : "",
  ];
  return {
    id: "levels",
    title: entry / total < FEW ? "Very few of them are a first job." : `${shareWords(entry / total, "those adverts")} are a first job.`,
    body: `*${count(entry)}* of the ${count(total)} are marked entry level. They typically offer ${pounds(junior.salary_p50)}, against ${pounds(senior.salary_p50)} for senior roles.${qualifiers ? ` England alone awarded ${count(qualifiers.qualifiers_count)} computing qualifications in ${academicYear(qualifiers.academic_year)}.` : ""}`,
    note: notes.filter(Boolean).join(" ") || undefined,
    scene: {
      kind: "levels",
      groups: [
        { count: entry, label: "entry level", detail: typically(junior.salary_p50), tone: "highlight" },
        { count: senior.salary_sample_size, label: "senior", detail: typically(senior.salary_p50), tone: "plain" },
        { count: lead.salary_sample_size, label: "lead or principal", detail: typically(lead.salary_p50), tone: "plain" },
        ...(rest > 0 ? [{ count: rest, label: "other or not stated", tone: "quiet" as const }] : []),
      ],
    },
  };
}

function sponsorStep({ sponsors }: DotStoryInput): DotStep | null {
  if (!sponsors?.sample_size || sponsors.verified_pct == null) return null;
  const { sample_size: total, verified_pct: share } = sponsors;
  const licensed = Math.round(total * share);
  return {
    id: "sponsors",
    title: `${shareWords(share, "employers")} can sponsor a visa.`,
    body: `Now each dot is an employer. We checked *${count(total)}* against the GOV.UK register, and ${(share * 100).toFixed(1)}% hold a licence. That’s about *${count(licensed)}*.`,
    note: "A licence means an employer can sponsor, not that it will for a given job.",
    scene: { kind: "share", total, hit: licensed, label: `about *${count(licensed)}* of ${count(total)} employers` },
  };
}

/** The figures that only the picture shows, for readers who cannot see it. */
export function sceneSummary(scene: DotScene): string {
  if (scene.kind !== "cities" && scene.kind !== "levels") return "";
  const groups = scene.kind === "cities" ? [scene.top, ...scene.others, ...scene.rest] : scene.groups;
  return `${groups.map((group) => [`${group.label} ${count(group.count)}`, group.detail].filter(Boolean).join(", ")).join("; ")}.`;
}

/** The story, written from the live figures. A step whose figures are missing is left out. */
export function buildDotStory(input: DotStoryInput): DotStep[] {
  return [weekStep, cityStep, skillStep, payStep, levelStep, sponsorStep]
    .map((build) => build(input))
    .filter((step): step is DotStep => step !== null);
}
