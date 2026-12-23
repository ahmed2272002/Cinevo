"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  GetCurrentWatchlistIds,
  TmdbMediaType,
  UpdateWatchlist,
} from "@/services/auth.services";

type WatchlistEventDetail = {
  id: number;
  mediaType: TmdbMediaType;
  watchlist: boolean;
};

const WATCHLIST_UPDATED_EVENT = "cinevo-watchlist-updated";

let watchlistIds: Set<string> | null = null;
let watchlistIdsPromise: Promise<Set<string> | null> | null = null;
let authListenerAdded = false;

function getWatchlistKey(id: number, mediaType: TmdbMediaType) {
  return `${mediaType}:${id}`;
}

function loadWatchlistIds() {
  if (!authListenerAdded && typeof window !== "undefined") {
    window.addEventListener("cinevo-auth-updated", () => {
      watchlistIds = null;
      watchlistIdsPromise = null;
    });
    authListenerAdded = true;
  }

  if (!watchlistIdsPromise) {
    watchlistIdsPromise = GetCurrentWatchlistIds()
      .then((result) => {
        if (!result.success) {
          watchlistIdsPromise = null;
          return null;
        }

        watchlistIds = new Set(result.ids);
        return watchlistIds;
      })
      .catch((error) => {
        watchlistIdsPromise = null;
        throw error;
      });
  }

  return watchlistIdsPromise;
}

export function useWatchlist(id: number, mediaType: TmdbMediaType) {
  const router = useRouter();
  const [inWatchlist, setInWatchlist] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusLoaded, setStatusLoaded] = useState(false);
  const [error, setError] = useState("");
  const requestInFlight = useRef(false);

  const refreshStatus = useCallback(async () => {
    setStatusLoaded(false);

    try {
      const ids = await loadWatchlistIds();
      setInWatchlist(ids?.has(getWatchlistKey(id, mediaType)) ?? false);
    } catch (loadError) {
      console.error("Watchlist Status Error:", loadError);
      setError("Could not load watchlist status.");
    } finally {
      setStatusLoaded(true);
    }
  }, [id, mediaType]);

  useEffect(() => {
    let active = true;

    loadWatchlistIds()
      .then((ids) => {
        if (active) {
          setInWatchlist(ids?.has(getWatchlistKey(id, mediaType)) ?? false);
          setStatusLoaded(true);
        }
      })
      .catch((loadError) => {
        console.error("Watchlist Status Error:", loadError);
        if (active) {
          setError("Could not load watchlist status.");
          setStatusLoaded(true);
        }
      });

    function handleWatchlistUpdated(event: Event) {
      const detail = (event as CustomEvent<WatchlistEventDetail>).detail;
      if (detail?.id === id && detail.mediaType === mediaType) {
        setInWatchlist(detail.watchlist);
      }
    }

    function handleAuthUpdated() {
      void refreshStatus();
    }

    window.addEventListener(WATCHLIST_UPDATED_EVENT, handleWatchlistUpdated);
    window.addEventListener("cinevo-auth-updated", handleAuthUpdated);

    return () => {
      active = false;
      window.removeEventListener(WATCHLIST_UPDATED_EVENT, handleWatchlistUpdated);
      window.removeEventListener("cinevo-auth-updated", handleAuthUpdated);
    };
  }, [id, mediaType, refreshStatus]);

  async function toggleWatchlist() {
    if (requestInFlight.current || !statusLoaded) return;

    requestInFlight.current = true;
    setLoading(true);
    setError("");

    try {
      const nextState = !inWatchlist;
      const result = await UpdateWatchlist(id, mediaType, nextState);

      if (result.unauthenticated) {
        router.push("/login");
        return;
      }

      if (!result.success) {
        setError(result.message || "Unable to update the watchlist.");
        return;
      }

      let ids = await loadWatchlistIds();
      if (!ids) {
        watchlistIdsPromise = null;
        ids = await loadWatchlistIds();
      }
      if (ids) {
        const key = getWatchlistKey(id, mediaType);
        if (nextState) ids.add(key);
        else ids.delete(key);
      }

      setInWatchlist(nextState);
      window.dispatchEvent(
        new CustomEvent<WatchlistEventDetail>(WATCHLIST_UPDATED_EVENT, {
          detail: { id, mediaType, watchlist: nextState },
        })
      );
    } catch (toggleError) {
      console.error("Watchlist Update Error:", toggleError);
      setError("Unable to update the watchlist. Please try again.");
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  }

  return { inWatchlist, loading, statusLoaded, error, toggleWatchlist };
}
