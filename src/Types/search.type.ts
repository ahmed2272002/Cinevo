export type SearchMediaType = "movie" | "tv";
export type SearchCategory = "all" | "movies" | "tv" | "anime";
export type SearchSort = "popularity" | "rating" | "release" | "title";

export interface SearchMediaResult {
  id: number;
  media_type: SearchMediaType;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  overview?: string;
  genre_ids: number[];
  popularity: number;
  vote_average: number;
  vote_count?: number;
  adult?: boolean;
  original_language?: string;
  origin_country?: string[];
  release_date?: string;
  first_air_date?: string;
}

export interface SearchPersonResult {
  id: number;
  name: string;
  profile_path: string | null;
  media_type?: "person";
  known_for_department?: string;
  known_for?: SearchMediaResult[];
}

export interface SearchCreditResult extends SearchMediaResult {
  character?: string;
  job?: string;
  department?: string;
  order?: number;
}

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface SearchGenreOption {
  name: string;
  movieId?: number;
  tvId?: number;
}

export interface TmdbPage<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface SearchGenreLists {
  movieGenres: TmdbGenre[];
  tvGenres: TmdbGenre[];
}

export interface SearchPersonCredits {
  id: number;
  cast: SearchCreditResult[];
  crew: SearchCreditResult[];
}
