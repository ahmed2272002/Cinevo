export interface TrendIF {
  adult: boolean
  backdrop_path: string
  genre_ids: number[]
  id: number
  title?: string
  original_language: string
  original_title?: string
  overview: string
  popularity: number
  poster_path: string
  release_date?: string
  softcore: boolean
  video?: boolean
  vote_average: number
  vote_count: number
  media_type: string
  name?: string
  original_name?: string
  first_air_date?: string
  origin_country?: string[]
}
