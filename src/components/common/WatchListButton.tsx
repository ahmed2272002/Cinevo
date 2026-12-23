"use client";

import { Bookmark } from "lucide-react";
import { TmdbMediaType } from "@/services/auth.services";
import { useWatchlist } from "@/components/common/useWatchlist";

export default function WatchListButton({
  id,
  mediaType,
  className = "",
}: {
  id: number;
  mediaType: TmdbMediaType;
  className?: string;
}) {
  const { inWatchlist, loading, statusLoaded, error, toggleWatchlist } =
    useWatchlist(id, mediaType);

  return (
    <>
      <button
        type="button"
        onClick={toggleWatchlist}
        disabled={loading || !statusLoaded}
        aria-label={
          error || (inWatchlist ? "Remove from watchlist" : "Add to watchlist")
        }
        aria-pressed={inWatchlist}
        title={
          error || (inWatchlist ? "Remove from watchlist" : "Add to watchlist")
        }
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-white/20 disabled:cursor-wait disabled:opacity-70 ${
          inWatchlist ? "text-yellow-600" : "text-white"
        } ${className}`}
      >
        <Bookmark
          size={20}
          className={`transition-colors duration-200 ${
            inWatchlist
              ? "fill-yellow-600 text-yellow-600"
              : "fill-transparent text-white"
          }`}
        />
      </button>
      {error && <span className="sr-only" role="status">{error}</span>}
    </>
  );
}
