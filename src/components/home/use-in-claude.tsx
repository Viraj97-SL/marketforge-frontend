"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { ScrollProgress } from "@/components/scroll-film/scroll-progress";

const CONNECTOR_URL = "https://marketforge-backend.up.railway.app/mcp";
const PLUGIN_URL = "https://github.com/Viraj97-SL/marketforge-ai/tree/main/claude-plugin";
const EXAMPLES = [
  "What does the UK market look like for MLOps engineers?",
  "I know Python, SQL and Docker. What should I learn next to become a data engineer?",
  "Find current AI engineer jobs in Manchester that offer visa sponsorship.",
];

/** How to ask Claude for the same figures this site shows. */
export function UseInClaude() {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(CONNECTOR_URL);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <section id="use-in-claude" aria-labelledby="use-in-claude-heading" className="bg-s2 border-y border-b1 section-pad">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[5fr_7fr] gap-12 items-start">
        <div>
          <p className="section-label mb-3">Use it in Claude</p>
          <h2 id="use-in-claude-heading" className="text-t1 mb-5">
            Ask for the figures in your own words
          </h2>
          <p className="text-sm text-t2 leading-relaxed mb-7 max-w-md">
            Add MarketForge to Claude as a custom connector. Claude then answers from the same data as
            this site, with the sample size. No account with us, and nothing you type is stored here.
          </p>
          <label htmlFor="connector-url" className="block text-xs font-semibold text-t1 mb-2">Connector address</label>
          <div className="flex gap-2 max-w-md">
            <input
              id="connector-url"
              readOnly
              value={CONNECTOR_URL}
              onFocus={(event) => event.target.select()}
              className="min-w-0 flex-1 rounded-xl border border-b1 bg-s1 px-4 py-2.5 font-mono text-xs text-t1"
            />
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white hover:opacity-90 active:opacity-80 transition-opacity"
            >
              {status === "copied" ? <Check className="w-4 h-4" aria-hidden /> : <Copy className="w-4 h-4" aria-hidden />}
              {status === "copied" ? "Copied" : "Copy"}
            </button>
          </div>
          <p role="status" className="mt-2 min-h-4 text-xs text-t2">
            {status === "failed" ? "Copying did not work. Select the address and copy it." : ""}
          </p>
          <a
            href={PLUGIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
          >
            Set-up steps and the Claude Code plugin <ExternalLink className="w-3.5 h-3.5" aria-hidden />
          </a>
        </div>
        <ul className="lg:pt-10 divide-y divide-b1 border-y border-b1">
          {EXAMPLES.map((question) => (
            <li key={question} className="py-6 text-lg sm:text-xl font-semibold tracking-tight text-t1 leading-snug">
              <ScrollProgress className="film-question" start={0.82} distance={0.2} linear>&ldquo;{question}&rdquo;</ScrollProgress>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
