
"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BookmarkCheck,
  CalendarDays,
  Clapperboard,
  Clock3,
  Eye,
  Film,
  Grid2X2,
  List,
  Search,
  Star,
  Trash2,
  Tv,
  Sparkles,
} from "lucide-react";

import type { HistoryItem } from "@/components/History/HistoryButton";
import { useSettings } from "@/contexts/SettingsContext";
import { formatDateAndTime } from "@/lib/timeFormat";

const HISTORY_KEY = "cinevo_watch_history";

export const dynamic = "force-dynamic";

type ContentFilter = "all" | "movie" | "tv";
type TimeFilter = "all" | "week" | "month" | "year";
type SortType = "recent" | "oldest" | "rating";

function getHistory(snapshot: string): HistoryItem[] {
  try {
    const parsed = JSON.parse(snapshot);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function subscribeToHistory(callback: () => void) {
  window.addEventListener("cinevo-history-updated", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("cinevo-history-updated", callback);
    window.removeEventListener("storage", callback);
  };
}

function getGroupLabel(date: string) {
  const watchedDate = new Date(date);
  const today = new Date();

  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);

  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfWeek.getDate() - 7);

  const startOfMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
  );

  if (watchedDate >= startOfToday) return "Today";
  if (watchedDate >= startOfYesterday) return "Yesterday";
  if (watchedDate >= startOfWeek) return "Earlier This Week";
  if (watchedDate >= startOfMonth) return "Earlier This Month";

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(watchedDate);
}

