"use server"
import { readTmdbResponse } from "@/lib/tmdbResponse"
import { getStoredTmdbLocale } from "@/lib/tmdbLanguage.server"

const baseURL = process.env.NEXT_PUBLIC_BASE_URL
const headers = { accept: "application/json", Authorization: `Bearer ${process.env.TMDB_API_TOKEN}` }

export async function getTvDetails(id: number, language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const res = await fetch(`${baseURL}/3/tv/${id}?language=${encodeURIComponent(tmdbLanguage)}`, { headers });
  return readTmdbResponse(res, true);
}
export async function getTvDetailsCredits(id: number, language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const res = await fetch(`${baseURL}/3/tv/${id}/credits?language=${encodeURIComponent(tmdbLanguage)}`, { headers });
  return readTmdbResponse(res);
}
export async function getTvDetailsVideos(id: number, language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const res = await fetch(`${baseURL}/3/tv/${id}/videos?language=${encodeURIComponent(tmdbLanguage)}`, { headers });
  return readTmdbResponse(res);
}
export async function getTvDetailsRecommendations(id: number, language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const res = await fetch(`${baseURL}/3/tv/${id}/recommendations?language=${encodeURIComponent(tmdbLanguage)}&page=1`, { headers });
  return readTmdbResponse(res);
}
export async function getTvDetailsReviews(id: number, language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const res = await fetch(`${baseURL}/3/tv/${id}/reviews?language=${encodeURIComponent(tmdbLanguage)}&page=1`, { headers });
  return readTmdbResponse(res);
}