"use server"
import { readTmdbResponse } from "@/lib/tmdbResponse"
import { getStoredAdultContent, getStoredTmdbLocale } from "@/lib/tmdbLanguage.server"

const baseURL = process.env.NEXT_PUBLIC_BASE_URL

export default async function getMovies(
  page = 1,
  genreId?: number | number[],
  region = "US",
  language?: string,
  adultContent?: boolean
) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const includeAdult = adultContent ?? await getStoredAdultContent()
  const withGenres = Array.isArray(genreId)
    ? genreId
    : genreId !== undefined
      ? [genreId]
      : []
  const requestedGenreIds = withGenres.join(",")
  const params = new URLSearchParams({
    page: String(page),
    region,
    language: tmdbLanguage,
    include_adult: String(includeAdult),
  });

  if (requestedGenreIds) {
    params.set("with_genres", requestedGenreIds);
  }

  const endpoint = requestedGenreIds
    ? "/3/discover/movie"
    : "/3/movie/popular";

  const response = await fetch(
    `${baseURL}${endpoint}?${params.toString()}`,
    {
      headers: {
        accept: "application/json",
        Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
      },
    }
  );

  return readTmdbResponse(response);
}


export async function getMovieDetails(id : number, language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const response = await fetch(`${baseURL}/3/movie/${id}?language=${encodeURIComponent(tmdbLanguage)}` , {
    headers : {
      accept: "application/json", 
      Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
    }
  })
  return readTmdbResponse(response, true)
}

export async function getMovieDetailsCredits(id : number, language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const response = await fetch(`${baseURL}/3/movie/${id}/credits?language=${encodeURIComponent(tmdbLanguage)}` , {
    headers : {
      accept: "application/json", 
      Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
    }
  })
  return readTmdbResponse(response)
}


export async function getMovieDetailsVideos(id : number, language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const response = await fetch(`${baseURL}/3/movie/${id}/videos?language=${encodeURIComponent(tmdbLanguage)}` , {
    headers : {
      accept: "application/json", 
      Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
    }
  })
  return readTmdbResponse(response)
}


export async function getMovieDetailsRecommendations(id : number, language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const response = await fetch(`${baseURL}/3/movie/${id}/recommendations?language=${encodeURIComponent(tmdbLanguage)}` , {
    headers : {
      accept: "application/json", 
      Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
    }
  })
  return readTmdbResponse(response)
}



export async function getMovieDetailsReviews(id : number, language?: string) {
  const tmdbLanguage = language || await getStoredTmdbLocale()
  const response = await fetch(`${baseURL}/3/movie/${id}/reviews?language=${encodeURIComponent(tmdbLanguage)}` , {
    headers : {
      accept: "application/json", 
      Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
    }
  })
  return readTmdbResponse(response)
}
