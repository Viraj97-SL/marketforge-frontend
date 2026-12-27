export interface FilmMediaItem {
  /** Photo under public/. Always needed: it shows before the video loads and when motion is reduced. */
  image: string;
  /** Silent looping video under public/. Optional. */
  video?: string;
}

/** Every photo and video on the Overview page, by place. */
export const FILM_MEDIA = {
  hero:           { image: "/images/hero.avif" },
  bandPostings:   { image: "/images/home-provenance.avif" },
  bandMap:        { image: "/images/home-capabilities.avif" },
  bandSorting:    { image: "/images/home-pipeline.avif" },
  bandRoad:       { image: "/images/home-closing.avif" },
  cardScraping:   { image: "/images/home-pipeline.avif" },
  cardSkills:     { image: "/images/skills-close.avif" },
  cardSalary:     { image: "/images/salary-close.avif" },
  cardVisa:       { image: "/images/persona-research.avif" },
  cardCareer:     { image: "/images/persona-seekers.avif" },
  cardGraduate:   { image: "/images/chapter-entry.avif" },
  closing:        { image: "/images/salary-regions.avif" },
} as const satisfies Record<string, FilmMediaItem>;
