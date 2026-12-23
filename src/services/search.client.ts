import type {
  SearchGenreLists,
  SearchMediaResult,
  SearchPersonCredits,
  SearchPersonResult,
  SearchSort,
  TmdbPage,
} from "@/Types/search.type";

export async function requestSearch<T>(
  params: URLSearchParams,
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(`/api/search?${params.toString()}`, {
    signal,
    cache: "no-store",
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    throw new Error(body?.error || "Search is temporarily unavailable.");
  }

  return (await response.json()) as T;
}

export async function requestGenres(language: string): Promise<SearchGenreLists> {
  const params = new URLSearchParams({ mode: "genres", language });
  return requestSearch<SearchGenreLists>(params);
}

export async function requestMultiSearch(
  query: string,
  page: number,
  language: string,
  includeAdult: boolean,
  signal: AbortSignal
) {
  const params = new URLSearchParams({
    mode: "multi",
    q: query,
    page: String(page),
    language,
    includeAdult: String(includeAdult),
  });
  return requestSearch<TmdbPage<SearchMediaResult | SearchPersonResult>>(
    params,
    signal
  );
}

export async function requestPeople(
  query: string,
  language: string,
  includeAdult: boolean,
  signal: AbortSignal
) {
  const params = new URLSearchParams({
    mode: "people",
    q: query,
    language,
    includeAdult: String(includeAdult),
  });
  return requestSearch<TmdbPage<SearchPersonResult>>(params, signal);
}

export async function requestPersonCredits(
  personId: number,
  language: string,
  signal: AbortSignal
) {
  const params = new URLSearchParams({
    mode: "credits",
    personId: String(personId),
    language,
  });
  return requestSearch<SearchPersonCredits>(params, signal);
}

export async function requestTrending(
  page: number,
  language: string,
  signal: AbortSignal
) {
  const params = new URLSearchParams({
    mode: "trending",
    page: String(page),
    language,
  });
  return requestSearch<TmdbPage<SearchMediaResult>>(params, signal);
}

export async function requestDiscovery(
  mediaType: "movie" | "tv",
  options: {
    page: number;
    language: string;
    includeAdult: boolean;
    genreId?: number;
    year?: string;
    minRating?: string;
    sort: SearchSort;
    animeOnly: boolean;
  },
  signal: AbortSignal
) {
  const params = new URLSearchParams({
    mode: "discover",
    mediaType,
    page: String(options.page),
    language: options.language,
    includeAdult: String(options.includeAdult),
    sort: options.sort,
    animeOnly: String(options.animeOnly),
  });

  if (options.genreId) params.set("genreId", String(options.genreId));
  if (options.year) params.set("year", options.year);
  if (options.minRating) params.set("minRating", options.minRating);

  return requestSearch<TmdbPage<SearchMediaResult>>(params, signal);
}
