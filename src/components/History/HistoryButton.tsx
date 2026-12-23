
"use client";

import { useSyncExternalStore } from "react";
import { Check, Eye } from "lucide-react";

export type HistoryItem = {
  id: number;
  media_type: "movie" | "tv";
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  release_date: string;
  genres: string[];
  watchedAt: string;
  isAnime?: boolean;
};

const HISTORY_KEY = "cinevo_watch_history";

function subscribeToHistory(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("cinevo-history-updated", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("cinevo-history-updated", callback);
  };
}

function getServerWatched() {
  return false;
}

export default function HistoryButton({
  item,
}: {
  item: Omit<HistoryItem, "watchedAt">;
}) {
  const watched = useSyncExternalStore(subscribeToHistory, () => {
    try {
      const history: HistoryItem[] = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      return Array.isArray(history) && history.some(
        entry => entry.id === item.id && entry.media_type === item.media_type
      );
    } catch {
      return false;
    }
  }, getServerWatched);

  function markAsWatched() {
    const history: HistoryItem[] = JSON.parse(
      localStorage.getItem(HISTORY_KEY) || "[]"
    );

    const updatedItem: HistoryItem = {
      ...item,
      watchedAt: new Date().toISOString(),
    };

    const filtered = history.filter(
      (entry) =>
        !(
          entry.id === item.id &&
          entry.media_type === item.media_type
        )
    );

    const updatedHistory = [updatedItem, ...filtered];

    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(updatedHistory)
    );

    window.dispatchEvent(new Event("cinevo-history-updated"));
  }

  return (
    <button
      onClick={markAsWatched}
      disabled={watched}
      className={`flex items-center gap-2 text-[13px] px-4 py-2.5 rounded-md border-2 transition-all ${
        watched
          ? "bg-green-700/20 border-green-600 text-green-400 cursor-default"
          : "border-white/40 text-white hover:bg-red-700 hover:border-red-700"
      }`}
    >
      {watched ? <Check size={18} /> : <Eye size={18} />}
      {watched ? "Watched" : "Mark as Watched"}
    </button>
  );
}
