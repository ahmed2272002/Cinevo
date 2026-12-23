import { ArrowLeft, ExternalLink, Play, Tv } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import EpisodeSelector from "./EpisodeSelector";
import VideoPlayer from "./VideoPlayer";
import { resolveLicensedSource } from "@/services/watchResolver.services";
import type {
  getWatchSources,
  WatchNavigation,
  WatchProvider,
  WatchProviderRegion,
  WatchVideo,
} from "@/services/watch.services";

type WatchDetails = {
  id: number;
  title?: string;
  original_title?: string;
  original_name?: string;
  runtime?: number | null;
  name?: string;
  overview?: string;
  backdrop_path?: string | null;
  poster_path?: string | null;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
};

type WatchExperienceProps = {
  details: WatchDetails;
  videos: Awaited<ReturnType<typeof getWatchSources>>["videos"];
  providers: Awaited<ReturnType<typeof getWatchSources>>["providers"];
  navigation?: WatchNavigation;
  watchPath: string;
  animeTv?: boolean;
  mediaType: "movie" | "tv";
  region: string;
  backHref: string;
};

function getTitle(details: WatchDetails) {
  return details.title || details.name || "Untitled";
}

function getYear(details: WatchDetails) {
  const date = details.release_date || details.first_air_date;
  return date?.slice(0, 4);
}

function getTrailer(videos: WatchVideo[]) {
  return videos.find(video => video.site === "YouTube" && video.type === "Trailer" && video.official === true && Boolean(video.key));
}

function uniqueProviders(providers: WatchProviderRegion | null) {
  const groups: Array<[string, WatchProvider[] | undefined]> = [
    ["Subscription", providers?.flatrate],
    ["Free", providers?.free],
    ["Rent", providers?.rent],
    ["Buy", providers?.buy],
    ["Ads", providers?.ads],
  ];

  return groups.flatMap(([category, items]) =>
    (items || []).map((provider) => ({ category, provider })),
  );
}

export default function WatchExperience({
  details,
  videos,
  providers,
  mediaType,
  region,
  backHref,
  navigation,
  watchPath,
  animeTv,
}: WatchExperienceProps) {
  const title = getTitle(details);
  const trailer = videos.state === "ok" ? getTrailer(videos.data) : undefined;
  const providerItems = uniqueProviders(providers.state === "ok" ? providers.data : null);
  const licensedSource = resolveLicensedSource({
    mediaType,
    tmdbId: details.id,
    originalTitle: details.original_title || details.original_name,
    title,
    releaseDate: details.release_date || details.first_air_date,
    runtimeMinutes: details.runtime,
    season: navigation?.selected,
    episode: navigation?.episode,
    region,
  });
  const failed = (state: string) => state === "network" || state === "api" || state === "rate-limit";

  return (
    <main className="min-h-screen bg-[#0c0c0c] pb-16 pt-24 text-white sm:pt-28">
      <section className="relative overflow-hidden border-b border-white/10">
        {details.backdrop_path ? (
          <Image
            src={`https://image.tmdb.org/t/p/original${details.backdrop_path}`}
            alt=""
            fill
            priority
            className="object-cover opacity-25"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0c0c0c]/70 via-[#0c0c0c]/90 to-[#0c0c0c]" />

        <div className="container relative mx-auto px-4 py-8 sm:py-12">
          <Link
            href={backHref}
            className="mb-8 inline-flex items-center gap-2 text-sm text-white/65 transition-colors hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to details
          </Link>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-3xl">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
                <Play size={15} className="fill-current" />
                Watch
              </div>
              <h1 className="text-3xl font-bold sm:text-5xl">{title}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-white/65">
                {getYear(details) ? <span>{getYear(details)}</span> : null}
                {details.vote_average ? (
                  <span>★ {details.vote_average.toFixed(1)}</span>
                ) : null}
                <span>{mediaType === "movie" ? "Movie" : "TV Show"}</span>
                <span>{region}</span>
              </div>
              {details.overview ? (
                <p className="mt-5 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
                  {details.overview}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto grid gap-8 px-4 pt-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.75fr)]">
        <VideoPlayer key={licensedSource?.id || "trailer"} source={licensedSource} title={title} fallback={<section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-500">
                Official video
              </p>
              <h2 className="mt-1 text-2xl font-bold">Trailer</h2>
            </div>
            {trailer ? (
              <a
                href={`https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-xs text-white/60 transition-colors hover:text-white"
              >
                Open on YouTube <ExternalLink size={14} />
              </a>
            ) : null}
          </div>

          <div className="aspect-video overflow-hidden rounded-xl border border-white/10 bg-[#15171d] shadow-2xl">
            {trailer ? (
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailer.key)}?rel=0`}
                title={`${trailer.name} - ${title}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : failed(videos.state) ? (
              <div role="alert" className="p-5">Unable to load trailers. {videos.state === "rate-limit" ? "Please try later." : <a href="" className="underline">Retry</a>}</div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-white/55">
                <Tv size={30} />
                <p>No official trailer is available for this title.</p>
              </div>
            )}
          </div>
        </section>} />

        <aside className="rounded-xl border border-white/10 bg-[#101318] p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-500">
            Legal sources
          </p>
          <h2 className="mt-1 text-2xl font-bold">Where to watch</h2>
          <p className="mt-2 text-sm leading-6 text-white/55">
            Official availability for your selected region: {region}.
          </p>

          <p className="mt-2 text-xs text-white/55">Data provided by JustWatch.</p>
          {failed(providers.state) ? (
            <p role="alert" className="mt-4">Unable to load providers. {providers.state === "rate-limit" ? "Please try later." : <a href="" className="underline">Retry</a>}</p>
          ) : providerItems.length > 0 ? (
            <div className="mt-5 space-y-3">
              {providerItems.map(({ category, provider }) => (
                <a
                  key={`${category}-${provider.provider_id}`}
                  href={providers.state === "ok" ? providers.data?.link : undefined}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3 transition-colors hover:border-red-700/70 hover:bg-white/[0.07]"
                >
                  {provider.logo_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                      alt=""
                      width={40}
                      height={40}
                      className="rounded-lg"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-xs">
                      TV
                    </div>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-white">
                      {provider.provider_name}
                    </span>
                    <span className="block text-xs text-white/45">{category}</span>
                  </span>
                  <ExternalLink size={15} className="shrink-0 text-white/45" />
                </a>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-lg border border-dashed border-white/15 p-4 text-sm leading-6 text-white/55">
              No official streaming provider was found for this title in {region}.
            </div>
          )}
        </aside>
      </div>
      {navigation && <EpisodeSelector navigation={navigation} watchPath={watchPath} type={animeTv ? "tv" : undefined} />}
    </main>
  );
}
