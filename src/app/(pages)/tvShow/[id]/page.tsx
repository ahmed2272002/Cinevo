import BodyTvDetails from "@/components/TvShow/BodyTvDetails"
import HeroTvDetails from "@/components/TvShow/HeroTvDetails"
import { getTvDetails, getTvDetailsCredits, getTvDetailsRecommendations, getTvDetailsReviews, getTvDetailsVideos } from "@/services/tvShowsDetails.services"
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
  const response = await getTvDetails(detailId(id))
  if (!response?.id) notFound()

  return pageMetadata(response.name ? `${response.name} | TV Show` : "TV Shows", response.overview || `Explore ${response.name || "this series"} on Cinevo.`, response.backdrop_path)
}

export default async function TVShowDetails({ params }: { params: Promise<{ id: string }> }) {
  const cookieStore = await cookies()
  if (cookieStore.get("cinevo_tv_shows")?.value === "false") {
    redirect("/")
  }

  const id = detailId((await params).id)
  const response = await getTvDetails(id)
  if (!response?.id) notFound()
  const [response2, response3, response4, response5] = await Promise.all([
    getTvDetailsCredits(id),
    getTvDetailsVideos(id),
    getTvDetailsRecommendations(id),
    getTvDetailsReviews(id),
  ])

  return (
    <>
      <HeroTvDetails response={response} />
      <BodyTvDetails response={response} response2={response2} response3={response3} response4={response4} response5={response5} />
    </>
  )
}