export default function History() {
  const { settings } = useSettings();
  const snapshot = useSyncExternalStore(
    subscribeToHistory,
    () => localStorage.getItem(HISTORY_KEY) || "[]",
    () => "[]"
  );
  const history = useMemo(() => getHistory(snapshot), [snapshot]);
  const [filter, setFilter] = useState<ContentFilter>("all");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");
  const [sort, setSort] = useState<SortType>("recent");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");

  function removeItem(id: number, mediaType: "movie" | "tv") {
    const updated = history.filter(
      (item) => !(item.id === id && item.media_type === mediaType)
    );

    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("cinevo-history-updated"));
  }

  function clearHistory() {
    localStorage.removeItem(HISTORY_KEY);
    window.dispatchEvent(new Event("cinevo-history-updated"));
  }

  const filteredHistory = useMemo(() => {
    let result = [...history];

    if (filter !== "all") {
      result = result.filter((item) => item.media_type === filter);
    }

    if (search.trim()) {
      result = result.filter((item) =>
        item.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    const now = new Date();

    if (timeFilter !== "all") {
      result = result.filter((item) => {
        const watched = new Date(item.watchedAt);

        if (timeFilter === "week") {
          const lastWeek = new Date();
          lastWeek.setDate(now.getDate() - 7);
          return watched >= lastWeek;
        }

        if (timeFilter === "month") {
          const lastMonth = new Date();
          lastMonth.setMonth(now.getMonth() - 1);
          return watched >= lastMonth;
        }

        if (timeFilter === "year") {
          return watched.getFullYear() === now.getFullYear();
        }

        return true;
      });
    }

    result.sort((a, b) => {
      if (sort === "recent") {
        return (
          new Date(b.watchedAt).getTime() -
          new Date(a.watchedAt).getTime()
        );
      }

      if (sort === "oldest") {
        return (
          new Date(a.watchedAt).getTime() -
          new Date(b.watchedAt).getTime()
        );
      }

      return b.vote_average - a.vote_average;
    });

    return result;
  }, [history, filter, timeFilter, sort, search]);

  const groups = useMemo(() => {
    const grouped: Record<string, HistoryItem[]> = {};

    filteredHistory.forEach((item) => {
      const label = getGroupLabel(item.watchedAt);

      if (!grouped[label]) grouped[label] = [];
      grouped[label].push(item);
    });

    return Object.entries(grouped);
  }, [filteredHistory]);

  const moviesCount = history.filter(
    (item) => item.media_type === "movie"
  ).length;

  const tvCount = history.filter(
    (item) => item.media_type === "tv"
  ).length;

  const mostRecent = history[0];

  const mostWatchedGenre = useMemo(() => {
  const counts: Record<string, number> = {};

  history.forEach((item) => {
    const genres = item.genres || [];

    if (item.isAnime) {
  counts["Animation"] = (counts["Animation"] || 0) + 1;
}

    genres.forEach((genre) => {
      const genreName = typeof genre === "string" ? genre : "";

      if (genreName) {
        counts[genreName] = (counts[genreName] || 0) + 1;
      }
    });
  });

  return (
    Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    "N/A"
  );
}, [history]);

  return (
    <section className="min-h-screen text-white">
      <div className="body py-8">

        {/* HERO */}

        <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#101318] p-6 md:p-10">
          <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full bg-red-700/10 blur-[100px]" />

          <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[3px] text-red-500">
                <Clapperboard size={16} />
                Your Cinematic Journey
              </div>

              <h1 className="text-4xl font-black md:text-5xl">
                Viewing <span className="text-red-600">History</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-white/50">
                Every story you&apos;ve experienced, collected in one
                personal timeline.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/[0.06] bg-black/30 p-4 text-center">
                <BookmarkCheck className="mx-auto mb-2 text-red-500" size={21} />
                <h3 className="text-2xl font-bold">{history.length}</h3>
                <p className="mt-1 text-[10px] text-white/40">Total Watched</p>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-black/30 p-4 text-center">
                <Film className="mx-auto mb-2 text-red-500" size={21} />
                <h3 className="text-2xl font-bold">{moviesCount}</h3>
                <p className="mt-1 text-[10px] text-white/40">Movies</p>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-black/30 p-4 text-center">
                <Tv className="mx-auto mb-2 text-red-500" size={21} />
                <h3 className="text-2xl font-bold">{tvCount}</h3>
                <p className="mt-1 text-[10px] text-white/40">TV Shows</p>
              </div>
            </div>
          </div>
        </div>

        {/* FILTERS */}

        <div className="mt-10 flex flex-col gap-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

            <div>
              <h2 className="text-2xl font-bold">Recently Watched</h2>
              <p className="mt-1 text-xs text-white/40">
                Pick up where your cinematic journey left off.
              </p>
            </div>

            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="flex w-fit items-center gap-2 text-xs text-red-500 transition hover:text-red-400"
              >
                <Trash2 size={15} />
                Clear History
              </button>
            )}
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-white/[0.06] bg-[#101318] p-3 lg:flex-row lg:items-center lg:justify-between">

            <div className="flex flex-wrap gap-2">
              {(["all", "movie", "tv"] as ContentFilter[]).map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold capitalize transition ${
                    filter === item
                      ? "bg-red-700 text-white"
                      : "bg-white/[0.04] text-white/50 hover:bg-white/[0.08]"
                  }`}
                >
                  {item === "all" ? "All" : item === "movie" ? "Movies" : "TV Shows"}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value as TimeFilter)}
                className="rounded-lg border border-white/[0.08] bg-[#08090D] px-3 py-2 text-xs text-white outline-none"
              >
                <option value="all">All Time</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortType)}
                className="rounded-lg border border-white/[0.08] bg-[#08090D] px-3 py-2 text-xs text-white outline-none"
              >
                <option value="recent">Recently Watched</option>
                <option value="oldest">Oldest First</option>
                <option value="rating">Highest Rated</option>
              </select>

              <button
                onClick={() => setView("grid")}
                className={`rounded-lg p-2 ${
                  view === "grid" ? "bg-red-700 text-white" : "bg-white/[0.05] text-white/50"
                }`}
                aria-label="Grid view"
              >
                <Grid2X2 size={17} />
              </button>

              <button
                onClick={() => setView("list")}
                className={`rounded-lg p-2 ${
                  view === "list" ? "bg-red-700 text-white" : "bg-white/[0.05] text-white/50"
                }`}
                aria-label="List view"
              >
                <List size={17} />
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your viewing history..."
              className="w-full rounded-xl border border-white/[0.07] bg-[#101318] py-3 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-red-700/60"
            />
          </div>
        </div>

        {/* HISTORY CONTENT */}

        {history.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-[#101318] px-5 py-20 text-center">
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-red-700/10 text-red-500">
              <Clapperboard size={45} />
            </div>

            <h2 className="text-3xl font-bold">Your Story Starts Here</h2>

            <p className="mt-3 max-w-md text-sm leading-7 text-white/45">
              Your viewing history is waiting to be created. Explore movies
              and TV shows, then mark what you&apos;ve watched to build your
              personal cinematic timeline.
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/movies"
                className="rounded-lg bg-red-700 px-6 py-3 text-sm font-semibold transition hover:bg-red-800"
              >
                Explore Movies
              </Link>

              <Link
                href="/"
                className="rounded-lg border border-white/20 px-6 py-3 text-sm font-semibold transition hover:bg-white/10"
              >
                Discover Trending
              </Link>
            </div>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="mt-10 rounded-xl bg-[#101318] p-12 text-center">
            <Search className="mx-auto mb-4 text-white/30" size={35} />
            <h3 className="text-xl font-bold">No Results Found</h3>
            <p className="mt-2 text-sm text-white/40">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="mt-10 space-y-12">
            {groups.map(([group, items]) => (
              <div key={group}>
                <div className="mb-6 flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full bg-red-600" />
                  <h3 className="text-lg font-bold">{group}</h3>
                  <span className="text-xs text-white/30">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className={view === "grid"
                  ? "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                  : "flex flex-col gap-3"
                }>
                  {items.map((item) => (
                    <div
                      key={`${item.media_type}-${item.id}`}
                      className={`group overflow-hidden rounded-xl border border-white/[0.06] bg-[#101318] transition duration-300 hover:border-red-700/40 ${
                        view === "list" ? "flex gap-4 p-3" : ""
                      }`}
                    >
                      <Link
                        href={`/${item.media_type === "movie" ? "movies" : "tvShow"}/${item.id}`}
                        className={`relative block overflow-hidden bg-[#1b1d24] ${
                          view === "grid"
                            ? "aspect-[2/3] w-full"
                            : "h-32 w-24 shrink-0 rounded-lg sm:h-36 sm:w-28"
                        }`}
                      >
                        {item.poster_path ? (
                          <Image
                            src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
                            alt={item.title}
                            fill
                            sizes={view === "grid" ? "(max-width: 768px) 50vw, 20vw" : "112px"}
                            className="object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-white/30">
                            {item.media_type === "movie" ? <Film size={30} /> : <Tv size={30} />}
                          </div>
                        )}

                        {view === "grid" && (
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                        )}

                        <span className="absolute left-2 top-2 rounded bg-black/70 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
                          {item.media_type === "movie" ? "Movie" : "TV Series"}
                        </span>
                      </Link>

                      <div className={`min-w-0 flex-1 ${view === "grid" ? "p-3" : "flex flex-col justify-center py-1"}`}>
                        <Link
                          href={`/${item.media_type === "movie" ? "movies" : "tvShow"}/${item.id}`}
                        >
                          <h4 className="line-clamp-2 text-sm font-bold transition hover:text-red-500">
                            {item.title}
                          </h4>
                        </Link>

                        <p className="mt-2 text-[11px] text-white/40">
                          {item.release_date?.slice(0, 4) || "N/A"}
                          <span className="mx-2">•</span>
                          {item.genres?.slice(0, 2).join(" • ") || "Uncategorized"}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <span className="flex items-center gap-1 text-xs text-yellow-500">
                            <Star size={13} className="fill-yellow-500" />
                            {item.vote_average?.toFixed(1) || "N/A"}
                          </span>

                          <span className="flex items-center gap-1 text-[10px] text-white/40">
                            <Clock3 size={12} />
                            {formatDateAndTime(item.watchedAt, settings.timeFormat)}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1 text-[10px] text-green-400">
                            <Eye size={13} />
                            Watched
                          </span>

                          <button
                            onClick={() => removeItem(item.id, item.media_type)}
                            title="Remove from history"
                            className="rounded-md p-2 text-white/30 transition hover:bg-red-700/20 hover:text-red-500"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* VIEWING INSIGHTS */}

        {history.length > 0 && (
          <div className="mt-16">
            <div className="mb-5 flex items-center gap-2">
              <Sparkles className="text-red-500" size={20} />
              <h2 className="text-2xl font-bold">Your Viewing Insights</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.06] bg-[#101318] p-6">
                <Film className="mb-4 text-red-500" size={23} />
                <p className="text-xs text-white/40">Movies Watched</p>
                <h3 className="mt-2 text-3xl font-bold">{moviesCount}</h3>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-[#101318] p-6">
                <Tv className="mb-4 text-red-500" size={23} />
                <p className="text-xs text-white/40">TV Shows Watched</p>
                <h3 className="mt-2 text-3xl font-bold">{tvCount}</h3>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-[#101318] p-6">
                <CalendarDays className="mb-4 text-red-500" size={23} />
                <p className="text-xs text-white/40">Most Watched Genre</p>
                <h3 className="mt-2 text-2xl font-bold">{mostWatchedGenre}</h3>
              </div>
            </div>

            {mostRecent && (
              <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#101318] p-5">
                <p className="text-xs text-white/40">Most Recent Watch</p>
                <h3 className="mt-2 font-bold">{mostRecent.title}</h3>
                <p className="mt-1 text-xs text-white/40">
                  {formatDateAndTime(mostRecent.watchedAt, settings.timeFormat)}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
