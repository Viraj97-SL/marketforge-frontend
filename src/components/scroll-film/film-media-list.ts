export interface FilmMediaItem {
  /** Photo under public/. Always needed: it shows before the video loads and when motion is reduced. */
  image: string;
  /** Silent looping video under public/. Optional. */
  video?: string;
}

/** Every photo and video on the Overview page, by place. */
export const FILM_MEDIA = {
  hero:         { image: "/images/film/hero.avif", video: "/videos/film-hero.mp4" },
  bandPostings: { image: "/images/film/postings.avif", video: "/videos/film-postings.mp4" },
  bandMap:      { image: "/images/film/map.avif", video: "/videos/film-map.mp4" },
  bandSorting:  { image: "/images/film/sorting.avif", video: "/videos/film-sorting.mp4" },
  bandRoad:     { image: "/images/film/road.avif", video: "/videos/film-road.mp4" },
  cardScraping: { image: "/images/film/card-scraping.avif" },
  cardSkills:   { image: "/images/film/card-skills.avif" },
  cardSalary:   { image: "/images/film/card-salary.avif" },
  cardVisa:     { image: "/images/film/card-visa.avif" },
  cardCareer:   { image: "/images/film/card-career.avif" },
  cardGraduate: { image: "/images/film/card-graduate.avif" },
  closing:      { image: "/images/film/closing.avif" },
} as const satisfies Record<string, FilmMediaItem>;
