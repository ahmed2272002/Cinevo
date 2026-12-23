"use client";

import Image from "next/image";
import {
  CalendarDays,
  LoaderCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { useSettings } from "@/contexts/SettingsContext";
import { getTmdbLocale } from "@/lib/tmdbLanguage";
import {
  requestDiscovery,
  requestGenres,
  requestMultiSearch,
  requestPeople,
  requestPersonCredits,
  requestTrending,
} from "@/services/search.client";
import type {
  SearchCategory,
  SearchGenreOption,
  SearchMediaResult,
  SearchPersonResult,
  SearchSort,
  TmdbGenre,
} from "@/Types/search.type";
import SearchResultCard, { isAnimeResult } from "./SearchResultCard";

type RequestMode = "multi" | "credits" | "discover" | "trending";

interface SearchPageData {
  results: SearchMediaResult[];
  people: SearchPersonResult[];
  totalPages: number;
}

interface SearchPageState extends SearchPageData {
  requestKey: string;
}

interface SearchErrorState {
  requestKey: string;
  message: string;
}

interface DiscoveryPlan {
  mediaType: "movie" | "tv";
  animeOnly: boolean;
}

const genreCache = new Map<string, Promise<SearchGenreOption[]>>();
const EMPTY_MEDIA_RESULTS: SearchMediaResult[] = [];
const EMPTY_PEOPLE_RESULTS: SearchPersonResult[] = [];

function normalizeGenre(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\bsci[\s-]?fi\b/g, "science fiction")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\bscience fiction and fantasy\b/g, "science fiction")
    .replace(/\baction and adventure\b/g, "action");
}

function mergeGenres(movieGenres: TmdbGenre[], tvGenres: TmdbGenre[]) {
  const options = new Map<string, SearchGenreOption>();

  for (const genre of movieGenres) {
    const key = normalizeGenre(genre.name);
    const current = options.get(key) || { name: genre.name };
    current.movieId = genre.id;
    options.set(key, current);
  }

  for (const genre of tvGenres) {
    const key = normalizeGenre(genre.name);
    const current = options.get(key) || { name: genre.name };
    current.tvId = genre.id;
    options.set(key, current);
  }

  const scienceFiction = options.get("science fiction and fantasy");
  const scienceFictionOnly = options.get("science fiction");
  if (scienceFiction && scienceFictionOnly) {
    scienceFictionOnly.tvId = scienceFiction.tvId;
    options.delete("science fiction and fantasy");
  }

  return [...options.values()].sort((first, second) =>
    first.name.localeCompare(second.name)
  );
}

function getGenreOptions(language: string) {
  const cached = genreCache.get(language);
  if (cached) return cached;

  const request = requestGenres(language)
    .then(({ movieGenres, tvGenres }) => mergeGenres(movieGenres, tvGenres))
    .catch((error) => {
      genreCache.delete(language);
      throw error;
    });

  genreCache.set(language, request);
  return request;
}

function isMediaResult(
  item: SearchMediaResult | SearchPersonResult
): item is SearchMediaResult {
  return item.media_type === "movie" || item.media_type === "tv";
}

function uniqueMedia(items: SearchMediaResult[]) {
  const unique = new Map<string, SearchMediaResult>();
  for (const item of items) {
    unique.set(`${item.media_type}:${item.id}`, item);
  }
  return [...unique.values()];
}

function getTitle(item: SearchMediaResult) {
  return (
    item.title ||
    item.name ||
    item.original_title ||
    item.original_name ||
    ""
  );
}

function getReleaseYear(item: SearchMediaResult) {
  return (item.release_date || item.first_air_date || "").slice(0, 4);
}

function validCategory(value: string | null): SearchCategory {
  return value === "movies" ||
    value === "tv" ||
    value === "anime" ||
    value === "all"
    ? value
    : "all";
}

function validSort(value: string | null): SearchSort {
  return value === "rating" ||
    value === "release" ||
    value === "title" ||
    value === "popularity"
    ? value
    : "popularity";
}

function validYear(value: string | null) {
  return value && /^\d{4}$/.test(value) && Number(value) >= 1870
    ? value
    : "";
}

