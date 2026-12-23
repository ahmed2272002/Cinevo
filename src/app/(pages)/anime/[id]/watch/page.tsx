import WatchExperience from "@/components/Watch/WatchExperience";
import { getAnimeDetails } from "@/services/animeDetails.services";
import { getWatchNavigation, getWatchSources } from "@/services/watch.services";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { animeMediaType, detailId } from "@/lib/detailParams";
import Link from "next/link";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string | string[]; season?: string | string[]; episode?: string | string[] }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1) return { title: "Watch" };

  const type = animeMediaType((await searchParams).type);
  if (!type) return { title: "Watch Anime" };
  const anime = await getAnimeDetails(numericId, undefined, type);
  const title = anime?.title || anime?.name;
  return { title: title ? `Watch | ${title}` : "Watch Anime" };
}

export default async function AnimeWatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string | string[]; season?: string | string[]; episode?: string | string[] }>;
}) {
  const { id } = await params;
  const numericId = detailId(id);
  const selection = await searchParams;
  const type = animeMediaType(selection.type);
  if (!type) return <main className="container mx-auto p-8 text-white">Select this anime from the <Link className="underline" href="/anime">Anime catalog</Link> to identify its media type.</main>;

  const anime = await getAnimeDetails(numericId, undefined, type);
  if (!anime?.id || anime.status_code) notFound();

  const mediaType = anime._media_type === "movie" ? "movie" : "tv";
  const region = (await cookies()).get("cinevo_country")?.value?.toUpperCase() || "US";
  const sources = await getWatchSources(numericId, mediaType, region);

  const navigation = mediaType === "tv" ? await getWatchNavigation(numericId, anime, selection.season, selection.episode) : undefined;

  return (
    <WatchExperience
      details={anime}
      videos={sources.videos}
      providers={sources.providers}
      mediaType={mediaType}
      region={region}
      navigation={navigation}
      animeTv={mediaType === "tv"}
      watchPath={`/anime/${numericId}/watch`}
      backHref={`/anime/${numericId}?type=${mediaType}`}
    />
  );
}
