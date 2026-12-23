import BodyAnimeDetails from "@/components/Anime/BodyAnimeDetails"
import HeroAnimeDetails from "@/components/Anime/HeroAnimeDetails"
import { getAnimeDetails, getAnimeDetailsCredits, getAnimeDetailsRecommendations, getAnimeDetailsReviews, getAnimeDetailsVideos } from "@/services/animeDetails.services"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { animeMediaType, detailId } from "@/lib/detailParams"
import { notFound } from "next/navigation"
import { pageMetadata } from "@/lib/seo"

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ type?: string | string[] }>
}): Promise<Metadata> {
  const { id } = await params
  const response = await getAnimeDetails(detailId(id), undefined, animeMediaType((await searchParams).type))
  if (!response) notFound()
  const title = response.title || response.name

  return pageMetadata(title ? `${title} | Anime` : "Anime", response.overview || `Explore ${title || "this anime"} on Cinevo.`, response.backdrop_path)
}

export default async function AnimeDetails({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ type?: string | string[] }>
}) {
  const cookieStore = await cookies()
  if (cookieStore.get("cinevo_anime")?.value === "false") {
    redirect("/")
  }

  const id = detailId((await params).id)
  const response = await getAnimeDetails(id, undefined, animeMediaType((await searchParams).type))
  if (!response) notFound()
  const media_type = response._media_type || "tv"

  const [response2, response3, response4, response5] = await Promise.all([
    getAnimeDetailsCredits(id, media_type),
    getAnimeDetailsVideos(id, media_type),
    getAnimeDetailsRecommendations(id, media_type),
    getAnimeDetailsReviews(id, media_type),
  ])

  return (
    <>
      <HeroAnimeDetails response={response} />
      <BodyAnimeDetails response={response} response2={response2} response3={response3} response4={response4} response5={response5} />
    </>
  )
}
