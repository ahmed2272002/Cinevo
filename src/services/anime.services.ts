"use server"
import { readTmdbResponse } from "@/lib/tmdbResponse"
import { getStoredAdultContent, getStoredTmdbLocale } from "@/lib/tmdbLanguage.server"

const baseURL = process.env.NEXT_PUBLIC_BASE_URL

export async function getAnime(page: number = 1, genreId?: number, language?: string, adultContent?: boolean) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const includeAdult = adultContent ?? await getStoredAdultContent()
  const with_genres = genreId && genreId !== 16 ? `16,${genreId}` : "16"
  const response = await fetch(`${baseURL}/3/discover/tv?with_genres=${with_genres}&with_original_language=ja&with_keywords=210024&sort_by=popularity.desc&page=${page}&language=${encodeURIComponent(tmdbLanguage)}&include_adult=${String(includeAdult)}`, {
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
    }
  })
  return readTmdbResponse(response)
}

export async function getAnimeMovies(page: number = 1, genreId?: number, language?: string, adultContent?: boolean) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const includeAdult = adultContent ?? await getStoredAdultContent()
  const with_genres = genreId && genreId !== 16 ? `16,${genreId}` : "16"
  const response = await fetch(`${baseURL}/3/discover/movie?with_genres=${with_genres}&with_original_language=ja&sort_by=popularity.desc&page=${page}&language=${encodeURIComponent(tmdbLanguage)}&include_adult=${String(includeAdult)}`, {
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
    }
  })
  return readTmdbResponse(response)
}