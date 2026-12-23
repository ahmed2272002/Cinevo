import BodyMovieDetails from "@/components/Movies/BodyMovieDetails"
import HeroMovieDetails from "@/components/Movies/HeroMovieDetails"
import { getMovieDetails, getMovieDetailsCredits, getMovieDetailsRecommendations, getMovieDetailsReviews, getMovieDetailsVideos } from "@/services/movies.services"
import { CastCrewIf, MovieDetailsIF, RecommendedIF, ReviewsIF, TrailerIF } from "@/Types/moviesDetails.type"
import { cookies } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { detailId } from "@/lib/detailParams"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const response: MovieDetailsIF | null = await getMovieDetails(detailId(id))
  if (!response?.id) notFound()

  return pageMetadata(response.title ? `${response.title} | Movie` : "Movies", response.overview || `Explore ${response.title || "this movie"} on Cinevo.`, response.backdrop_path)
}

export default async function MovieDetails({ params }: { params: Promise<{ id: string }> }) {
    const cookieStore = await cookies()
    if (cookieStore.get("cinevo_movies")?.value === "false") {
      redirect("/")
    }

    const id = detailId((await params).id)
    const response: MovieDetailsIF | null = await getMovieDetails(id)
    if (!response?.id) notFound()
    const [response2, response3, response4, response5]: [
      CastCrewIf, TrailerIF, RecommendedIF, ReviewsIF
    ] = await Promise.all([
      getMovieDetailsCredits(id), getMovieDetailsVideos(id),
      getMovieDetailsRecommendations(id), getMovieDetailsReviews(id),
    ])
    // console.log(response)
    // console.log(response2)
    // console.log(response3)
    // console.log(response4)

  return (
    <>
    <HeroMovieDetails response = {response}/>
    <BodyMovieDetails response = {response} response2 = {response2} response3 = {response3} response4 ={response4} response5={response5}/>
    </>
  )
}
