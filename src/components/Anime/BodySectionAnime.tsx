"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import Image from "next/image";
import { Star } from "lucide-react";
import moment from "moment";
import Link from "next/link";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "../ui/pagination";

import { TvSeriesIF, Result } from "@/Types/series.type";
import type { MoviesIf } from "@/Types/movies.type";
import { getAnime, getAnimeMovies } from "@/services/anime.services";
import { useSettings } from "@/contexts/SettingsContext";
import { getTmdbLocale } from "@/lib/tmdbLanguage";
import FavoriteButton from "@/components/common/FavoriteButton";
import WatchListButton from "@/components/common/WatchListButton";

const TV_GENRES: Record<number, string> = {
  10759: "Action & Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  10762: "Kids",
  9648: "Mystery",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
  37: "Western",
  28: "Action",
  12: "Adventure",
  14: "Fantasy",
  878: "Sci-Fi",
};

const genreMapSeries: Record<string, number> = {
    "Action & Adventure": 10759,
    Animation: 16,
    Comedy: 35,
    Crime: 80,
    Drama: 18,
    Mystery: 9648,
    "Sci-Fi & Fantasy": 10765,
    Family: 10751,
  }

const genreMapMovies: Record<string, number> = {
    "Action & Adventure": 28,
    Animation: 16,
    Comedy: 35,
    Crime: 80,
    Drama: 18,
    Mystery: 9648,
    "Sci-Fi & Fantasy": 878,
    Family: 10751,
  }

