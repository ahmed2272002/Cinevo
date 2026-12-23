import type { CastCrewIf, TrailerIF, Genre, ProductionCompany } from "./moviesDetails.type";

export type DetailView = {
  id: number;
  _media_type?: "movie" | "tv";
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  backdrop_path?: string | null;
  poster_path?: string | null;
  overview?: string;
  tagline?: string;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  runtime?: number;
  budget?: number;
  number_of_seasons?: number;
  number_of_episodes?: number;
  episode_run_time?: number[];
  origin_country?: string[];
  original_language?: string;
  status?: string;
  genres?: Genre[];
  created_by?: { name: string }[];
  production_companies?: ProductionCompany[];
};

export type DetailRecommendation = {
  id: number;
  name?: string;
  title?: string;
  first_air_date?: string;
  release_date?: string;
  poster_path?: string | null;
  genre_ids?: number[];
};

export type DetailViewProps = {
  response: DetailView;
  response2: CastCrewIf;
  response3: TrailerIF;
  response4: { results: DetailRecommendation[] };
  response5: { results: Array<{
    id: string;
    author: string;
    content: string;
    updated_at: string;
    author_details?: { name?: string; username?: string; rating?: number | null };
  }> };
};
