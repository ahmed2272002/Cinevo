import BodySectionAnime from '@/components/Anime/BodySectionAnime'
import HeroSliderAnime from '@/components/Anime/HeroSliderAnime'
import { getAnime } from '@/services/anime.services'
import { Result, TvSeriesIF } from '@/Types/series.type'
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = {
  ...pageMetadata("Anime", "Discover anime movies and series, explore episodes, and find viewing options on Cinevo."),
}

export default async function Anime() {
  const cookieStore = await cookies()
  if (cookieStore.get("cinevo_anime")?.value === "false") {
    redirect("/")
  }

  const response: TvSeriesIF = await getAnime()
  const heroSection: Result[] = response.results.slice(0, 3)
  const AllAnime: TvSeriesIF = response

  return (
    <>
      <HeroSliderAnime heroSection={heroSection} />
      <BodySectionAnime AllAnime={AllAnime} />
    </>
  )
}
