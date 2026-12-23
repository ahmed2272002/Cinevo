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

import { TvSeriesIF } from "@/Types/series.type";
import getTvSeries from "@/services/tvSeries.services";
import { useSettings } from "@/contexts/SettingsContext";
import { getTmdbLocale } from "@/lib/tmdbLanguage";
import { getPreferredGenreIds, TV_GENRES as PREFERRED_TV_GENRES } from "@/lib/tmdbGenres";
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
};

const genreMap: Record<string, number> = {
    "Action & Adventure": 10759,
    Animation: 16,
    Comedy: 35,
    Crime: 80,
    Drama: 18,
    Mystery: 9648,
    "Sci-Fi & Fantasy": 10765,
    Family: 10751,
  }

export default function BodySectionTvShows({ AllSeries }: { AllSeries: TvSeriesIF }) {
  const { settings } = useSettings();
  const [requestError, setRequestError] = useState(false);
  const [retry, setRetry] = useState(0);
  const tmdbLanguage = getTmdbLocale(settings.language);
  const [ActiveGenre, setActiveGenre] = useState("All");
  const genres = ["All", "Action & Adventure", "Animation", "Comedy", "Crime", "Drama", "Mystery", "Sci-Fi & Fantasy", "Family"];
  const [Series, setSeries] = useState(AllSeries.results)
  const imageUrl = "https://image.tmdb.org/t/p/w500";

  const [CurrentPage, setCurrentPage] = useState(AllSeries.page);
  const [totalPages, setTotalPages] = useState(AllSeries.total_pages)
  const visiblePages = Math.min(5, totalPages);
  const start = Math.max(1, Math.min(CurrentPage - 2, totalPages - visiblePages + 1));
  const pages = Array.from({ length: visiblePages }, (_, i) => start + i);

useEffect(() => {
    let active = true;
    const preferredGenreIds = getPreferredGenreIds(settings.preferredGenres, PREFERRED_TV_GENRES)
    const genreId = ActiveGenre === 'All'
      ? preferredGenreIds
      : genreMap[ActiveGenre]
    getTvSeries(CurrentPage, genreId, tmdbLanguage, settings.adultContent).then((data) => {
      if (!active) return;
      setRequestError(false);
      setSeries(data.results)
      setTotalPages(data.total_pages)
    }).catch(() => { if (active) setRequestError(true) });
    return () => { active = false };
  }, [CurrentPage, ActiveGenre, tmdbLanguage, settings.adultContent, settings.preferredGenres, retry])

  return (
    <>
      <section className=" bg-black py-10">
        {requestError && <p role="alert" className="text-white">Unable to load titles. <button type="button" className="underline" onClick={() => setRetry(value => value + 1)}>Retry</button></p>}
        <div className="container mx-auto">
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
            {ActiveGenre} TV Shows
          </h2>

          <div className=" p-3 mt-10">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {Series.map((serie) => (
                <React.Fragment key={serie.id}>
                  <div className="relative min-w-0">
                    <Link href={`/tvShow/${serie.id}`}>
                      <div className="image relative">
                        {serie.poster_path ? (
                          <Image
                            src={`${imageUrl}${serie.poster_path}`}
                            className="object-cover w-full h-auto aspect-[2/3]"
                            width={200}
                            height={300}
                            alt={serie.name}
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
                          {serie.first_air_date ? moment(serie.first_air_date).format("YYYY") : "N/A"}
                        </span>
                      </div>
                      <h2 className="mt-1 break-words text-center font-serif text-sm text-white sm:text-base">
                        {serie.name}
                      </h2>
                      <p className="mt-1 break-words text-center text-xs text-white/60">
                        {serie.genre_ids?.map((id) => TV_GENRES[id]).filter(Boolean).slice(0, 2).join(' • ')}
                      </p>
                    </Link>
                    <FavoriteButton
                      id={serie.id}
                      mediaType="tv"
                      className="absolute right-2 top-14 z-10"
                    />
                    <WatchListButton
                      id={serie.id}
                      mediaType="tv"
                      className="absolute right-2 top-28 z-10"
                    />
                  </div>
                </React.Fragment>
              ))}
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