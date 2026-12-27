import "./scroll-film.css";
import Link from "next/link";
import Image from "next/image";
import { api } from "@/lib/api";
import type { CitiesData, SalaryData, SkillsData, SponsorVerificationData, HealthData } from "@/lib/api";
import { fmt, fmtK } from "@/lib/utils";
import {
  ArrowRight, TrendingUp, Shield,
  ChevronRight, Activity,
  Sparkles,
  Mail, MapPin, Clock,
  Users, Briefcase, GraduationCap,
  CalendarDays, Bot, ScanSearch, FlagTriangleRight,
} from "lucide-react";
import { LogoMarquee }      from "@/components/home/logo-marquee";
import { UseInClaude } from "@/components/home/use-in-claude";
import { ContactForm }      from "@/components/home/contact-form";
import { DashboardMockup } from "@/components/illustrations/dashboard-mockup";
import { PipelineFlow }    from "@/components/illustrations/pipeline-flow";
import { MaskIcon }        from "@/components/ui/mask-icon";
import { FilmBand }        from "@/components/scroll-film/film-band";
import { FilmMedia, FilmPauseButton } from "@/components/scroll-film/film-media";
import { FILM_MEDIA }      from "@/components/scroll-film/film-media-list";
import { PhotoWipe, type WipeFrom } from "@/components/scroll-film/photo-wipe";
import { ScrollProgress }  from "@/components/scroll-film/scroll-progress";
import { HeroReveal, HeroRevealItem } from "@/components/layout/hero-reveal";

// ─── Hero right-side stats grid ───────────────────────────────────────────────
// Every value here comes from the API at request time — no plausible-looking
// literal fallback. A stat that fails to fetch shows "—", never a guess.
function HeroStats({ jobsTotal, medianSalary, skillsCount, visaRate, statusOk, freshness }: {
  jobsTotal: number; medianSalary: number | null; skillsCount: number; visaRate: { pct: number; n: number } | null;
  statusOk: boolean; freshness?: number;
}) {
  const stats = [
    { label: "UK AI Jobs Tracked", value: jobsTotal > 0 ? fmt(jobsTotal) : "—", accent: "text-indigo-300" },
    { label: "Median AI Salary",   value: medianSalary != null ? fmtK(medianSalary) : "—", accent: "text-blue-300"   },
    { label: "Skills Monitored",   value: skillsCount > 0 ? fmt(skillsCount) : "—", accent: "text-violet-300" },
    {
      label: "Visa Sponsor Rate",
      value: visaRate ? `${Math.round(visaRate.pct * 100)}%` : "—",
      sub: visaRate ? `of ${visaRate.n.toLocaleString()} employers, GOV.UK-verified` : undefined,
      accent: "text-emerald-300",
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map((s) => (
        <div key={s.label} className="rounded-2xl border border-white/10 bg-[#0E1420]/70 backdrop-blur-sm p-5">
          <p className="text-xs text-[#DADFEA] mb-2">{s.label}</p>
          <p className={`text-3xl font-black ${s.accent}`}>{s.value}</p>
          {"sub" in s && s.sub && <p className="text-[10px] text-[#DADFEA] mt-1">{s.sub}</p>}
        </div>
      ))}
      <div className="col-span-2 rounded-xl border border-white/10 bg-[#0E1420]/70 px-4 py-2.5 flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${statusOk ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
        <span className="text-xs text-[#DADFEA]">
          {statusOk
            ? `Pipeline active · data ${freshness != null ? `${Math.round(freshness)}h` : ""} fresh`
            : "Pipeline running…"}
        </span>
      </div>
    </div>
  );
}

// ─── Feature list ─────────────────────────────────────────────────────────────
// Every class string below is written out in full (never template-interpolated)
// so Tailwind's static scanner can find it — `text-${accent}` would silently
// fail to generate the class at build time.
const ACCENT_STYLES = {
  accent: { text: "text-accent", groupText: "group-hover:text-accent" },
  blue:   { text: "text-blue",   groupText: "group-hover:text-blue" },
  prp:    { text: "text-prp",    groupText: "group-hover:text-prp" },
  ok:     { text: "text-ok",     groupText: "group-hover:text-ok" },
  warn:   { text: "text-warn",   groupText: "group-hover:text-warn" },
} as const;

