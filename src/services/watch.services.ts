"use server";

import { getStoredTmdbLocale } from "@/lib/tmdbLanguage.server";

export type WatchMediaType = "movie" | "tv";

export type WatchVideo = {
  iso_639_1?: string;
  iso_3166_1?: string;
  name: string;
  key: string;
  site: string;
  size?: number;
  type: string;
  official?: boolean;
  published_at?: string;
};

export type WatchProvider = {
  provider_id: number;
  provider_name: string;
  logo_path?: string | null;
  display_priority?: number;
};

export type WatchProviderRegion = {
  link?: string;
  flatrate?: WatchProvider[];
  rent?: WatchProvider[];
  buy?: WatchProvider[];
  free?: WatchProvider[];
  ads?: WatchProvider[];
};

export type WatchResult<T> =
  | { state: "ok"; data: T }
  | { state: "network" | "api" | "rate-limit" | "missing"; status?: number };

export type WatchSeason = { season_number: number; name: string; episode_count?: number };
export type WatchEpisode = {
  episode_number: number;
  name?: string;
  overview?: string;
  still_path?: string | null;
  runtime?: number | null;
};
export type WatchSeasonDetails = { episodes?: WatchEpisode[] };

async function tmdbRequest<T>(path: string): Promise<WatchResult<T>> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}${path}`, {
      headers: {
        accept: "application/json",
        Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
      },
    });
    if (!response.ok) {
      return { state: response.status === 429 ? "rate-limit" : response.status === 404 ? "missing" : "api", status: response.status };
    }
    try {
      return { state: "ok", data: await response.json() as T };
    } catch {
      return { state: "api" };
    }
  } catch {
    return { state: "network" };
  }
}

export async function getWatchSources(id: number, mediaType: WatchMediaType, region: string, language?: string) {
  const locale = language || await getStoredTmdbLocale();
  const [videos, providers] = await Promise.all([
    tmdbRequest<{ results?: WatchVideo[] }>(`/3/${mediaType}/${id}/videos?language=${encodeURIComponent(locale)}`),
    tmdbRequest<{ results?: Record<string, WatchProviderRegion> }>(`/3/${mediaType}/${id}/watch/providers`),
  ]);
  return {
    videos: videos.state === "ok" && !Array.isArray(videos.data?.results)
      ? { state: "api" as const }
      : videos.state === "ok" ? { state: "ok" as const, data: videos.data.results || [] } : videos,
    providers: providers.state === "ok" && (!providers.data?.results || typeof providers.data.results !== "object")
      ? { state: "api" as const }
      : providers.state === "ok"
      ? { state: "ok" as const, data: providers.data.results?.[region.toUpperCase()] || null }
      : providers,
  };
}

export async function getWatchSeason(id: number, season: number, language?: string) {
  const locale = language || await getStoredTmdbLocale();
  return tmdbRequest<WatchSeasonDetails>(`/3/tv/${id}/season/${season}?language=${encodeURIComponent(locale)}`);
}

export async function getWatchNavigation(id: number, details: unknown, requested?: string | string[], episode?: string | string[]) {
  const raw = details && typeof details === "object" && "seasons" in details ? details.seasons : [];
  const seasons: WatchSeason[] = Array.isArray(raw) ? raw.filter(
    (item): item is WatchSeason => item && Number.isInteger(item.season_number) &&
      item.season_number >= 0 && typeof item.name === "string"
  ) : [];
  if (!seasons.length) return { seasons, selected: null, episodes: { state: "ok" as const, data: [] as WatchEpisode[] }, episode: null };
  const defaultSeason = seasons.find(s => s.season_number > 0) ?? seasons[0];
  const selected = typeof requested === "string" && /^\d+$/.test(requested)
    ? seasons.find(s => s.season_number === Number(requested)) ?? defaultSeason
    : defaultSeason;
  const result = await getWatchSeason(id, selected.season_number);
  const episodes = result.state === "ok"
    ? { state: "ok" as const, data: (result.data.episodes || []).filter(e => Number.isInteger(e.episode_number)) }
    : result;
  const selectedEpisode = episodes.state === "ok"
    ? episodes.data.find(e => typeof episode === "string" && e.episode_number === Number(episode))?.episode_number
      ?? episodes.data[0]?.episode_number ?? null
    : null;
  return { seasons, selected: selected.season_number, episodes, episode: selectedEpisode };
}

export type WatchNavigation = Awaited<ReturnType<typeof getWatchNavigation>>;
