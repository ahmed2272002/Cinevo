import WatchExperience from "@/components/Watch/WatchExperience";
import { getMovieDetails } from "@/services/movies.services";
import { getWatchSources } from "@/services/watch.services";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1) return { title: "Watch" };

  const movie = await getMovieDetails(numericId);
  return { title: movie?.title ? `Watch | ${movie.title}` : "Watch Movie" };
}

export default async function MovieWatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1) notFound();

  const region = (await cookies()).get("cinevo_country")?.value?.toUpperCase() || "US";
  const [movie, sources] = await Promise.all([
    getMovieDetails(numericId),
    getWatchSources(numericId, "movie", region),
  ]);

  if (!movie?.id || movie.status_code) notFound();

  return (
    <WatchExperience
      details={movie}
      videos={sources.videos}
      providers={sources.providers}
      mediaType="movie"
      region={region}
      watchPath={`/movies/${numericId}/watch`}
      backHref={`/movies/${numericId}`}
    />
  );
}
