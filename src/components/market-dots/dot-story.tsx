"use client";
import "./dot-story.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { DotStage } from "./dot-stage";
import { Figures } from "./figures";
import { sceneSummary, type DotStep } from "./story-data";

const PHONE = "(max-width: 860px)";
/** The line a step crosses to become active: mid-screen, or below the pinned picture on a phone. */
const LINE_WIDE = "-49% 0px -49% 0px";
const LINE_PHONE = "-72% 0px -26% 0px";

/** One dot per job advert. The dots regroup as the reader scrolls. */
export function DotStory({ steps, skipTo }: { steps: DotStep[]; skipTo: string }) {
  const stepsRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const scenes = useMemo(() => steps.map((step) => step.scene), [steps]);

  useEffect(() => {
    const box = stepsRef.current;
    if (!box) return;
    const phone = window.matchMedia(PHONE);
    let observer: IntersectionObserver | null = null;
    const watch = () => {
      observer?.disconnect();
      observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) setActive([...box.children].indexOf(entry.target));
      }), { rootMargin: phone.matches ? LINE_PHONE : LINE_WIDE });
      [...box.children].forEach((child) => observer?.observe(child));
    };
    watch();
    phone.addEventListener("change", watch);
    return () => { observer?.disconnect(); phone.removeEventListener("change", watch); };
  }, []);

  if (steps.length === 0) return null;

  return (
    <section className="dots" aria-labelledby="dots-heading">
      <div className="dots-intro">
        <h2 id="dots-heading">One dot, one job advert</h2>
        <p>
          Scroll to see where the UK’s AI jobs are, what they ask for and what they pay. The dots
          rearrange as you go. <a href={skipTo}>Skip the story</a>
        </p>
      </div>
      <div className="dots-body">
        <DotStage scenes={scenes} active={active} />
        <div ref={stepsRef} className="dots-steps">
          {steps.map((step) => (
            <div key={step.id} className="dots-step">
              <h3>{step.title}</h3>
              <p><Figures text={step.body} /></p>
              {step.note && <small>{step.note}</small>}
              {sceneSummary(step.scene) && <p className="sr-only">In the picture: {sceneSummary(step.scene)}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