function validRating(value: string | null) {
  const rating = Number(value);
  return value && Number.isFinite(rating) && rating >= 0 && rating <= 10
    ? value
    : "";
}

function getDiscoveryPlans(
  category: SearchCategory,
  settings: { movies: boolean; tvShows: boolean; anime: boolean }
): DiscoveryPlan[] {
  if (category === "movies") {
    return settings.movies ? [{ mediaType: "movie", animeOnly: false }] : [];
  }
  if (category === "tv") {
    return settings.tvShows ? [{ mediaType: "tv", animeOnly: false }] : [];
  }
  if (category === "anime") {
    return settings.anime
      ? [
          { mediaType: "movie", animeOnly: true },
          { mediaType: "tv", animeOnly: true },
        ]
      : [];
  }

  return [
    ...(settings.movies
      ? [{ mediaType: "movie" as const, animeOnly: false }]
      : settings.anime
        ? [{ mediaType: "movie" as const, animeOnly: true }]
        : []),
    ...(settings.tvShows
      ? [{ mediaType: "tv" as const, animeOnly: false }]
      : settings.anime
        ? [{ mediaType: "tv" as const, animeOnly: true }]
        : []),
  ];
}

export default function SearchPageClient() {
  const searchParams = useSearchParams();
  const searchString = searchParams.toString();
  const { settings, isSettingsLoaded } = useSettings();
  const language = getTmdbLocale(settings.language);

  const [queryText, setQueryText] = useState(
    () => searchParams.get("q") || ""
  );
  const [debouncedQuery, setDebouncedQuery] = useState(
    () => searchParams.get("q") || ""
  );
  const [category, setCategory] = useState<SearchCategory>(() =>
    validCategory(searchParams.get("type"))
  );
  const [selectedGenreName, setSelectedGenreName] = useState(
    () => searchParams.get("genre") || ""
  );
  const [releaseYear, setReleaseYear] = useState(() =>
    validYear(searchParams.get("year"))
  );
  const [minimumRating, setMinimumRating] = useState(() =>
    validRating(searchParams.get("rating"))
  );
  const [sort, setSort] = useState<SearchSort>(() =>
    validSort(searchParams.get("sort"))
  );
  const [selectedPerson, setSelectedPerson] =
    useState<SearchPersonResult | null>(null);
  const [pendingPersonId, setPendingPersonId] = useState<number | null>(() => {
    const id = Number(searchParams.get("person"));
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  });
  const [genreOptions, setGenreOptions] = useState<SearchGenreOption[]>([]);
  const [genresLoading, setGenresLoading] = useState(true);
  const [genresLanguage, setGenresLanguage] = useState("");
  const [genreError, setGenreError] = useState("");
  const [genreRetry, setGenreRetry] = useState(0);
  const [pageData, setPageData] = useState<SearchPageState | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [settledRequestKey, setSettledRequestKey] = useState<string | null>(
    null
  );
  const [loadingMoreKey, setLoadingMoreKey] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<SearchErrorState | null>(
    null
  );
  const [retry, setRetry] = useState(0);
  const [inputFocused, setInputFocused] = useState(false);

  const requestId = useRef(0);
  const loadMoreController = useRef<AbortController | null>(null);
  const lastObservedUrl = useRef(searchString);
  const nextWrittenUrl = useRef<string | null>(null);
  const restoringUrl = useRef(false);

  const genresReady = genresLanguage === language && !genresLoading;
  const normalizedQuery = debouncedQuery.trim();

  useEffect(() => {
    let active = true;

    getGenreOptions(language)
      .then((options) => {
        if (!active) return;
        setGenreOptions(options);
        setGenresLanguage(language);
        setGenreError("");
      })
      .catch((genreLoadError) => {
        console.error("Search Genre Load Error:", genreLoadError);
        if (!active) return;
        setGenreOptions([]);
        setGenresLanguage(language);
        setGenreError("Genres could not be loaded.");
      })
      .finally(() => {
        if (active) setGenresLoading(false);
      });

    return () => {
      active = false;
    };
  }, [language, genreRetry]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(queryText.trim());
      setCurrentPage(1);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [queryText]);

  useEffect(() => {
    if (searchString === lastObservedUrl.current) return;
    lastObservedUrl.current = searchString;

    if (nextWrittenUrl.current === searchString) {
      nextWrittenUrl.current = null;
      return;
    }

    restoringUrl.current = true;
    const params = new URLSearchParams(searchString);
    const restoredQuery = params.get("q") || "";
    setQueryText(restoredQuery);
    setDebouncedQuery(restoredQuery.trim());
    setCategory(validCategory(params.get("type")));
    setSelectedGenreName(params.get("genre") || "");
    setReleaseYear(validYear(params.get("year")));
    setMinimumRating(validRating(params.get("rating")));
    setSort(validSort(params.get("sort")));
    const personId = Number(params.get("person"));
    setPendingPersonId(
      Number.isSafeInteger(personId) && personId > 0 ? personId : null
    );
    setSelectedPerson(null);
    setCurrentPage(1);
  }, [searchString]);

  useEffect(() => {
    if (restoringUrl.current) {
      restoringUrl.current = false;
      return;
    }

    const params = new URLSearchParams();
    const query = debouncedQuery.trim();
    if (query) params.set("q", query);
    if (category !== "all") params.set("type", category);
    if (selectedGenreName) params.set("genre", selectedGenreName);
    if (releaseYear) params.set("year", releaseYear);
    if (minimumRating) params.set("rating", minimumRating);
    if (sort !== "popularity") params.set("sort", sort);
    if (selectedPerson) params.set("person", String(selectedPerson.id));
    else if (pendingPersonId) params.set("person", String(pendingPersonId));

    const nextSearchString = params.toString();
    if (nextSearchString === searchString) return;

    nextWrittenUrl.current = nextSearchString;
    window.history.replaceState(
      null,
      "",
      `/search${nextSearchString ? `?${nextSearchString}` : ""}`
    );
  }, [
    category,
    debouncedQuery,
    minimumRating,
    pendingPersonId,
    releaseYear,
    searchString,
    selectedGenreName,
    selectedPerson,
    sort,
  ]);

  const queryGenre = useMemo(() => {
    if (!normalizedQuery || !genresReady) return undefined;
    const normalized = normalizeGenre(normalizedQuery);
    return genreOptions.find(
      (option) => normalizeGenre(option.name) === normalized
    );
  }, [genreOptions, genresReady, normalizedQuery]);

  const hasDiscoveryFilters = Boolean(
    selectedGenreName || releaseYear || minimumRating || sort !== "popularity"
  );
  const requestMode: RequestMode = selectedPerson
    ? "credits"
    : normalizedQuery && queryGenre
      ? "discover"
      : normalizedQuery
        ? "multi"
        : hasDiscoveryFilters
          ? "discover"
          : "trending";
  const discoveryGenreName =
    requestMode === "discover"
      ? queryGenre?.name || selectedGenreName
      : "";
  const discoveryGenre = genreOptions.find(
    (option) => normalizeGenre(option.name) === normalizeGenre(discoveryGenreName)
  );
  const discoveryCategory =
    requestMode === "discover" ? category : "all";
  const discoveryYear = requestMode === "discover" ? releaseYear : "";
  const discoveryRating = requestMode === "discover" ? minimumRating : "";
  const discoverySort =
    requestMode === "discover" ? sort : "popularity";
  const movieGenreId =
    discoveryGenreName && requestMode === "discover"
      ? discoveryGenre?.movieId || 0
      : 0;
  const tvGenreId =
    discoveryGenreName && requestMode === "discover"
      ? discoveryGenre?.tvId || 0
      : 0;
  const queryForRequest = requestMode === "multi" ? normalizedQuery : "";
  const personIdForRequest =
    requestMode === "credits" ? selectedPerson?.id || 0 : 0;
  const pendingPersonForRequest =
    requestMode === "multi" ? pendingPersonId || 0 : 0;
  const enabledContent = useMemo(
    () => ({
      movies: settings.movies,
      tvShows: settings.tvShows,
      anime: settings.anime,
    }),
    [settings.anime, settings.movies, settings.tvShows]
  );
  const requestKey = JSON.stringify([
    requestMode,
    queryForRequest,
    personIdForRequest,
    pendingPersonForRequest,
    language,
    settings.adultContent,
    enabledContent.movies,
    enabledContent.tvShows,
    enabledContent.anime,
    discoveryCategory,
    discoveryGenreName,
    movieGenreId,
    tvGenreId,
    discoveryYear,
    discoveryRating,
    discoverySort,
    retry,
  ]);
  const currentPageData =
    pageData?.requestKey === requestKey ? pageData : null;
  const results = currentPageData?.results || EMPTY_MEDIA_RESULTS;
  const people = currentPageData?.people || EMPTY_PEOPLE_RESULTS;
  const totalPages = currentPageData?.totalPages || 1;
  const isLoading =
    !genresReady || !isSettingsLoaded || settledRequestKey !== requestKey;
  const isLoadingMore = loadingMoreKey === requestKey;
  const error =
    requestError?.requestKey === requestKey ? requestError.message : "";

  const fetchPage = useCallback(
    async (page: number, signal: AbortSignal): Promise<SearchPageData> => {
      if (requestMode === "multi") {
        const [multiResults, peopleResults] = await Promise.all([
          requestMultiSearch(
            queryForRequest,
            page,
            language,
            settings.adultContent,
            signal
          ),
          page === 1
            ? requestPeople(
                queryForRequest,
                language,
                settings.adultContent,
                signal
              )
            : Promise.resolve({ results: [] as SearchPersonResult[] }),
        ]);

        return {
          results: uniqueMedia(multiResults.results.filter(isMediaResult)),
          people: peopleResults.results,
          totalPages: multiResults.total_pages,
        };
      }

      if (requestMode === "credits") {
        if (!personIdForRequest) {
          throw new Error("Choose a person to view their filmography.");
        }
        const credits = await requestPersonCredits(
          personIdForRequest,
          language,
          signal
        );
        return {
          results: uniqueMedia([...credits.cast, ...credits.crew]),
          people: [],
          totalPages: 1,
        };
      }

      if (requestMode === "trending") {
        const trending = await requestTrending(page, language, signal);
        return {
          results: trending.results.filter(
            (item) => item.media_type === "movie" || item.media_type === "tv"
          ),
          people: [],
          totalPages: trending.total_pages,
        };
      }

      if (discoveryGenreName && !discoveryGenre) {
        throw new Error(
          genreError || "That genre is not available in TMDB's genre list."
        );
      }

      const plans = getDiscoveryPlans(discoveryCategory, enabledContent);
      const supportedPlans = plans.filter((plan) => {
        if (!discoveryGenreName) return true;
        return plan.mediaType === "movie" ? movieGenreId > 0 : tvGenreId > 0;
      });
      if (discoveryGenreName && supportedPlans.length === 0) {
        return { results: [], people: [], totalPages: 1 };
      }

      const pages = await Promise.all(
        supportedPlans.map((plan) =>
          requestDiscovery(
            plan.mediaType,
            {
              page,
              language,
              includeAdult: settings.adultContent,
              genreId:
                plan.mediaType === "movie"
                  ? movieGenreId || undefined
                  : tvGenreId || undefined,
              year: discoveryYear || undefined,
              minRating: discoveryRating || undefined,
              sort: discoverySort,
              animeOnly: plan.animeOnly,
            },
            signal
          )
        )
      );

      return {
        results: uniqueMedia(pages.flatMap((result) => result.results)),
        people: [],
        totalPages: pages.length
          ? Math.max(...pages.map((result) => result.total_pages))
          : 1,
      };
    },
    [
      discoveryCategory,
      discoveryGenre,
      discoveryGenreName,
      discoveryRating,
      discoverySort,
      discoveryYear,
      genreError,
      language,
      movieGenreId,
      personIdForRequest,
      queryForRequest,
      requestMode,
      enabledContent,
      settings.adultContent,
      tvGenreId,
    ]
  );

  useEffect(() => {
    if (!genresReady || !isSettingsLoaded) return;

    const controller = new AbortController();
    const activeRequestId = ++requestId.current;
    loadMoreController.current?.abort();

    fetchPage(1, controller.signal)
      .then((data) => {
        if (activeRequestId !== requestId.current) return;
        setPageData({
          ...data,
          totalPages: Math.max(1, data.totalPages),
          requestKey,
        });
        setCurrentPage(1);

        if (pendingPersonForRequest) {
          const matchingPerson = data.people.find(
            (person) => person.id === pendingPersonForRequest
          );
          setPendingPersonId(null);
          if (matchingPerson) setSelectedPerson(matchingPerson);
        }
      })
      .catch((searchError) => {
        if (controller.signal.aborted) return;
        console.error("Search Request Error:", searchError);
        if (activeRequestId === requestId.current) {
          setRequestError({
            requestKey,
            message:
              searchError instanceof Error
                ? searchError.message
                : "Search is temporarily unavailable.",
          });
        }
      })
      .finally(() => {
        if (activeRequestId === requestId.current) {
          setSettledRequestKey(requestKey);
        }
      });

    return () => {
      controller.abort();
    };
  }, [
    fetchPage,
    genresReady,
    isSettingsLoaded,
    pendingPersonForRequest,
    requestKey,
  ]);

  const selectedGenre = genreOptions.find(
    (option) => normalizeGenre(option.name) === normalizeGenre(selectedGenreName)
  );

  const filteredResults = useMemo(() => {
    const collator = new Intl.Collator(settings.language, {
      sensitivity: "base",
      numeric: true,
    });

    return results
      .filter((item) => {
        const anime = isAnimeResult(item);
        if (!settings.adultContent && item.adult) return false;
        if (anime && !settings.anime) return false;
        if (item.media_type === "movie" && !anime && !settings.movies) {
          return false;
        }
        if (item.media_type === "tv" && !anime && !settings.tvShows) {
          return false;
        }

        if (category === "movies" && item.media_type !== "movie") return false;
        if (
          category === "tv" &&
          (item.media_type !== "tv" || anime)
        ) {
          return false;
        }
        if (category === "anime" && !anime) return false;

        if (selectedGenreName) {
          const genreId =
            item.media_type === "movie"
              ? selectedGenre?.movieId
              : selectedGenre?.tvId;
          if (!genreId || !item.genre_ids?.includes(genreId)) return false;
        }

        if (releaseYear && getReleaseYear(item) !== releaseYear) return false;
        if (
          minimumRating &&
          item.vote_average < Number(minimumRating)
        ) {
          return false;
        }
        return true;
      })
      .sort((first, second) => {
        if (sort === "rating") {
          return second.vote_average - first.vote_average;
        }
        if (sort === "release") {
          return getReleaseYear(second).localeCompare(getReleaseYear(first));
        }
        if (sort === "title") {
          return collator.compare(getTitle(first), getTitle(second));
        }
        return second.popularity - first.popularity;
      });
  }, [
    category,
    minimumRating,
    releaseYear,
    results,
    selectedGenre,
    selectedGenreName,
    settings.adultContent,
    settings.anime,
    settings.language,
    settings.movies,
    settings.tvShows,
    sort,
  ]);

  const visibleResults = selectedPerson
    ? filteredResults.slice(0, currentPage * 20)
    : filteredResults;
  const canLoadMore = selectedPerson
    ? visibleResults.length < filteredResults.length
    : currentPage < totalPages;
  const hasActiveFilters =
    category !== "all" ||
    Boolean(selectedGenreName || releaseYear || minimumRating) ||
    sort !== "popularity";
  const suggestions = useMemo(() => {
    const typed = normalizeGenre(queryText.trim());
    if (typed.length < 2 || !genresReady || queryGenre || selectedPerson) {
      return [];
    }
    return genreOptions
      .filter((option) => normalizeGenre(option.name).includes(typed))
      .slice(0, 5);
  }, [
    genreOptions,
    genresReady,
    queryGenre,
    queryText,
    selectedPerson,
  ]);

  const resultHeading = selectedPerson
    ? "FILMOGRAPHY"
    : !normalizedQuery && !hasActiveFilters
      ? "TRENDING THIS WEEK"
      : queryGenre
        ? `DISCOVER ${queryGenre.name.toUpperCase()}`
        : normalizedQuery
          ? "SEARCH RESULTS"
          : "DISCOVER TITLES";

  function updateQuery(value: string) {
    setQueryText(value);
    setSelectedPerson(null);
    setPendingPersonId(null);
    setCurrentPage(1);
  }

  function clearSearch() {
    updateQuery("");
    setDebouncedQuery("");
  }

  function resetFilters() {
    setCategory("all");
    setSelectedGenreName("");
    setReleaseYear("");
    setMinimumRating("");
    setSort("popularity");
    setCurrentPage(1);
  }

  function chooseGenre(genre: SearchGenreOption) {
    updateQuery(genre.name);
    setSelectedGenreName(genre.name);
    setDebouncedQuery(genre.name);
  }

  function selectPerson(person: SearchPersonResult) {
    setSelectedPerson(person);
    setPendingPersonId(null);
    setCurrentPage(1);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDebouncedQuery(queryText.trim());
    setCurrentPage(1);
  }

  async function loadMore() {
    if (isLoadingMore || !canLoadMore || isLoading) return;
    if (selectedPerson) {
      setCurrentPage((page) => page + 1);
      return;
    }

    const activeRequestId = requestId.current;
    const controller = new AbortController();
    loadMoreController.current = controller;
    setLoadingMoreKey(requestKey);

    try {
      const nextPage = currentPage + 1;
      const data = await fetchPage(nextPage, controller.signal);
      if (activeRequestId !== requestId.current) return;
      setPageData((current) => ({
        ...data,
        results: uniqueMedia([
          ...(current?.requestKey === requestKey ? current.results : []),
          ...data.results,
        ]),
        totalPages: Math.max(1, data.totalPages),
        requestKey,
      }));
      setCurrentPage(nextPage);
    } catch (loadError) {
      if (!controller.signal.aborted) {
        console.error("Search Pagination Error:", loadError);
        setRequestError({
          requestKey,
          message:
            loadError instanceof Error
              ? loadError.message
              : "Unable to load more results.",
        });
      }
    } finally {
      setLoadingMoreKey((key) => (key === requestKey ? null : key));
      if (loadMoreController.current === controller) {
        loadMoreController.current = null;
      }
    }
  }

  return (
    <main className="min-h-screen bg-[#0c0c0c] pb-16 pt-28 text-white">
      <section className="relative overflow-hidden border-b border-white/5 bg-[radial-gradient(ellipse_at_top,_rgba(233,69,96,0.12),_transparent_60%)]">
        <div className="container relative mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-14">
          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-500/25 bg-red-500/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.25em] text-red-300">
              <Sparkles size={14} />
              Discover something unforgettable
            </p>
            <h1 className="font-heading text-4xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl">
              FIND YOUR NEXT
              <span className="block text-red-500">OBSESSION</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-white/55 sm:text-base">
              Discover movies, series, and anime worth watching.
            </p>

            <form
              onSubmit={submitSearch}
              className={`mt-9 flex items-center gap-3 rounded-xl border bg-[#15171d]/90 p-2 shadow-2xl shadow-black/30 transition-all duration-200 sm:mt-11 sm:p-3 ${
                inputFocused
                  ? "border-red-500/80 shadow-red-950/30"
                  : "border-white/10 hover:border-white/20"
              }`}
            >
              <Search
                size={23}
                className="ml-2 shrink-0 text-white/45 sm:ml-3"
              />
              <input
                value={queryText}
                onChange={(event) => updateQuery(event.target.value)}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                placeholder="Search movies, TV shows, actors, or genres..."
                aria-label="Search movies, TV shows, actors, or genres"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-white/35 sm:text-base"
              />
              {queryText && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="rounded-lg p-2 text-white/45 transition hover:bg-white/10 hover:text-white"
                >
                  <X size={19} />
                </button>
              )}
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-500 sm:px-6 sm:text-sm"
              >
                <Search size={16} />
                <span className="hidden sm:inline">Search</span>
              </button>
            </form>

            {suggestions.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-left">
                <span className="mr-1 text-xs text-white/45">
                  Search this genre:
                </span>
                {suggestions.map((genre) => (
                  <button
                    key={genre.name}
                    type="button"
                    onClick={() => chooseGenre(genre)}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/75 transition hover:border-red-500/50 hover:bg-red-500/10 hover:text-white"
                  >
                    {genre.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mx-auto mt-9 flex max-w-5xl flex-col gap-5">
            <div
              className="flex flex-wrap items-center justify-center gap-2"
              aria-label="Search category"
            >
              {(
                [
                  ["all", "All"],
                  ["movies", "Movies"],
                  ["tv", "TV Shows"],
                  ["anime", "Anime"],
                ] as const
              ).map(([value, label]) => {
                const disabled =
                  (value === "movies" && !settings.movies) ||
                  (value === "tv" && !settings.tvShows) ||
                  (value === "anime" && !settings.anime);

                return (
                  <button
                    key={value}
                    type="button"
                    disabled={disabled}
                    aria-pressed={category === value}
                    onClick={() => {
                      setCategory(value);
                      setCurrentPage(1);
                    }}
                    className={`rounded-full border px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-35 ${
                      category === value
                        ? "border-red-500 bg-red-600 text-white shadow-lg shadow-red-950/30"
                        : "border-white/10 bg-white/[0.03] text-white/55 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-end justify-center gap-3">
              <label className="flex min-w-36 flex-col gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
                Genre
                <select
                  value={selectedGenreName}
                  onChange={(event) => {
                    setSelectedGenreName(event.target.value);
                    setCurrentPage(1);
                  }}
                  disabled={!genresReady}
                  className="h-10 min-w-40 rounded-lg border border-white/10 bg-[#15171d] px-3 text-xs font-medium normal-case tracking-normal text-white outline-none transition focus:border-red-500/70 disabled:opacity-50"
                >
                  <option value="">All genres</option>
                  {genreOptions.map((genre) => (
                    <option key={genre.name} value={genre.name}>
                      {genre.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex min-w-28 flex-col gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
                Release year
                <span className="relative">
                  <CalendarDays
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/35"
                  />
                  <input
                    type="number"
                    min="1870"
                    max={new Date().getFullYear() + 5}
                    value={releaseYear}
                    onChange={(event) => {
                      setReleaseYear(event.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Any year"
                    className="h-10 w-32 rounded-lg border border-white/10 bg-[#15171d] pl-9 pr-2 text-xs font-medium normal-case tracking-normal text-white outline-none transition placeholder:text-white/30 focus:border-red-500/70"
                  />
                </span>
              </label>

              <label className="flex min-w-32 flex-col gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
                Minimum rating
                <select
                  value={minimumRating}
                  onChange={(event) => {
                    setMinimumRating(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-10 min-w-32 rounded-lg border border-white/10 bg-[#15171d] px-3 text-xs font-medium normal-case tracking-normal text-white outline-none transition focus:border-red-500/70"
                >
                  <option value="">Any rating</option>
                  {[5, 6, 7, 8, 9].map((rating) => (
                    <option key={rating} value={String(rating)}>
                      {rating}+ stars
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex min-w-36 flex-col gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
                Sort by
                <select
                  value={sort}
                  onChange={(event) => {
                    setSort(validSort(event.target.value));
                    setCurrentPage(1);
                  }}
                  className="h-10 min-w-36 rounded-lg border border-white/10 bg-[#15171d] px-3 text-xs font-medium normal-case tracking-normal text-white outline-none transition focus:border-red-500/70"
                >
                  <option value="popularity">Popularity</option>
                  <option value="rating">Rating</option>
                  <option value="release">Release date</option>
                  <option value="title">Title</option>
                </select>
              </label>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-xs font-semibold text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
                >
                  <RotateCcw size={14} />
                  Clear filters
                </button>
              )}
            </div>
            {genreError && (
              <p className="text-center text-xs text-amber-300/80">
                {genreError}{" "}
                <button
                  type="button"
                  onClick={() => setGenreRetry((value) => value + 1)}
                  className="font-semibold underline underline-offset-2"
                >
                  Retry
                </button>
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="container mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.25em] text-red-400">
              {selectedPerson ? "Selected artist" : "Cinevo discovery"}
            </p>
            <h2 className="font-heading text-2xl font-black tracking-wide text-white sm:text-3xl">
              {resultHeading}
            </h2>
          </div>
          {isLoading && (
            <span className="inline-flex items-center gap-2 text-xs text-white/50">
              <LoaderCircle size={16} className="animate-spin text-red-400" />
              Searching
            </span>
          )}
        </div>

        {selectedPerson && (
          <div className="mb-8 flex items-center gap-4 rounded-xl border border-white/10 bg-[#121419] p-4 sm:p-5">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-white/5 sm:h-20 sm:w-20">
              {selectedPerson.profile_path ? (
                <Image
                  src={`https://image.tmdb.org/t/p/w185${selectedPerson.profile_path}`}
                  alt={selectedPerson.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <UserRound
                  size={28}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white/30"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-lg font-bold text-white sm:text-xl">
                {selectedPerson.name}
              </h3>
              <p className="mt-1 text-xs text-white/50">
                {selectedPerson.known_for_department || "Artist"}
                {selectedPerson.known_for?.length
                  ? ` · Known for ${selectedPerson.known_for
                      .slice(0, 3)
                      .map(getTitle)
                      .filter(Boolean)
                      .join(", ")}`
                  : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedPerson(null);
                setCurrentPage(1);
              }}
              className="rounded-full p-2 text-white/40 transition hover:bg-white/10 hover:text-white"
              aria-label="Return to search results"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {people.length > 0 && !selectedPerson && (
          <section aria-label="People matches" className="mb-9">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-white/65">
              People matches
              <span className="ml-2 font-normal normal-case tracking-normal text-white/40">
                Select a person to browse their movies and TV shows
              </span>
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
              {people.slice(0, 8).map((person) => (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => selectPerson(person)}
                  className="flex min-w-52 max-w-64 items-center gap-3 rounded-xl border border-white/10 bg-[#121419] p-3 text-left transition hover:border-red-500/40 hover:bg-white/[0.06]"
                >
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-white/5">
                    {person.profile_path ? (
                      <Image
                        src={`https://image.tmdb.org/t/p/w185${person.profile_path}`}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <UserRound
                        size={22}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white/30"
                      />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-white">
                      {person.name}
                    </span>
                    <span className="mt-1 block truncate text-xs text-white/45">
                      {person.known_for_department || "Artist"}
                      {person.known_for?.[0]
                        ? ` · ${getTitle(person.known_for[0])}`
                        : ""}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-950/20 px-5 py-12 text-center">
            <p className="text-base font-bold text-white">
              Search could not be completed
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/55">
              {error}
            </p>
            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-500"
            >
              <RotateCcw size={15} />
              Retry
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 12 }, (_, index) => (
              <div key={`search-skeleton-${index}`} className="animate-pulse">
                <div className="aspect-[2/3] rounded-lg bg-white/[0.06]" />
                <div className="mt-3 h-4 w-4/5 rounded bg-white/[0.06]" />
                <div className="mt-2 h-3 w-2/5 rounded bg-white/[0.04]" />
              </div>
            ))}
          </div>
        ) : visibleResults.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-14 text-center">
            <Search size={32} className="mx-auto text-white/25" />
            <h3 className="mt-4 font-heading text-lg font-bold tracking-wider text-white">
              NO RESULTS FOUND
            </h3>
            <p className="mt-2 text-sm text-white/50">
              Try another title, actor, or genre.
            </p>
            {normalizedQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="mt-5 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-white/75 transition hover:border-red-500/50 hover:text-white"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between gap-3 text-xs text-white/45">
              <span>
                {filteredResults.length.toLocaleString()} title
                {filteredResults.length === 1 ? "" : "s"}
                {normalizedQuery ? ` for “${normalizedQuery}”` : ""}
              </span>
              {hasActiveFilters && (
                <span className="inline-flex items-center gap-1">
                  <SlidersHorizontal size={13} />
                  Filters active
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {visibleResults.map((item) => (
                <SearchResultCard
                  key={`${item.media_type}:${item.id}`}
                  item={item}
                />
              ))}
            </div>
            {canLoadMore && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={isLoadingMore}
                  className="inline-flex min-w-44 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:border-red-500/50 hover:bg-red-500/10 disabled:cursor-wait disabled:opacity-60"
                >
                  {isLoadingMore ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : null}
                  {isLoadingMore ? "Loading" : "Load more"}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
