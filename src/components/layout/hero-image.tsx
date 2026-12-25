"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";

/**
 * Full-bleed hero background photo with scroll-linked scale/translateY —
 * scale 1.0 -> 1.07 and translateY 0 -> 4% across the hero's own viewport
 * crossing. Transforms the image only, never the text/scrim above it.
 * Static under prefers-reduced-motion, via .reduced-motion-static in CSS
 * so the server and browser render the same markup.
 */
export function HeroImage({ src, opacity, priority = false }: { src: string; opacity: number; priority?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "4%"]);

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden" style={{ opacity }} aria-hidden="true">
      <motion.div style={{ scale, y }} className="reduced-motion-static absolute inset-0">
        <Image src={src} alt="" fill preload={priority} fetchPriority={priority ? "high" : undefined} sizes="100vw" className="object-cover" />
      </motion.div>
    </div>
  );
}
