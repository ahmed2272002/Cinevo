"use server"
import { getStoredTmdbLocale } from "@/lib/tmdbLanguage.server"
import { readTmdbResponse } from "@/lib/tmdbResponse"

const baseURL = process.env.NEXT_PUBLIC_BASE_URL
const headers = { accept: "application/json", Authorization: `Bearer ${process.env.TMDB_API_TOKEN}` }

export type AnimeMediaType = "movie" | "tv"

async function fetchWithFallback(id: number, endpoint: string, language?: string, mediaType?: AnimeMediaType) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  if (mediaType) {
    const response = await fetch(`${baseURL}/3/${mediaType}/${id}${endpoint}?language=${encodeURIComponent(tmdbLanguage)}`, { headers })
    const data = await readTmdbResponse(response, true)
    return { data, media_type: mediaType }
  }
  const tvRes = await fetch(`${baseURL}/3/tv/${id}${endpoint}?language=${encodeURIComponent(tmdbLanguage)}`, { headers })
  const tvData = await readTmdbResponse(tvRes, true)
  if (tvData) return { data: tvData, media_type: "tv" }
  const movieRes = await fetch(`${baseURL}/3/movie/${id}${endpoint}?language=${encodeURIComponent(tmdbLanguage)}`, { headers })
  const movieData = await readTmdbResponse(movieRes, true)
  return { data: movieData, media_type: "movie" }
}

export async function getAnimeDetails(id: number, language?: string, mediaType?: AnimeMediaType) {
  const { data, media_type } = await fetchWithFallback(id, "", language, mediaType)
  if (!data) return null
  return { ...data, _media_type: media_type }
}

export async function getAnimeDetailsCredits(id: number, media_type: string = "tv", language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const res = await fetch(`${baseURL}/3/${media_type}/${id}/credits?language=${encodeURIComponent(tmdbLanguage)}`, { headers })
  return await res.json()
}

export async function getAnimeDetailsVideos(id: number, media_type: string = "tv", language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const res = await fetch(`${baseURL}/3/${media_type}/${id}/videos?language=${encodeURIComponent(tmdbLanguage)}`, { headers })
  return await res.json()
}

export async function getAnimeDetailsRecommendations(id: number, media_type: string = "tv", language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const res = await fetch(`${baseURL}/3/${media_type}/${id}/recommendations?language=${encodeURIComponent(tmdbLanguage)}&page=1`, { headers })
  return await res.json()
}

export async function getAnimeDetailsReviews(id: number, media_type: string = "tv", language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const res = await fetch(`${baseURL}/3/${media_type}/${id}/reviews?language=${encodeURIComponent(tmdbLanguage)}&page=1`, { headers })
  return await res.json()
}
