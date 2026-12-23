"use server"
import { readTmdbResponse } from "@/lib/tmdbResponse"
import { getStoredAdultContent, getStoredTmdbLocale } from "@/lib/tmdbLanguage.server"

const baseURL = process.env.NEXT_PUBLIC_BASE_URL

export default async function getTvSeries(page: number = 1, genreId?: number | number[], language?: string, adultContent?: boolean) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const includeAdult = adultContent ?? await getStoredAdultContent()
  const withGenres = Array.isArray(genreId)
    ? genreId
    : genreId !== undefined
      ? [genreId]
      : []
  const params = new URLSearchParams({
    language: tmdbLanguage,
    page: String(page),
    sort_by: "popularity.desc",
    include_adult: String(includeAdult),
  });

  if (withGenres.length) params.append("with_genres", withGenres.join(","));

  const url = `${baseURL}/3/discover/tv?${params.toString()}`
  const response = await fetch(url,
    {
      headers:
      {
        accept: "application/json",
        Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
      }
    })
  return readTmdbResponse(response)
}