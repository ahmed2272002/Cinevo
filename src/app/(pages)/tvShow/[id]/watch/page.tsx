import WatchExperience from "@/components/Watch/WatchExperience";
import { getTvDetails } from "@/services/tvShowsDetails.services";
import { getWatchNavigation, getWatchSources } from "@/services/watch.services";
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

  const show = await getTvDetails(numericId);
  return { title: show?.name ? `Watch | ${show.name}` : "Watch TV Show" };
}

export default async function TvWatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ season?: string | string[]; episode?: string | string[] }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1) notFound();

  const region = (await cookies()).get("cinevo_country")?.value?.toUpperCase() || "US";
  const [show, sources] = await Promise.all([
    getTvDetails(numericId),
    getWatchSources(numericId, "tv", region),
  ]);

  if (!show?.id || show.status_code) notFound();

  const selection = await searchParams;
  const navigation = await getWatchNavigation(numericId, show, selection.season, selection.episode);

  return (
    <WatchExperience
      details={show}
      videos={sources.videos}
      providers={sources.providers}
      mediaType="tv"
      region={region}
      navigation={navigation}
      watchPath={`/tvShow/${numericId}/watch`}
      backHref={`/tvShow/${numericId}`}
    />
  );
}
