import BodyHome from '@/components/Home/BodyHome'
import HeroHome from '@/components/Home/HeroHome'
import { getPopularTvShows, getTopRated, getTrending, getUpcomingMovies } from '@/services/home.services'
import getMovies from '@/services/movies.services'
import { AllMoviesIF, MoviesIf } from '@/Types/movies.type'
import { PopularTvShowIF } from '@/Types/PopularTvShow.type'
import { top10IF } from '@/Types/top10.type'
import { TrendIF } from '@/Types/trending.type'
import { upComingMoviesIF } from '@/Types/upComingMovies.type'
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata("Home", "Discover movies, TV shows, and anime on Cinevo. Explore titles, trailers, and where to watch."),
};

export default async function Home() {

   const cookieStore = await cookies();
  const region = cookieStore.get("cinevo_country")?.value || "US";
   const moviesEnabled = cookieStore.get("cinevo_movies")?.value !== "false";
   const tvShowsEnabled = cookieStore.get("cinevo_tv_shows")?.value !== "false";
   const animeEnabled = cookieStore.get("cinevo_anime")?.value !== "false";
  console.log("Selected TMDB Region:", region);

  const [response, top10, trending, UpcomingMovies, popularTvShow]: [
    AllMoviesIF | null,
    Awaited<ReturnType<typeof getTopRated>>,
    Awaited<ReturnType<typeof getTrending>>,
    Awaited<ReturnType<typeof getUpcomingMovies>>,
    Awaited<ReturnType<typeof getPopularTvShows>>
  ] = await Promise.all([
    moviesEnabled ? getMovies(1, undefined, region) : Promise.resolve(null),
    moviesEnabled ? getTopRated() : Promise.resolve({ results: [] }),
    getTrending(),
    moviesEnabled ? getUpcomingMovies() : Promise.resolve({ results: [] }),
    tvShowsEnabled ? getPopularTvShows() : Promise.resolve({ results: [] }),
  ]);

  const HeroMovies: MoviesIf[] = response ? response.results.slice(0, 3) : [];

  const resTop10 : top10IF[] = top10.results.slice(0 , 10)

  const resTrending : TrendIF[] = trending.results.filter((trend: TrendIF) =>
    (moviesEnabled || trend.media_type !== "movie") &&
    (
      tvShowsEnabled ||
      trend.media_type !== "tv" ||
      (
        trend.original_language === "ja" &&
        trend.genre_ids?.includes(16)
      )
    ) &&
    (
      animeEnabled ||
      trend.original_language !== "ja" ||
      !trend.genre_ids?.includes(16)
    )
  )

  const resUpcomingMovies : upComingMoviesIF[] = UpcomingMovies.results

  const resPopularTvShow : PopularTvShowIF[] = popularTvShow.results


  return (
    <>
    <HeroHome movies={HeroMovies}></HeroHome>
    <BodyHome resTop10 = {resTop10} resTrending ={resTrending} resUpcomingMovies = {resUpcomingMovies} resPopularTvShow={resPopularTvShow}></BodyHome>
    </>
  )
}
