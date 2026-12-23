
"use client";

import { PopularTvShowIF } from "@/Types/PopularTvShow.type";
import { top10IF } from "@/Types/top10.type";
import { TrendIF } from "@/Types/trending.type";
import { upComingMoviesIF } from "@/Types/upComingMovies.type";
import { Anton } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { useSettings } from "@/contexts/SettingsContext";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
});

export default function BodyHome({resTop10,resTrending,resUpcomingMovies , resPopularTvShow}: {resTop10: top10IF[]; resTrending: TrendIF[] ; resUpcomingMovies : upComingMoviesIF[] , resPopularTvShow:PopularTvShowIF[]}) {
    const { settings } = useSettings();
    const ImagePath = "https://image.tmdb.org/t/p/original";
    
    const [loadedImages, setLoadedImages] = useState<number[]>([]);

    function getDetailsPath(item: TrendIF) {
        if (item.media_type === "movie") {
            return `/movies/${item.id}`;
        }
      
        if (item.media_type === "tv") {
            const isAnime =
            item.original_language === "ja" &&
            item.genre_ids?.includes(16);
      
            return isAnime
            ? `/anime/${item.id}?type=tv`
            : `/tvShow/${item.id}`;
        }

  return "/";
}

  return (
    <section className="bg-[#0c0c0c] py-15">
      <div className="container mx-auto">
        <div className="body">
          {/* top 10 */}
          {settings.movies && <>
          <h2
            className={`${anton.className} text-5xl tracking-widest [-webkit-text-fill-color:#0c0c0c] [-webkit-text-stroke:2px_#dc2626] sm:text-7xl`}
          >
            TOP 10
          </h2>

          <div className="my-10 p-2 flex items-center gap-8 w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {resTop10.map((top, index) => (
              <div
                key={top.id}
                className="relative w-[130px] shrink-0 sm:w-[calc(33.333%_-_16px)] md:w-[calc(25%_-_16px)] lg:w-[calc(16.6%_-_16px)]"
              >
                <Link href={`/movies/${top.id}`} className="block">
                  <div className="relative flex h-[210px] items-end overflow-hidden sm:h-[250px]">
                  <span
                    className={`${anton.className} relative z-10 text-7xl [-webkit-text-fill-color:#0c0c0c] tracking-widest [-webkit-text-stroke:2px_#dc2626]`}
                  >
                    {index + 1}
                  </span>

                  {/* Loading Skeleton */}
                  {!loadedImages.includes(top.id) && (
                    <div className="absolute left-[22px] top-0 w-[calc(100%-11px)] h-full bg-zinc-800 animate-pulse rounded-md" />
                  )}

                  {/* Movie Image */}
                  <Image
                    src={`${ImagePath}${top.poster_path}`}
                    width={150}
                    height={250}
                    onLoad={() => {
                      setLoadedImages((prev) =>
                        prev.includes(top.id) ? prev : [...prev, top.id],
                      );
                    }}
                    className={`object-cover absolute left-[22px] top-0 h-full w-[calc(100%-11px)] transition-opacity duration-500 ${
                      loadedImages.includes(top.id)
                        ? "opacity-100"
                        : "opacity-0"
                    }`}
                    alt={top.title}
                  />
                  </div>
                </Link>
              </div>
            ))}
          </div>

          </>
          }

          {/* Trending */}
          <h2 className={`text-2xl text-white w-fit block mt-20 relative after:block after:absolute after:w-[70%] after:-bottom-2 after:left-0 after:h-[2px] after:bg-red-700 sm:text-3xl lg:text-4xl`}>Trending</h2>

          <div className="my-10 p-2 flex items-center gap-4 w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {resTrending
              .filter((trend) =>
                (settings.movies || trend.media_type !== "movie") &&
                (
                  settings.tvShows ||
                  trend.media_type !== "tv" ||
                  (
                    trend.original_language === "ja" &&
                    trend.genre_ids?.includes(16)
                  )
                ) &&
                (
                  settings.anime ||
                  trend.original_language !== "ja" ||
                  !trend.genre_ids?.includes(16)
                )
              )
              .map((trend) => (
              <div
                key={trend.id}
                className="relative w-[150px] shrink-0 sm:w-[calc(33.333%_-_16px)] md:w-[calc(25%_-_16px)] lg:w-[calc(20%_-_16px)]"
              >
                <Link href={getDetailsPath(trend)} className="block">
                  <div className="relative flex h-[240px] w-full items-end overflow-hidden sm:h-[300px]">
                  {/* Loading Skeleton */}
                  {!loadedImages.includes(trend.id) && (
                    <div className="absolute inset-0 w-full h-full bg-zinc-800 animate-pulse" />
                  )}

                  {/* Movie Image */}
                  <Image
                    src={`${ImagePath}${trend.poster_path}`}
                    width={150}
                    height={250}
                    onLoad={() => {
                      setLoadedImages((prev) =>
                        prev.includes(trend.id) ? prev : [...prev, trend.id],
                      );
                    }}
                    className={`object-cover absolute inset-0 h-full w-full transition-opacity duration-500 ${
                      loadedImages.includes(trend.id)
                        ? "opacity-100"
                        : "opacity-0"
                    }`}
                    alt={trend.title!}
                  />
                  </div>
                </Link>
              </div>
            ))}
          </div>


          {/* Upcoming Movies */}
          {settings.movies && <>
          <h2 className={`text-2xl text-white w-fit block mt-20 relative after:block after:absolute after:w-[70%] after:-bottom-2 after:left-0 after:h-[2px] after:bg-red-700 sm:text-3xl lg:text-4xl`}>Upcoming Movies</h2>

          <div className="my-10 p-2 flex items-center gap-4 w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {resUpcomingMovies.map((comeMovie) => (
              <div
                key={comeMovie.id}
                className="relative w-[150px] shrink-0 sm:w-[calc(33.333%_-_16px)] md:w-[calc(25%_-_16px)] lg:w-[calc(20%_-_16px)]"
              >
                <Link href={`/movies/${comeMovie.id}`} className="block">
                  <div className="relative flex h-[240px] w-full items-end overflow-hidden sm:h-[300px]">
                  {/* Loading Skeleton */}
                  {!loadedImages.includes(comeMovie.id) && (
                    <div className="absolute inset-0 w-full h-full bg-zinc-800 animate-pulse" />
                  )}

                  {/* Movie Image */}
                  <Image
                    src={`${ImagePath}${comeMovie.poster_path}`}
                    width={150}
                    height={250}
                    onLoad={() => {
                      setLoadedImages((prev) =>
                        prev.includes(comeMovie.id) ? prev : [...prev, comeMovie.id],
                      );
                    }}
                    className={`object-cover absolute inset-0 h-full w-full transition-opacity duration-500 ${
                      loadedImages.includes(comeMovie.id)
                        ? "opacity-100"
                        : "opacity-0"
                    }`}
                    alt={comeMovie.title!}
                  />
                  </div>
                </Link>
              </div>
            ))}
          </div>

          </>
          }

          {/* popular tvShow */}
          {settings.tvShows && <>
          <h2 className={`text-2xl text-white w-fit block mt-20 relative after:block after:absolute after:w-[70%] after:-bottom-2 after:left-0 after:h-[2px] after:bg-red-700 sm:text-3xl lg:text-4xl`}>Popular TvShows</h2>

          <div className="my-10 p-2 flex items-center gap-4 w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {resPopularTvShow.map((tvShow) => (
              <div
                key={tvShow.id}
                className="relative w-[150px] shrink-0 sm:w-[calc(33.333%_-_16px)] md:w-[calc(25%_-_16px)] lg:w-[calc(20%_-_16px)]"
              >
                <Link href={`/tvShow/${tvShow.id}`} className="block">
                  <div className="relative flex h-[240px] w-full items-end overflow-hidden sm:h-[300px]">
                  {/* Loading Skeleton */}
                  {!loadedImages.includes(tvShow.id) && (
                    <div className="absolute inset-0 w-full h-full bg-zinc-800 animate-pulse" />
                  )}

                  {/* Movie Image */}
                  <Image
                    src={`${ImagePath}${tvShow.poster_path}`}
                    width={150}
                    height={250}
                    onLoad={() => {
                      setLoadedImages((prev) =>
                        prev.includes(tvShow.id) ? prev : [...prev, tvShow.id],
                      );
                    }}
                    className={`object-cover absolute inset-0 h-full w-full transition-opacity duration-500 ${
                      loadedImages.includes(tvShow.id)
                        ? "opacity-100"
                        : "opacity-0"
                    }`}
                    alt={tvShow.name!}
                  />
                  </div>
                </Link>
              </div>
            ))}
          </div>
          </>
          }
        </div>
      </div>
    </section>
  );
}