export default function BodySectionAnime({ AllAnime }: { AllAnime: TvSeriesIF }) {
  const { settings } = useSettings();
  const [requestError, setRequestError] = useState(false);
  const [retry, setRetry] = useState(0);
  const tmdbLanguage = getTmdbLocale(settings.language);
  const [ActiveGenre, setActiveGenre] = useState("All");
  const [Type, setType] = useState<"series" | "movies">("series");
  const genres = ["All", "Action & Adventure", "Animation", "Comedy", "Crime", "Drama", "Mystery", "Sci-Fi & Fantasy", "Family"];
  const [Series, setSeries] = useState<Array<Result | MoviesIf>>(AllAnime.results)
  const imageUrl = "https://image.tmdb.org/t/p/w500";

  const [CurrentPage, setCurrentPage] = useState(AllAnime.page);
  const [totalPages, setTotalPages] = useState(AllAnime.total_pages)
  const visiblePages = Math.min(5, totalPages);
  const start = Math.max(1, Math.min(CurrentPage - 2, totalPages - visiblePages + 1));
  const pages = Array.from({ length: visiblePages }, (_, i) => start + i);


  useEffect(() => {
    let active = true;
    if (!settings.anime) return
    const genreMap = Type === "series" ? genreMapSeries : genreMapMovies
    const genreId = ActiveGenre === 'All' ? undefined : genreMap[ActiveGenre]
    const fetcher = Type === "series" ? getAnime : getAnimeMovies
    fetcher(CurrentPage, genreId, tmdbLanguage, settings.adultContent).then((data) => {
      if (!active) return;
      setRequestError(false);
      setSeries(data.results)
      setTotalPages(data.total_pages)
    }).catch(() => { if (active) setRequestError(true) });
    return () => { active = false };
  }, [CurrentPage, ActiveGenre, Type, tmdbLanguage, settings.adultContent, settings.anime, retry])

  if (!settings.anime) return null

  return (
    <>
      <section className=" bg-black py-10">
        {requestError && <p role="alert" className="text-white">Unable to load titles. <button type="button" className="underline" onClick={() => setRetry(value => value + 1)}>Retry</button></p>}
        <div className="container mx-auto px-4">
          {/* قسمين: مسلسلات / أفلام - نفس ستايل زرار الجانرا */}
          <div className="flex items-center gap-2 flex-wrap mb-4">
            <Button
              onClick={() => { setType("series"); setCurrentPage(1); setActiveGenre("All") }}
              className={`px-4 border ${Type === "series" ? "bg-red-700 border-red-700" : "bg-black border-white"}`}
            >
              Anime Series
            </Button>
            <Button
              onClick={() => { setType("movies"); setCurrentPage(1); setActiveGenre("All") }}
              className={`px-4 border ${Type === "movies" ? "bg-red-700 border-red-700" : "bg-black border-white"}`}
            >
              Anime Movies
            </Button>
          </div>

          <div className=" flex items-center gap-2 flex-wrap">
            {genres.map((genre, index) => (
              <React.Fragment key={index}>
                <Button
                  onClick={() => { setActiveGenre(genre); setCurrentPage(1) }}
                  className={`px-3 border ${ActiveGenre === genre ? "bg-red-700 border-red-700" : "bg-black border-white"}`}
                >
                  {genre}
                </Button>
              </React.Fragment>
            ))}
          </div>
          <h2 className="relative my-7 w-fit text-2xl font-bold text-white after:absolute after:-bottom-1.5 after:block after:h-0.5 after:w-[70%] after:bg-red-700 sm:text-3xl lg:text-4xl">
            {ActiveGenre} {Type === "series" ? "Anime Series" : "Anime Movies"}
          </h2>

          <div className=" p-3 mt-10">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {Series.map((serie) => {
                const title = "name" in serie ? serie.name : serie.title;
                const date = "first_air_date" in serie ? serie.first_air_date : serie.release_date;
                return (
                <React.Fragment key={serie.id}>
                  <div className="relative min-w-0">
                    <Link href={`/anime/${serie.id}?type=${Type === "movies" ? "movie" : "tv"}`}>
                      <div className="image relative">
                        {serie.poster_path ? (
                          <Image
                            src={`${imageUrl}${serie.poster_path}`}
                            className="object-cover w-full h-auto aspect-[2/3]"
                            width={200}
                            height={300}
                            alt={title}
                          />
                        ) : (
                          <div className="w-full aspect-[2/3] bg-zinc-800 flex justify-center items-center text-white text-sm">No Image</div>
                        )}
                        <span className="absolute left-2 top-2 flex items-center gap-1 rounded-2xl bg-[#000000a7] px-2 py-1 text-[10px] font-bold text-white sm:text-xs">
                          <Star
                            className="text-amber-400 fill-amber-400"
                            size={15}
                          />
                          {serie.vote_average ? serie.vote_average.toFixed(1) : "N/A"}
                        </span>
                        <span className="absolute right-2 top-2 flex items-center gap-1 rounded-2xl bg-[#000000a7] px-2 py-1 text-[10px] font-bold text-white sm:text-xs">
                          {date ? moment(date).format("YYYY") : "N/A"}
                        </span>
                      </div>
                      <h2 className="mt-1 break-words text-center font-serif text-sm text-white sm:text-base">
                        {title}
                      </h2>
                      <p className="mt-1 break-words text-center text-xs text-white/60">
                        {serie.genre_ids?.map((id: number) => TV_GENRES[id]).filter(Boolean).slice(0, 2).join(' • ')}
                      </p>
                    </Link>
                    <FavoriteButton
                      id={serie.id}
                      mediaType={Type === "movies" ? "movie" : "tv"}
                      className="absolute right-2 top-14 z-10"
                    />
                    <WatchListButton
                      id={serie.id}
                      mediaType={Type === "movies" ? "movie" : "tv"}
                      className="absolute right-2 top-28 z-10"
                    />
                  </div>
                </React.Fragment>
                )
              })}
            </div>

            <div className="pages-number mt-10 flex justify-center">
              <Pagination>
                <PaginationContent>
                  {pages.map((page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage(page);
                        }}
                        className={
                          CurrentPage === page
                            ? "bg-red-700 text-white border-red-700 hover:bg-red-700 hover:text-white rounded-md"
                            : "bg-white text-black hover:bg-white hover:text-black rounded-md"
                        }
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                </PaginationContent>
              </Pagination>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
