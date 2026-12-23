"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import {
  GetCurrentFavoriteIds,
  TmdbMediaType,
  UpdateFavorite,
} from "@/services/auth.services";

type FavoriteEventDetail = {
  id: number;
  mediaType: TmdbMediaType;
  favorite: boolean;
};

const FAVORITES_UPDATED_EVENT = "cinevo-favorites-updated";

let favoriteIds: Set<string> | null = null;
let favoriteIdsPromise: Promise<Set<string> | null> | null = null;
let authListenerAdded = false;

function getFavoriteKey(id: number, mediaType: TmdbMediaType) {
  return `${mediaType}:${id}`;
}

function loadFavoriteIds() {
  if (!authListenerAdded && typeof window !== "undefined") {
    window.addEventListener("cinevo-auth-updated", () => {
      favoriteIds = null;
      favoriteIdsPromise = null;
    });
    authListenerAdded = true;
  }

  if (!favoriteIdsPromise) {
    favoriteIdsPromise = GetCurrentFavoriteIds().then((result) => {
      if (!result.success) {
        favoriteIdsPromise = null;
        return null;
      }

      favoriteIds = new Set(result.ids);
      return favoriteIds;
    }).catch((error) => {
      favoriteIdsPromise = null;
      throw error;
    });
  }

  return favoriteIdsPromise;
}

export default function FavoriteButton({
  id,
  mediaType,
  className = "",
}: {
  id: number;
  mediaType: TmdbMediaType;
  className?: string;
}) {
  const router = useRouter();
  const [favorited, setFavorited] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusLoaded, setStatusLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    loadFavoriteIds()
      .then((ids) => {
        if (active && ids) {
          setFavorited(ids.has(getFavoriteKey(id, mediaType)));
        }
        if (active) setStatusLoaded(true);
      })
      .catch((loadError) => {
        console.error("Favorite Status Error:", loadError);
        if (active) {
          setError("Could not load favorite status.");
          setStatusLoaded(true);
        }
      });

    function handleFavoritesUpdated(event: Event) {
      const detail = (event as CustomEvent<FavoriteEventDetail>).detail;
      if (detail?.id === id && detail.mediaType === mediaType) {
        setFavorited(detail.favorite);
      }
    }

    window.addEventListener(FAVORITES_UPDATED_EVENT, handleFavoritesUpdated);

    return () => {
      active = false;
      window.removeEventListener(FAVORITES_UPDATED_EVENT, handleFavoritesUpdated);
    };
  }, [id, mediaType]);

  async function toggleFavorite() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const nextFavorite = !favorited;
      const result = await UpdateFavorite(id, mediaType, nextFavorite);

      if (result.unauthenticated) {
        router.push("/login");
        return;
      }

      if (!result.success) {
        setError(result.message || "Unable to update favorites.");
        return;
      }

      let ids = await loadFavoriteIds();
      if (!ids) {
        favoriteIdsPromise = null;
        ids = await loadFavoriteIds();
      }
      if (ids) {
        const key = getFavoriteKey(id, mediaType);
        if (nextFavorite) ids.add(key);
        else ids.delete(key);
      }

      setFavorited(nextFavorite);
      window.dispatchEvent(
        new CustomEvent<FavoriteEventDetail>(FAVORITES_UPDATED_EVENT, {
          detail: { id, mediaType, favorite: nextFavorite },
        })
      );
    } catch (toggleError) {
      console.error("Favorite Update Error:", toggleError);
      setError("Unable to update favorites. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={toggleFavorite}
        disabled={loading || !statusLoaded}
        aria-label={error || (favorited ? "Remove from favorites" : "Add to favorites")}
        aria-pressed={favorited}
        title={error || (favorited ? "Remove from favorites" : "Add to favorites")}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-white/20 disabled:cursor-wait disabled:opacity-70 ${
          favorited ? "text-red-600" : "text-white"
        } ${className}`}
      >
        <Heart
          size={20}
          className={`transition-colors duration-200 ${favorited ? "fill-red-600 text-red-600" : "fill-transparent text-white"}`}
        />
      </button>
      {error && <span className="sr-only" role="status">{error}</span>}
    </>
  );
}
