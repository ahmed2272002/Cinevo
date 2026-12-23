"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import Image from "next/image";
import { AllMoviesIF } from "@/Types/movies.type";
import { Star } from "lucide-react";
import moment from "moment";

import Link from "next/link";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "../ui/pagination";
import getMovies from "@/services/movies.services";
import { useSettings } from "@/contexts/SettingsContext";
import { getTmdbLocale } from "@/lib/tmdbLanguage";
import { getPreferredGenreIds, MOVIE_GENRES } from "@/lib/tmdbGenres";
import FavoriteButton from "@/components/common/FavoriteButton";
import WatchListButton from "@/components/common/WatchListButton";

const genreMap: Record<string, number> = { Action: 28, Adventure: 12, Animation: 16, Comedy: 35, Drama: 18, Fantasy: 14, 'Sci-Fi': 878, Thriller: 53 }

export default function BodySection({ AllMovies }: { AllMovies: AllMoviesIF }) {
  const { settings } = useSettings();
  const [requestError, setRequestError] = useState(false);
  const [retry, setRetry] = useState(0);
  const tmdbLanguage = getTmdbLocale(settings.language);
  const [ActiveMovie, setActiveMovie] = useState("All");
  const genres = [ "All", "Action", "Adventure", "Animation", "Comedy", "Drama", "Fantasy", "Sci-Fi", "Thriller"];
  const [Movies, setMovies] = useState(AllMovies.results)
  console.log(AllMovies)
  const imageUrl = "https://image.tmdb.org/t/p/original";

  const [CurrentPage, setCurrentPage] = useState(AllMovies.page);
  const [totalPages, setTotalPages] = useState(AllMovies.total_pages)
  const start = Math.max(1, Math.min(CurrentPage - 2, totalPages - 4));
  const pages = Array.from({ length: 5 }, (_, i) => start + i);


useEffect(() => {
    let active = true;
  const preferredGenreIds = getPreferredGenreIds(settings.preferredGenres, MOVIE_GENRES)
  const genreId = ActiveMovie === 'All'
    ? preferredGenreIds
    : genreMap[ActiveMovie]
  getMovies(CurrentPage, genreId, "US", tmdbLanguage, settings.adultContent).then((data) => {
    if (!active) return;
    setRequestError(false);
    setMovies(data.results)
    setTotalPages(data.total_pages)
  }).catch(() => { if (active) setRequestError(true) });
  return () => { active = false };
}, [CurrentPage, ActiveMovie, tmdbLanguage, settings.adultContent, settings.preferredGenres, retry])

const genreNames: Record<number, string> = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance',
  878: 'Sci-Fi', 53: 'Thriller', 10752: 'War', 37: 'Western'
}


  return (
    <>
      <section className=" bg-black py-10">
        {requestError && <p role="alert" className="text-white">Unable to load titles. <button type="button" className="underline" onClick={() => setRetry(value => value + 1)}>Retry</button></p>}
        <div className="container mx-auto px-4">
          <div className=" flex items-center gap-2 flex-wrap">
            {genres.map((genre, index) => (
              <React.Fragment key={index}>
                <Button
                  onClick={() => { setActiveMovie(genre); setCurrentPage(1) }}
                  className={`px-3 border ${ActiveMovie === genre ? "bg-red-700 border-red-700" : "bg-black border-white"}`}
                >
                  {genre}
                </Button>
              </React.Fragment>
            ))}
          </div>
          <h2 className="relative my-7 w-fit text-2xl font-bold text-white after:absolute after:-bottom-1.5 after:block after:h-0.5 after:w-[70%] after:bg-red-700 sm:text-3xl lg:text-4xl">
            {ActiveMovie} Movies
          </h2>

          <div className=" p-3 mt-10">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {Movies.map((movie) => (
                <React.Fragment key={movie.id}>
                  <div className="relative min-w-0">
                    <Link href={`/movies/${movie.id}`}>
                      <div className="image relative">
                        <Image
                          src={`${imageUrl}${movie.poster_path}`}
                          className="aspect-[2/3] w-full object-cover"
                          width={200}
                          height={200}
                          alt={movie.title}
                        />
                        <span className=" text-white flex items-center gap-1 bg-[#000000a7] absolute top-2 left-2 px-2 py-1 rounded-2xl text-[12px] font-bold">
                          <Star
                            className="text-amber-400 fill-amber-400"
                            size={15}
                          />
                          {movie.vote_average}
                        </span>
                        <span className=" text-white flex items-center gap-1 bg-[#000000a7] absolute top-2 right-2 px-2 py-1 rounded-2xl text-[12px] font-bold">
                          {moment(movie.release_date).format("YYYY")}
                        </span>
                      </div>
                      <h2 className="mt-1 line-clamp-2 break-words text-center font-serif text-sm text-white sm:text-base">
                        {movie.title}
                      </h2>
                      <p className="mt-1 break-words text-center text-xs text-white/60">
                        {movie.genre_ids.map((id) => genreNames[id]).filter(Boolean).join(' • ')}
                      </p>
                    </Link>
                    <FavoriteButton
                      id={movie.id}
                      mediaType="movie"
                      className="absolute right-2 top-14 z-10"
                    />
                    <WatchListButton
                      id={movie.id}
                      mediaType="movie"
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
