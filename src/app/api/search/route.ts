import { getStoredAdultContent, getStoredTmdbLocale } from "@/lib/tmdbLanguage.server";
import type {
  SearchMediaResult,
  SearchPersonCredits,
  SearchPersonResult,
  SearchSort,
  TmdbGenre,
  TmdbPage,
} from "@/Types/search.type";

const VALID_SORTS: SearchSort[] = [
  "popularity",
  "rating",
  "release",
  "title",
];
const PAGE_LIMIT = 500;

function isValidPage(value: string | null) {
  if (!value || !/^\d+$/.test(value)) return null;
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 && page <= PAGE_LIMIT
    ? page
    : null;
}

function isValidLocale(value: string | null): value is string {
  return Boolean(value && /^[a-z]{2}-[A-Z]{2}$/.test(value));
}

function isValidPositiveInteger(value: string | null) {
  if (!value || !/^\d+$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

function getAdultPreference(value: string | null, fallback: boolean) {
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

async function tmdbRequest<T>(
  path: string,
  params: URLSearchParams,
  signal: AbortSignal,
  revalidate?: number
): Promise<T> {
  const baseUrl = process.env.TMDB_BASE_URL;
  const token = process.env.TMDB_API_TOKEN;

  if (!baseUrl || !token) {
    throw new Error("TMDB server configuration is unavailable.");
  }

  const url = new URL(path, baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`);
  params.forEach((value, key) => url.searchParams.set(key, value));

  const response = await fetch(url, {
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    signal,
    ...(revalidate
      ? { next: { revalidate } }
      : { cache: "no-store" as const }),
  });

  if (!response.ok) {
    console.error("TMDB Search Request Failed:", response.status, url.pathname);
    throw new Error("TMDB search request failed.");
  }

  return (await response.json()) as T;
}

function baseParams(language: string, includeAdult: boolean) {
  return new URLSearchParams({
    language,
    include_adult: String(includeAdult),
  });
}

async function discover(
  mediaType: "movie" | "tv",
  page: number,
  language: string,
  includeAdult: boolean,
  genreId: number | null,
  year: string | null,
  minRating: string | null,
  sort: SearchSort,
  animeOnly: boolean,
  signal: AbortSignal
) {
  const params = baseParams(language, includeAdult);
  params.set("page", String(page));

  const sortBy =
    sort === "rating"
      ? "vote_average.desc"
      : sort === "release"
        ? mediaType === "movie"
          ? "primary_release_date.desc"
          : "first_air_date.desc"
        : sort === "title"
          ? mediaType === "movie"
            ? "title.asc"
            : "name.asc"
          : "popularity.desc";

  params.set("sort_by", sortBy);

  const genres = new Set<number>();
  if (genreId) genres.add(genreId);
  if (animeOnly) genres.add(16);
  if (genres.size) params.set("with_genres", [...genres].join(","));

  if (year) {
    params.set(
      mediaType === "movie" ? "primary_release_year" : "first_air_date_year",
      year
    );
  }
  if (minRating) params.set("vote_average.gte", minRating);
  if (animeOnly) {
    params.set("with_original_language", "ja");
    params.set("with_origin_country", "JP");
  }

  const result = await tmdbRequest<TmdbPage<Omit<SearchMediaResult, "media_type">>>(
    `/3/discover/${mediaType}`,
    params,
    signal
  );

  return {
    ...result,
    results: result.results.map((item) => ({
      ...item,
      media_type: mediaType,
    })),
  } satisfies TmdbPage<SearchMediaResult>;
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const params = requestUrl.searchParams;
  const mode = params.get("mode");

  if (
    mode !== "genres" &&
    mode !== "multi" &&
    mode !== "people" &&
    mode !== "credits" &&
    mode !== "trending" &&
    mode !== "discover"
  ) {
    return Response.json({ error: "Unsupported search mode." }, { status: 400 });
  }

  const query = params.get("q")?.trim() || "";
  if ((mode === "multi" || mode === "people") && !query) {
    return Response.json({ error: "A search query is required." }, { status: 400 });
  }
  if (query.length > 120) {
    return Response.json({ error: "Search query is too long." }, { status: 400 });
  }

  const page = isValidPage(params.get("page") || "1");
  if (!page) {
    return Response.json({ error: "Invalid page number." }, { status: 400 });
  }

  const language = isValidLocale(params.get("language"))
    ? params.get("language")!
    : await getStoredTmdbLocale();
  const includeAdult = getAdultPreference(
    params.get("includeAdult"),
    await getStoredAdultContent()
  );
  const signal = request.signal;

  try {
    if (mode === "genres") {
      const genreParams = new URLSearchParams({ language });
      const [movieGenres, tvGenres] = await Promise.all([
        tmdbRequest<{ genres: TmdbGenre[] }>(
          "/3/genre/movie/list",
          genreParams,
          signal,
          86400
        ),
        tmdbRequest<{ genres: TmdbGenre[] }>(
          "/3/genre/tv/list",
          genreParams,
          signal,
          86400
        ),
      ]);

      return Response.json({
        movieGenres: movieGenres.genres,
        tvGenres: tvGenres.genres,
      });
    }

    if (mode === "multi" || mode === "people") {
      const searchParams = baseParams(language, includeAdult);
      searchParams.set("query", query);
      searchParams.set("page", String(page));

      const results =
        mode === "multi"
          ? await tmdbRequest<TmdbPage<SearchMediaResult | SearchPersonResult>>(
              "/3/search/multi",
              searchParams,
              signal
            )
          : await tmdbRequest<TmdbPage<SearchPersonResult>>(
              "/3/search/person",
              searchParams,
              signal
            );

      if (!includeAdult && mode === "multi") {
        return Response.json({
          ...results,
          results: results.results.filter(
            (item) =>
              item.media_type === "person" ||
              !("adult" in item) ||
              !item.adult
          ),
        });
      }

      return Response.json(results);
    }

    if (mode === "credits") {
      const personId = isValidPositiveInteger(params.get("personId"));
      if (!personId) {
        return Response.json({ error: "Invalid person ID." }, { status: 400 });
      }

      return Response.json(
        await tmdbRequest<SearchPersonCredits>(
          `/3/person/${personId}/combined_credits`,
          new URLSearchParams({ language }),
          signal
        )
      );
    }

    if (mode === "trending") {
      const trendingParams = new URLSearchParams({
        language,
        page: String(page),
      });
      const results = await tmdbRequest<
        TmdbPage<
          | SearchMediaResult
          | (SearchPersonResult & { media_type: "person"; adult?: boolean })
        >
      >(
        "/3/trending/all/week",
        trendingParams,
        signal
      );

      const mediaResults = results.results.filter(
        (item): item is SearchMediaResult =>
          item.media_type === "movie" || item.media_type === "tv"
      );

      return Response.json({
        ...results,
        results: mediaResults.filter((item) => includeAdult || !item.adult),
      });
    }

    const mediaType = params.get("mediaType");
    if (mediaType !== "movie" && mediaType !== "tv") {
      return Response.json({ error: "Invalid media type." }, { status: 400 });
    }

    const genreIdValue = params.get("genreId");
    const genreId = genreIdValue
      ? isValidPositiveInteger(genreIdValue)
      : null;
    if (genreIdValue && !genreId) {
      return Response.json({ error: "Invalid genre ID." }, { status: 400 });
    }

    const year = params.get("year");
    if (year && (!/^\d{4}$/.test(year) || Number(year) < 1870)) {
      return Response.json({ error: "Invalid release year." }, { status: 400 });
    }

    const minRating = params.get("minRating");
    if (
      minRating &&
      (!/^(?:10(?:\.0)?|[0-9](?:\.\d)?)$/.test(minRating) ||
        Number(minRating) < 0 ||
        Number(minRating) > 10)
    ) {
      return Response.json({ error: "Invalid minimum rating." }, { status: 400 });
    }

    const sort = params.get("sort") as SearchSort | null;
    if (sort && !VALID_SORTS.includes(sort)) {
      return Response.json({ error: "Invalid sort order." }, { status: 400 });
    }

    const animeOnly = params.get("animeOnly") === "true";
    return Response.json(
      await discover(
        mediaType,
        page,
        language,
        includeAdult,
        genreId,
        year,
        minRating,
        sort || "popularity",
        animeOnly,
        signal
      )
    );
  } catch (error) {
    if (signal.aborted) return new Response(null, { status: 499 });

    console.error(
      "TMDB Search Error:",
      error instanceof Error ? error.message : "Unknown search error."
    );
    return Response.json(
      { error: "Search is temporarily unavailable. Please try again." },
      { status: 502 }
    );
  }
}
