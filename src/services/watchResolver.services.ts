import type { LicensedWatchSource } from "@/Types/watchSource.type";

// Add entries only after reviewing the individual file and its catalog identity.
const sources: readonly LicensedWatchSource[] = [
  {
    id: "commons-big-buck-bunny-4k",
    mediaType: "movie",
    tmdbId: 10378,
    originalTitle: "Big Buck Bunny",
    releaseYear: 2008,
    runtimeMinutes: 10,
    externalId: "File:Big Buck Bunny 4K.webm",
    playbackUrl: "https://upload.wikimedia.org/wikipedia/commons/c/c0/Big_Buck_Bunny_4K.webm",
    mimeType: "video/webm",
    license: "CC BY 3.0",
    rightsStatus: "verified",
    attribution: "© Blender Foundation / www.bigbuckbunny.org",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Big_Buck_Bunny_4K.webm",
    rightsEvidenceUrl: "https://peach.blender.org/about/",
    allowedCountries: "worldwide",
    verifiedOn: "2026-12-23",
    ownership: "third-party",
  },
];

type WatchSourceQuery = {
  mediaType: "movie" | "tv";
  tmdbId: number;
  originalTitle?: string;
  title?: string;
  releaseDate?: string;
  runtimeMinutes?: number | null;
  season?: number | null;
  episode?: number | null;
  region: string;
};

export function resolveLicensedSource(query: WatchSourceQuery, records = sources): LicensedWatchSource | null {
  const region = query.region.toUpperCase();
  const title = (query.originalTitle || query.title || "").trim().toLowerCase();
  const year = Number(query.releaseDate?.slice(0, 4));
  const matches = records.filter(source => {
    if (source.rightsStatus !== "verified" || !source.license || !source.attribution ||
      !source.licenseUrl || !source.sourceUrl || !source.rightsEvidenceUrl || !source.externalId ||
      !/^\d{4}-\d{2}-\d{2}$/.test(source.verifiedOn) || !Number.isFinite(Date.parse(source.verifiedOn)) ||
      !/^https:\/\//.test(source.playbackUrl) ||
      !["video/webm", "video/mp4", "video/ogg"].includes(source.mimeType)) return false;
    if (source.mediaType !== query.mediaType || source.tmdbId !== query.tmdbId ||
      source.originalTitle.trim().toLowerCase() !== title || source.releaseYear !== year) return false;
    if (source.runtimeMinutes && query.runtimeMinutes && Math.abs(source.runtimeMinutes - query.runtimeMinutes) > 2) return false;
    if (source.mediaType === "tv" && (source.season === undefined || source.episode === undefined ||
      source.season !== query.season || source.episode !== query.episode)) return false;
    if (source.mediaType === "movie" && (source.season !== undefined || source.episode !== undefined)) return false;
    return source.allowedCountries === "worldwide" || source.allowedCountries.includes(region);
  });
  return matches.find(source => source.ownership === "cinevo") ?? matches[0] ?? null;
}
