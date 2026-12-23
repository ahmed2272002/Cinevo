"use client";
import type { DetailView } from "@/Types/detailView.type";
import Image from "next/image";
import Link from "next/link";
import { Play, Star } from "lucide-react";
import moment from "moment";
import { Button } from "../ui/button";
import HistoryButton from "../History/HistoryButton";
import FavoriteButton from "../common/FavoriteButton";
import WatchlistHeroButton from "../common/WatchlistHeroButton";

export default function HeroAnimeDetails({ response }: { response: DetailView }) {
  const genres = response.genres?.map((g) => g.name).join(" • ");
  const title = response.name || response.title || "Untitled";
  const date = response.first_air_date || response.release_date;
  const isMovie = response._media_type === "movie";

  return (
    <section className="relative min-h-[640px] overflow-hidden bg-black md:min-h-0">
      {response.backdrop_path ? (
        <Image
          src={`https://image.tmdb.org/t/p/original${response.backdrop_path}`}
          fill
          priority
          quality={100}
          className="object-cover"
          alt={title}
        />
      ) : (
        <div className="absolute inset-0 bg-zinc-900" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#101014] via-transparent to-transparent" />

      <div className="relative z-10 container mx-auto flex min-h-full flex-col items-start gap-5 pt-24 pb-10 md:flex-row md:items-end md:gap-8 md:pt-32">
        {response.poster_path ? (
          <Image
            src={`https://image.tmdb.org/t/p/w500${response.poster_path}`}
            width={250}
            height={375}
            className="rounded-md object-cover shrink-0 hidden md:block"
            alt={title}
          />
        ) : null}

        <div className="w-full min-w-0 flex-1 space-y-4">
          <h1 className="break-words font-black text-3xl text-white sm:text-4xl lg:text-5xl">{title}</h1>
          {response.tagline && <p className="text-white/70 italic">{response.tagline}</p>}

          <div className="flex flex-wrap gap-2 items-center text-white">
            <span className="bg-red-700 px-2 py-1 flex gap-1 items-center font-semibold rounded-md">
              <Star className="fill-white" size={17} />
              {response.vote_average ? response.vote_average.toFixed(1) : "N/A"}
            </span>
            <span>{date ? moment(date).format("YYYY") : "N/A"}</span>
            <span>•</span>
            {isMovie ? (
              <>
                <span>{response.runtime || "N/A"} min</span>
                <span>•</span>
                <span>Movie</span>
              </>
            ) : (
              <>
                <span>{response.number_of_seasons} Seasons</span>
                <span>•</span>
                <span>{response.number_of_episodes} Episodes</span>
              </>
            )}
          </div>

          <p className="text-white/80">{genres}</p>
          <p className="max-w-3xl break-words text-white font-medium leading-7">{response.overview}</p>

          <div className="flex flex-wrap gap-2 pt-2 sm:gap-3">
            <Link href={`/anime/${response.id}/watch?type=${isMovie ? "movie" : "tv"}`}>
              <Button className="text-white p-5 rounded-md bg-red-700 hover:bg-red-800">
                <Play className="fill-white" /> Watch Now
              </Button>
            </Link>
            <WatchlistHeroButton id={response.id} mediaType={isMovie ? "movie" : "tv"} />
            <FavoriteButton id={response.id} mediaType={isMovie ? "movie" : "tv"} />
            <HistoryButton  item={{    id: response.id, media_type: isMovie ? "movie" : "tv",    title,    poster_path: response.poster_path ?? null,    backdrop_path: response.backdrop_path ?? null,    overview: response.overview || "",    vote_average: response.vote_average || 0,    release_date: date || "",    genres: response.genres?.map((genre) => genre.name) || [], isAnime: true, }}/>
          </div>
        </div>
      </div>
    </section>
  );
}
