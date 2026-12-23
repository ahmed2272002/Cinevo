"use server"
import { readTmdbResponse } from "@/lib/tmdbResponse"
import { getStoredTmdbLocale } from "@/lib/tmdbLanguage.server"

const baseURL = process.env.NEXT_PUBLIC_BASE_URL

export async function getTopRated(language?: string){
    const tmdbLanguage = language || await getStoredTmdbLocale()
    const response = await fetch(`${baseURL}/3/movie/top_rated?language=${encodeURIComponent(tmdbLanguage)}` , {
        headers : {
        accept: "application/json", 
        Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
    },
    next: { revalidate: 1800 }
  })

  return readTmdbResponse(response)
}



export async function getTrending(language?: string){
    const tmdbLanguage = language || await getStoredTmdbLocale()
    const response = await fetch(`${baseURL}/3/trending/all/week?language=${encodeURIComponent(tmdbLanguage)}` , {
        headers : {
        accept: "application/json", 
        Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
    },
    next: { revalidate: 1800 }
  })

  return readTmdbResponse(response)
}


export async function getUpcomingMovies(language?: string){
    const tmdbLanguage = language || await getStoredTmdbLocale()
    const response = await fetch(`${baseURL}/3/movie/upcoming?language=${encodeURIComponent(tmdbLanguage)}` , {
        headers : {
        accept: "application/json", 
        Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
    },
    next: { revalidate: 1800 }
  })

  return readTmdbResponse(response)
}


export async function getPopularTvShows(language?: string){
    const tmdbLanguage = language || await getStoredTmdbLocale()
    const response = await fetch(`${baseURL}/3/tv/popular?language=${encodeURIComponent(tmdbLanguage)}` , {
        headers : {
        accept: "application/json", 
        Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
    },
    next: { revalidate: 1800 }
  })

  return readTmdbResponse(response)
}


