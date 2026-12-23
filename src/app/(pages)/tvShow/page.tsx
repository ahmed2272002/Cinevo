import BodySectionTvShows from '@/components/TvShow/BodySectionTvShows'
import HeroSliderTvShows from '@/components/TvShow/HeroSliderTvShows'
import getTvSeries from '@/services/tvSeries.services'
import { Result, TvSeriesIF } from '@/Types/series.type'
import React from 'react'
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = {
  ...pageMetadata("TV Shows", "Explore TV shows, seasons, episodes, and viewing options on Cinevo."),
}

export default async function TvShows() {
  const cookieStore = await cookies()
  if (cookieStore.get("cinevo_tv_shows")?.value === "false") {
    redirect("/")
  }

  const response : TvSeriesIF = await getTvSeries()
  const heroSection : Result[] = response.results.slice(0 , 3)
  const AllSeries : TvSeriesIF  =  response
  


  return (
    <>
    <HeroSliderTvShows heroSection = {heroSection} />

    <BodySectionTvShows AllSeries = {AllSeries}/>
    </>
  )
}
