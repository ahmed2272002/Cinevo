export async function readTmdbResponse(response: Response, allowMissing = false) {
  if (allowMissing && response.status === 404) return null;
  if (!response.ok) {
    throw new Error(
      response.status === 429
        ? "TMDB rate limit reached. Please try again later."
        : `TMDB request failed (HTTP ${response.status}).`,
    );
  }
  return response.json();
}
