"use client";
import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { FILM_MEDIA, type FilmMediaItem } from "./film-media-list";

const HAS_VIDEO = Object.values<FilmMediaItem>(FILM_MEDIA).some((item) => item.video);

// One switch for every background video on the page.
let isPaused = false;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const usePaused = () => useSyncExternalStore(subscribe, () => isPaused, () => false);

interface FilmMediaProps {
  media: FilmMediaItem;
  sizes?: string;
  priority?: boolean;
}

/** A photo, with a silent looping video over it when there is one. The video loads and plays only while on screen. */
export function FilmMedia({ media, sizes = "100vw", priority = false }: FilmMediaProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const paused = usePaused();
  const canPlay = Boolean(media.video) && !reducedMotion && !paused;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!canPlay) {
      video.pause();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      // A browser may refuse autoplay (low-power mode); the photo underneath stays.
      if (entry.isIntersecting) video.play().catch(() => undefined);
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [canPlay]);

  return (
    <>
      <Image src={media.image} alt="" fill sizes={sizes} preload={priority} fetchPriority={priority ? "high" : undefined} className="object-cover" />
      {media.video && !reducedMotion && (
        <video ref={videoRef} src={media.video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      )}
    </>
  );
}

/** Pauses or plays every background video. Shown only when the page has one. */
export function FilmPauseButton() {
  const paused = usePaused();
  const reducedMotion = usePrefersReducedMotion();
  if (!HAS_VIDEO || reducedMotion) return null;
  return (
    <button type="button" className="film-pause" onClick={() => { isPaused = !isPaused; listeners.forEach((listener) => listener()); }}>
      {paused ? "Play background video" : "Pause background video"}
    </button>
  );
}
