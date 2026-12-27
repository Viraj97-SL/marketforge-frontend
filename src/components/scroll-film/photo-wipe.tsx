"use client";
import { useEffect, useRef, type ReactNode } from "react";

export type WipeFrom = "left" | "bottom" | "top" | "right" | "centre" | "middle";

/**
 * Opens its photo from one side the first time it is seen. The closed state is
 * added here, not in the markup, so the photo shows if scripts never run.
 */
export function PhotoWipe({ from, children, className = "" }: { from: WipeFrom; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || element.getBoundingClientRect().top < window.innerHeight) return;
    element.dataset.wipe = "closed";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.dataset.wipe = "open";
      observer.disconnect();
    }, { threshold: 0.3 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.wipe;
    };
  }, []);

  return <div ref={ref} className={`film-wipe film-wipe-${from} ${className}`}><div>{children}</div></div>;
}