// `body` for the skills card is a template, not a literal — see FEATURES(skillsCount) below.
function buildFeatures(skillsCount: number) {
  const skillsLabel = skillsCount > 0 ? `${fmt(skillsCount)} tech skills` : "tech skills";
  const features = [
    { icon: "/images/icons/feature-scraping.png", title: "AI-Powered Scraping",       body: "9 autonomous agents collect from Adzuna, Reed, and specialist boards. Dedup + NLP validation baked in.", href: "/market",   accent: "accent", media: FILM_MEDIA.cardScraping, wipe: "left", span: "sm:col-span-2" },
    { icon: "/images/icons/feature-skills.png",   title: "Skill Demand Intelligence", body: `Ranking of ${skillsLabel} by job count, co-occurrence, and week-over-week velocity.`,          href: "/skills",   accent: "blue", media: FILM_MEDIA.cardSkills, wipe: "bottom", span: "" },
    { icon: "/images/icons/feature-salary.png",   title: "Salary Benchmarks",         body: "P25/P50/P75 percentiles by role, experience level, and UK region — updated every pipeline run.",           href: "/salary",   accent: "prp", media: FILM_MEDIA.cardSalary, wipe: "top", span: "" },
    { icon: "/images/icons/feature-visa.png",     title: "Visa Sponsorship Tracker",  body: "Which companies are licensed Skilled Worker visa sponsors — verified against the GOV.UK register.",         href: "/jobs",     accent: "ok", media: FILM_MEDIA.cardVisa, wipe: "right", span: "lg:col-span-2" },
    { icon: "/images/icons/feature-career.png",   title: "Career Gap Analysis",       body: "Upload your CV. Get a personalised market-match score, skill gap report, and 90-day action plan.",          href: "/career",   accent: "warn", media: FILM_MEDIA.cardCareer, wipe: "centre", span: "lg:col-span-2" },
    { icon: "/images/icons/feature-research.png", title: "Graduate Market Reality",   body: "Official graduate outcomes set against what entry-level AI job ads actually ask for and pay.",                 href: "/market",   accent: "blue", media: FILM_MEDIA.cardGraduate, wipe: "middle", span: "" },
  ] as const satisfies readonly { wipe: WipeFrom; [key: string]: unknown }[];
  return features;
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default async function HomePage() {
  const [healthRes, salaryRes, skillsRes, sponsorRes, citiesRes] = await Promise.allSettled([
    api.health(),
    api.salary("all", "all", "all"),
    api.skills(),
    api.sponsorVerification(),
    api.cities(),
  ]);

  const health = healthRes.status === "fulfilled" ? (healthRes.value as HealthData) : null;
  const jobsTotal = health?.jobs_total ?? 0;
  const freshness = health?.data_freshness_h ?? undefined;
  const statusOk  = health?.status === "healthy";

  const salary = salaryRes.status === "fulfilled" ? (salaryRes.value as SalaryData) : null;
  const medianSalary = salary?.salary_p50 ?? null;

  const skillsData = skillsRes.status === "fulfilled" ? (skillsRes.value as SkillsData) : null;
  const skillsCount = Object.keys(skillsData?.top_skills ?? {}).length;

  const sponsor = sponsorRes.status === "fulfilled" ? (sponsorRes.value as SponsorVerificationData) : null;
  const visaRate = sponsor?.verified_pct != null ? { pct: sponsor.verified_pct, n: sponsor.sample_size } : null;

  const cities = citiesRes.status === "fulfilled" ? (citiesRes.value as CitiesData).cities : [];

  const FEATURES = buildFeatures(skillsCount);

  return (
    <div className="film pt-14 overflow-x-clip">

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="film-hero relative flex items-center">
        {/* City of London skyline at dawn; the shade keeps the text on the left readable */}
        <ScrollProgress className="film-hero-picture" start={0} distance={1} linear>
          <FilmMedia media={FILM_MEDIA.hero} priority />
        </ScrollProgress>
        <div className="film-hero-shade" />
        <FilmPauseButton />

        <div className="film-hero-content relative max-w-7xl mx-auto px-4 sm:px-6 w-full grid lg:grid-cols-2 gap-16 items-center">
          <HeroReveal>
            <HeroRevealItem>
              <div className="film-hero-badge inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/25 bg-[#0d0f26]/65 text-xs font-semibold text-white">
                <span className="live-dot" />
                Live data · Updated twice weekly
              </div>
            </HeroRevealItem>
            <HeroRevealItem>
              <h1 className="mb-6 text-white">
                UK AI Job Market<br />
                <span className="hero-accent">Intelligence</span>
              </h1>
            </HeroRevealItem>
            <HeroRevealItem>
              <p className="film-hero-lead text-[#DADFEA] text-lg leading-relaxed max-w-xl">
                9 autonomous AI agents track hiring trends, skill demand, salary benchmarks,
                and visa sponsorship across the UK AI/ML market, updated twice a week.
              </p>
            </HeroRevealItem>
            <HeroRevealItem className="flex flex-wrap gap-3">
              <Link href="/market" className="group flex items-center gap-2 px-7 py-3.5 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-indigo-700 transition-colors duration-200 shadow-lg">
                Explore Market Data <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link href="/career" className="flex items-center gap-2 px-7 py-3.5 rounded-xl border border-white/20 text-slate-300 font-semibold text-sm hover:border-white/40 hover:text-white hover:bg-white/5 transition-all duration-200">
                Analyse My Profile <ChevronRight className="w-4 h-4" />
              </Link>
            </HeroRevealItem>
          </HeroReveal>
          <div className="animate-fade-in animate-delay-200 hidden lg:block">
            <HeroStats jobsTotal={jobsTotal} medianSalary={medianSalary} skillsCount={skillsCount} visaRate={visaRate} statusOk={statusOk} freshness={freshness} />
          </div>
        </div>
      </section>

      {/* ── Logo Cloud ────────────────────────────────────────────────────── */}
      <LogoMarquee />

      <FilmBand
        move="columns"
        media={FILM_MEDIA.bandPostings}
        heading="Real postings. Not surveys."
        sentence="Every listing in this market gets scraped, structured, and ranked — not estimated."
      />

      {/* ── Dashboard preview ─────────────────────────────────────────────── */}
      <section className="section-pad">
       <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left copy */}
          <div>
            <p className="section-label mb-3">Live dashboard</p>
            <h2 className="text-t1 mb-5">
              See exactly what&apos;s moving
              <br />
              <span className="text-accent">in UK AI hiring</span>
            </h2>
            <p className="text-t2 leading-relaxed mb-8 max-w-md text-sm">
              Every metric on the dashboard is derived from real job postings — not surveys, not estimates.
              Skills ranked by actual job count. Salaries extracted from posted compensation ranges.
              Sponsorship rates verified from NLP on job descriptions.
            </p>
            <div className="space-y-3 mb-8">
              {[
                { Icon: CalendarDays,     label: "Weekly snapshots, not stale annual reports",   accent: "text-accent", bg: "bg-accent/10" },
                { Icon: Bot,              label: "9 AI agents, zero manual data entry",          accent: "text-blue",   bg: "bg-blue/10"   },
                { Icon: ScanSearch,       label: "3-gate NLP skill extraction — high precision", accent: "text-prp",    bg: "bg-prp/10"    },
                { Icon: FlagTriangleRight,label: "UK-specific — not US salary data relabelled",  accent: "text-ok",     bg: "bg-ok/10"     },
              ].map((pt) => (
                <div key={pt.label} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg ${pt.bg} flex items-center justify-center shrink-0`}>
                    <pt.Icon className={`w-4 h-4 ${pt.accent}`} strokeWidth={1.8} />
                  </div>
                  <span className="text-sm text-t1 font-medium">{pt.label}</span>
                </div>
              ))}
            </div>
            <Link href="/market" className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-indigo-700 transition-colors shadow-sm">
              Open Market Dashboard <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {/* Right — mockup */}
          <ScrollProgress className="film-stand" distance={0.62}>
            <DashboardMockup
              jobsTotal={jobsTotal}
              medianSalary={medianSalary}
              visaRate={visaRate}
              topSkills={Object.entries(skillsData?.top_skills ?? {}).map(([skill, count]) => ({ skill, count: count as number })).sort((a, b) => b.count - a.count).slice(0, 6)}
              cities={cities.slice(0, 4)}
            />
          </ScrollProgress>
        </div>
        </div>
      </section>

      <FilmBand
        move="blocks"
        media={FILM_MEDIA.bandMap}
        heading="Built to map the whole market."
        sentence="Skills, salaries, sponsorship, and signals — one system, laid out block by block."
      />

      {/* ── Features ──────────────────────────────────────────────────────── */}
      <section className="bg-s2 border-y border-b1 section-pad">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-14">
            <p className="section-label mb-3">Platform capabilities</p>
            <h2 className="text-t1 mb-5">
              Everything you need to navigate
              <br />
              <span className="text-accent">the UK AI job market</span>
            </h2>
            <p className="text-t2 max-w-lg leading-relaxed text-sm">
              From raw job postings to actionable career intelligence — all derived from live data,
              zero manual curation, zero guesswork.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-14">
            {FEATURES.map((f) => {
              const s = ACCENT_STYLES[f.accent];
              return (
                <Link key={f.title} href={f.href} className={`group flex flex-col ${f.span}`}>
                  <div className="relative mb-4">
                    <PhotoWipe from={f.wipe}>
                      <FilmMedia media={f.media} sizes="(max-width: 640px) 100vw, 66vw" />
                    </PhotoWipe>
                    <div className="absolute left-3.5 bottom-3.5 w-11 h-11 rounded-xl bg-white flex items-center justify-center">
                      <MaskIcon src={f.icon} size={20} className={s.text} />
                    </div>
                  </div>
                  <div className="flex items-start justify-between">
                    <h3 className={`font-newsreader text-[1.875rem] leading-[1.1] text-t1 mb-2 ${s.groupText} transition-colors flex-1`}>
                      {f.title}
                    </h3>
                    <ChevronRight className={`w-4 h-4 text-t3 ${s.groupText} transition-all shrink-0 mt-2 group-hover:translate-x-0.5`} />
                  </div>
                  <p className="text-t2 text-[0.9375rem] leading-relaxed max-w-[34em]">{f.body}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <FilmBand
        move="travel"
        media={FILM_MEDIA.bandSorting}
        heading="Every posting gets sorted, not skimmed."
        sentence="A fully automated pipeline moves each job from raw listing to structured intelligence."
      />

      {/* ── How it works — with pipeline illustration ──────────────────────── */}
      <section className="section-pad">
       <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <p className="section-label mb-3">How it works</p>
          <h2 className="text-t1 mb-4">
            From job boards to actionable insight
          </h2>
          <p className="text-t2 text-sm max-w-md mx-auto">
            A fully automated 6-step pipeline runs twice weekly with zero human intervention.
          </p>
        </div>

        {/* Pipeline flow illustration */}
        <ScrollProgress className="film-steps bg-s1 rounded-2xl border border-b1 p-6 sm:p-8 shadow-card mb-10" start={0.88} distance={0.5} linear>
          <PipelineFlow variant="horizontal" />
        </ScrollProgress>

        {/* 3 quality pillars */}
        <div className="grid sm:grid-cols-3 gap-5">
          {[
            { icon: Activity,  stat: "Twice Weekly", label: "Pipeline cadence",       body: "Full scrape + analysis cycle runs automatically via APScheduler — no manual triggers, ever.",                              accent: "text-accent", bg: "bg-accent/10" },
            { icon: Shield,    stat: "3-Gate NLP",   label: "Skill extraction",       body: "flashtext exact → BM25 fuzzy → SBERT semantic. Dramatically reduces false positives.",                                      accent: "text-blue",   bg: "bg-blue/10"   },
            { icon: TrendingUp,stat: "Deduped",      label: "Cross-source matching",  body: "Jobs matched across Adzuna, Reed, and specialist boards by title + company + location fingerprint.",                         accent: "text-prp",    bg: "bg-prp/10"    },
          ].map((item, i) => (
            <div key={item.label} className="bg-s1 p-6 rounded-2xl border border-b1 shadow-card animate-fade-up" style={{ animationDelay: `${i * 100}ms` }}>
              <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center mb-4`}>
                <item.icon className={`w-5 h-5 ${item.accent}`} />
              </div>
              <p className={`text-2xl font-black ${item.accent} mb-0.5`}>{item.stat}</p>
              <p className="text-xs font-bold text-t1 mb-2">{item.label}</p>
              <p className="text-xs text-t2 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
        </div>
      </section>

      {/* ── Who it's for ──────────────────────────────────────────────────── */}
      <section className="bg-s2 border-y border-b1 section-pad">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="section-label mb-3">Built for</p>
            <h2 className="text-t1">
              Everyone navigating UK AI careers
            </h2>
          </div>

          <ScrollProgress className="film-deal grid sm:grid-cols-3 gap-5" start={0.95} distance={0.55}>
            {[
              {
                icon: GraduationCap,
                image: "/images/persona-seekers.avif",
                persona: "Job Seekers",
                accent: "text-accent", bg: "bg-accent/8", border: "border-accent/15",
                points: [
                  "Know which skills to learn next",
                  "Benchmark your salary expectations",
                  "Find companies that sponsor visas",
                  "Get a personalised 90-day plan",
                ],
                cta: "Analyse My Profile", href: "/career",
              },
              {
                icon: Briefcase,
                image: "/images/persona-hiring.avif",
                persona: "Hiring Managers",
                accent: "text-blue", bg: "bg-blue/8", border: "border-blue/15",
                points: [
                  "See competitive salary ranges",
                  "Understand which skills are scarce",
                  "Track hiring velocity vs competitors",
                  "Benchmark your JD requirements",
                ],
                cta: "View Market Data", href: "/market",
              },
              {
                icon: Users,
                image: "/images/persona-research.avif",
                persona: "Researchers & Analysts",
                accent: "text-prp", bg: "bg-prp/8", border: "border-prp/15",
                points: [
                  "Compare skill demand across role types",
                  "See which skills appear together",
                  "Follow rising and declining skills",
                  "Rank skills by live job count",
                ],
                cta: "Explore Skill Demand", href: "/skills",
              },
            ].map((p) => (
              <div key={p.persona} className={`bg-s1 rounded-2xl border ${p.border} overflow-hidden shadow-card flex flex-col`}>
                {/* 4:3 photo header, icon badge for quick recognition */}
                <div className="relative w-full aspect-[4/3]">
                  <Image src={p.image} alt="" fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/0" />
                  <div className={`absolute bottom-3 left-3 w-9 h-9 rounded-xl bg-white/90 backdrop-blur-sm border border-white/60 flex items-center justify-center shadow-sm`}>
                    <p.icon className={`w-4.5 h-4.5 ${p.accent}`} strokeWidth={1.8} />
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-1">
                <h3 className={`text-base font-bold mb-4 ${p.accent}`}>{p.persona}</h3>
                <ul className="space-y-2 mb-6 flex-1">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-xs text-t1">
                      <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${p.accent.replace("text-", "bg-")}`} />
                      {pt}
                    </li>
                  ))}
                </ul>
                <Link href={p.href} className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border ${p.border} ${p.bg} ${p.accent} text-xs font-semibold hover:opacity-80 transition-opacity`}>
                  {p.cta} <ChevronRight className="w-3.5 h-3.5" />
                </Link>
                </div>
              </div>
            ))}
          </ScrollProgress>
        </div>
      </section>

      <UseInClaude />

      <FilmBand
        move="drive"
        media={FILM_MEDIA.bandRoad}
        heading="The road to your next move."
        sentence="The road to your next move starts with real market data, not guesswork."
      />

      {/* ── Contact ───────────────────────────────────────────────────────── */}
      <section className="section-pad">
       <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <p className="section-label mb-3">Contact us</p>
            <h2 className="text-t1 mb-5">
              Let&apos;s talk about<br />
              <span className="text-accent">UK AI market data</span>
            </h2>
            <p className="text-t2 leading-relaxed mb-8 max-w-md text-sm">
              Whether you&apos;re a hiring manager, researcher, or developer — get in touch to learn
              how MarketForge can power your decisions with live AI job market intelligence.
            </p>
            <div className="space-y-4">
              {[
                { icon: Mail,   label: "Email us",      value: "hello@marketforge.digital", accent: "text-accent", bg: "bg-accent/10" },
                { icon: MapPin, label: "Based in",       value: "United Kingdom",             accent: "text-blue",   bg: "bg-blue/10"   },
                { icon: Clock,  label: "Response time",  value: "Within 24 hours",            accent: "text-ok",     bg: "bg-ok/10"     },
              ].map(({ icon: Icon, label, value, accent, bg }) => (
                <div key={label} className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`w-5 h-5 ${accent}`} />
                  </div>
                  <div>
                    <p className="text-[11px] text-t3 font-medium uppercase tracking-wide">{label}</p>
                    <p className="text-sm text-t1 font-semibold">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-s1 rounded-2xl border border-b1 p-7 sm:p-9 shadow-card-md">
            <h3 className="text-base font-bold text-t1 mb-1">Send us a message</h3>
            <p className="text-xs text-t2 mb-6">We read every message and respond personally.</p>
            <ContactForm />
          </div>
        </div>
        </div>
      </section>

      {/* ── CTA band ──────────────────────────────────────────────────────── */}
      <section className="pt-[clamp(5rem,9vw,7.5rem)]">
        <ScrollProgress className="film-closing px-6 py-36 text-center" distance={0.75}>
          <FilmMedia media={FILM_MEDIA.closing} />
          <div className="film-closing-shade" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 border border-white/30 text-xs font-semibold text-white mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Free · No sign-up required
            </div>
            <h2 className="text-white mb-5">
              Know exactly where you stand<br />in the UK AI market
            </h2>
            <p className="text-indigo-100 mb-10 max-w-lg mx-auto leading-relaxed text-sm">
              Upload your CV or paste your skills. Get a personalised market-match score,
              skill gap report, and a concrete 90-day action plan — powered by live job data.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/career" className="group inline-flex items-center gap-2 px-10 py-4 rounded-xl bg-white text-accent font-bold text-sm hover:bg-indigo-50 transition-colors duration-200 shadow-lg">
                Analyse My Career Profile <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link href="/jobs" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition-colors duration-200">
                Browse Job Board <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </ScrollProgress>
      </section>

    </div>
  );
}
