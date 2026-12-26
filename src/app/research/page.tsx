import { ExternalLink } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { api } from "@/lib/api";
import type { ResearchData, ResearchTopic } from "@/lib/api";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/research",
  title: "AI Research Topics in UK Job Adverts",
  description:
    "Recent arXiv papers on the research topics that UK AI job adverts name, with the number of adverts for each topic. No forecasts.",
});

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

function displayDate(day: string): string {
  return DATE.format(new Date(`${day}T12:00:00Z`));
}

function topicId(topic: string): string {
  return `topic-${topic.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

function TopicSection({ topic, most }: { topic: ResearchTopic; most: number }) {
  const id = topicId(topic.topic);
  return (
    <section aria-labelledby={id} className="grid lg:grid-cols-[4fr_8fr] gap-x-12 gap-y-6 border-t border-b1 py-10">
      <div className="lg:sticky lg:top-24 self-start">
        <h2 id={id} className="text-2xl sm:text-3xl font-bold tracking-tight text-t1 leading-tight">{topic.topic}</h2>
        <p className="mt-2 text-sm text-t2">
          <span className="font-mono font-bold text-t1">{topic.adverts}</span> UK adverts name it
        </p>
        <div aria-hidden className="mt-4 h-1.5 max-w-56 rounded-full bg-s3 overflow-hidden">
          <div className="h-full rounded-full bg-accent" style={{ width: `${(100 * topic.adverts) / most}%` }} />
        </div>
      </div>
      <ul className="divide-y divide-b1">
        {topic.papers.map((paper) => (
          <li key={paper.link} className="py-5 first:pt-0 last:pb-0">
            <a
              href={paper.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-start gap-2 text-base font-semibold leading-snug text-t1 hover:text-accent transition-colors"
            >
              {paper.title}
              <ExternalLink className="mt-1 w-3.5 h-3.5 shrink-0 text-t3 group-hover:text-accent" aria-label="(opens arXiv)" />
            </a>
            <p className="mt-1 text-xs text-t2">
              <time dateTime={paper.published}>{displayDate(paper.published)}</time>
            </p>
            {paper.ai_summary && (
              <p className="mt-2 max-w-prose text-sm text-t2 leading-relaxed">
                <span className="mr-2 rounded border border-b1 bg-s2 px-1.5 py-0.5 text-[11px] font-semibold text-t1">AI summary</span>
                {paper.ai_summary}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function ResearchPage() {
  let data: ResearchData | null = null;
  try {
    data = await api.research();
  } catch {
    // Shown as "not collected yet" below: the page never fills in figures of its own.
  }
  const topics = data?.topics ?? [];
  const most = Math.max(1, ...topics.map((topic) => topic.adverts));

  return (
    <div>
      <PageHero
        badge="Research"
        title="Research that"
        titleAccent="UK adverts ask for"
        subtitle="We count the research topics that UK AI job adverts name, and list the newest papers on each."
        imageSrc="/images/persona-research.avif"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        {data && topics.length > 0 ? (
          <>
            <p className="mb-10 max-w-prose text-sm text-t2 leading-relaxed">
              Advert numbers cover the last {data.advert_window_days} days. A paper is listed when its title names the
              topic, so being listed says nothing about its quality.
              {data.papers_checked_on && <> Papers were last checked on {displayDate(data.papers_checked_on)}.</>}
            </p>
            {topics.map((topic) => <TopicSection key={topic.topic} topic={topic} most={most} />)}
          </>
        ) : (
          <p className="py-16 text-center text-sm text-t2">No papers have been collected yet. They are collected once a week.</p>
        )}
        <footer className="border-t border-b1 pt-6 text-xs text-t2 leading-relaxed">
          Thank you to arXiv for use of its open access interoperability. This page was not reviewed or approved by arXiv.
          Summaries are written by an AI model from each abstract and can be wrong.
        </footer>
      </div>
    </div>
  );
}
