export const MOVIE_GENRES: Record<string, number> = {
  Action: 28,
  Adventure: 12,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Fantasy: 14,
  Horror: 27,
  Mystery: 9648,
  Romance: 10749,
  "Science Fiction": 878,
  Thriller: 53,
  War: 10752,
  Western: 37,
};

export const TV_GENRES: Record<string, number> = {
  Action: 10759,
  Adventure: 10759,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Fantasy: 10765,
  Horror: 9648,
  Mystery: 9648,
  Romance: 10766,
  "Science Fiction": 10765,
  Thriller: 10765,
  War: 10768,
  Western: 37,
};

export function getPreferredGenreIds(
  genres: string[] | undefined,
  genreMap: Record<string, number>,
) {
  return Array.from(
    new Set((genres || []).map((genre) => genreMap[genre]).filter(Boolean)),
  );
}
