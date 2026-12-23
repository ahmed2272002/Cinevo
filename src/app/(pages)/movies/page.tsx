
import BodySection from '@/components/Movies/BodySection'
import HeroSlider from '@/components/Movies/HeroSlider'
import getMovies from '@/services/movies.services'
import { AllMoviesIF, MoviesIf } from '@/Types/movies.type'
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = {
  ...pageMetadata("Movies", "Discover popular movies, explore film details, and find trailers and viewing options on Cinevo."),
}

export default async function Movies() {
  const cookieStore = await cookies()
  if (cookieStore.get("cinevo_movies")?.value === "false") {
    redirect("/")
  }

  const response = await getMovies()
  const movies: MoviesIf[] = response.results.slice(0, 3)
  const AllMovies : AllMoviesIF =  response
  return (
    <>
    <HeroSlider movies={movies} />

    <BodySection AllMovies={AllMovies}/>
    </>
  )
}
