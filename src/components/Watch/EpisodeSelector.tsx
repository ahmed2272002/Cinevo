import Link from "next/link";
import Image from "next/image";
import type { WatchNavigation } from "@/services/watch.services";

export default function EpisodeSelector({ navigation, watchPath, type }: {
  navigation: WatchNavigation;
  watchPath: string;
  type?: "tv";
}) {
  function href(season: number, episode?: number) {
    const params = new URLSearchParams({ season: String(season) });
    if (type) params.set("type", type);
    if (episode !== undefined) params.set("episode", String(episode));
    return `${watchPath}?${params}`;
  }
  const { seasons, selected, episodes, episode } = navigation;
  return (
    <section className="container mx-auto px-4 pt-8 text-white">
      <h2 className="text-2xl font-bold">Seasons &amp; Episodes</h2>
      {!seasons.length ? <p className="mt-3">No season information available.</p> : <>
        <nav aria-label="Seasons" className="my-4 flex flex-wrap gap-2">
          {seasons.map(s => <Link key={s.season_number} href={href(s.season_number)}
            aria-current={s.season_number === selected ? "true" : undefined}
            className={`rounded-md border px-3 py-2 ${s.season_number === selected ? "border-red-500" : "border-white/20"}`}>
            {s.name || `Season ${s.season_number}`}
          </Link>)}
        </nav>
        {episodes.state !== "ok" ? <p role="alert">Unable to load episodes. <Link className="underline" href={href(selected ?? 0)}>Retry</Link></p>
          : !episodes.data.length ? <p>No episodes available.</p>
          : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {episodes.data.map(e => <Link key={e.episode_number} href={href(selected ?? 0, e.episode_number)}
              aria-current={episode === e.episode_number ? "true" : undefined}
              className={`rounded-lg border p-3 ${episode === e.episode_number ? "border-red-500" : "border-white/20"}`}>
              {e.still_path && <Image src={`https://image.tmdb.org/t/p/w300${e.still_path}`} width={300} height={169} alt="" className="mb-2 w-full rounded object-cover" />}
              <h3 className="font-semibold">{e.episode_number}. {e.name || "Episode"}</h3>
              {e.runtime ? <p className="text-sm text-white/60">{e.runtime} min</p> : null}
              {e.overview && <p className="mt-2 text-sm text-white/70">{e.overview}</p>}
            </Link>)}
          </div>}
      </>}
    </section>
  );
}
