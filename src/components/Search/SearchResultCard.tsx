"use client";

import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { useState } from "react";
import FavoriteButton from "@/components/common/FavoriteButton";
import WatchListButton from "@/components/common/WatchListButton";
import type { SearchMediaResult } from "@/Types/search.type";

export function isAnimeResult(item: SearchMediaResult) {
  return (
    item.genre_ids?.includes(16) === true &&
    (item.original_language === "ja" || item.origin_country?.includes("JP"))
  );
}

function getTitle(item: SearchMediaResult) {
  return (
    item.title ||
    item.name ||
    item.original_title ||
    item.original_name ||
    "Untitled"
  );
}

function getReleaseYear(item: SearchMediaResult) {
  const date = item.release_date || item.first_air_date;
  return date?.slice(0, 4) || "Year unavailable";
}

function getDetailsPath(item: SearchMediaResult) {
  if (isAnimeResult(item)) return `/anime/${item.id}?type=${item.media_type}`;
  return item.media_type === "movie"
    ? `/movies/${item.id}`
    : `/tvShow/${item.id}`;
}

export default function SearchResultCard({
  item,
}: {
  item: SearchMediaResult;
}) {
  const [posterFailed, setPosterFailed] = useState(false);
  const title = getTitle(item);
  const isAnime = isAnimeResult(item);
  const mediaLabel = isAnime
    ? item.media_type === "movie"
      ? "Anime Movie"
      : "Anime Series"
    : item.media_type === "movie"
      ? "Movie"
      : "TV Show";

  return (
    <article className="group relative min-w-0">
      <Link href={getDetailsPath(item)} className="block">
        <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-[#15171d]">
          {item.poster_path && !posterFailed ? (
            <Image
              src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
              alt={`${title} poster`}
              fill
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 28vw, 18vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              onError={() => setPosterFailed(true)}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-800 to-[#101318] px-4 text-center text-sm text-white/50">
              Poster unavailable
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent" />
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/75 px-2 py-1 text-xs font-bold text-white">
            <Star size={14} className="fill-amber-400 text-amber-400" />
            {item.vote_average > 0
              ? item.vote_average.toFixed(1)
              : "N/A"}
          </span>
          <span className="absolute right-2 top-2 rounded-full bg-black/75 px-2 py-1 text-xs font-semibold text-white">
            {getReleaseYear(item)}
          </span>
        </div>
        <div className="pt-3">
          <h2 className="line-clamp-2 min-h-11 font-heading text-sm font-bold text-white transition-colors group-hover:text-red-400 sm:text-base">
            {title}
          </h2>
          <p className="mt-1 text-xs text-white/55">{mediaLabel}</p>
        </div>
      </Link>

      <FavoriteButton
        id={item.id}
        mediaType={item.media_type}
        className="absolute right-2 top-14 z-20"
      />
      <WatchListButton
        id={item.id}
        mediaType={item.media_type}
        className="absolute right-2 top-28 z-20"
      />
    </article>
  );
}
