"use client";

import { useState, type ReactNode } from "react";
import type { LicensedWatchSource } from "@/Types/watchSource.type";

export default function VideoPlayer({ source, title, fallback }: {
  source: LicensedWatchSource | null;
  title: string;
  fallback: ReactNode;
}) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  if (!source || state === "error") {
    return <>{source && <p role="status" className="container mx-auto px-4 pt-4 text-sm text-white/70">Full video could not be played. Showing available alternatives.</p>}{fallback}</>;
  }

  return (
    <section>
      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-500">Licensed video</p>
        <h2 className="mt-1 text-2xl font-bold">{source.mediaType === "movie" ? "Full film" : "Full episode"}</h2>
      </div>
      <div className="aspect-video overflow-hidden rounded-xl border border-white/10 bg-[#15171d] shadow-2xl">
        <video
          className="h-full w-full"
          controls
          playsInline
          preload="metadata"
          aria-label={title}
          onLoadedMetadata={() => setState("ready")}
          onWaiting={() => setState("loading")}
          onPlaying={() => setState("ready")}
          onError={() => setState("error")}
        >
          <source src={source.playbackUrl} type={source.mimeType} onError={() => setState("error")} />
        </video>
      </div>
      {state === "loading" && <p role="status" className="mt-2 text-sm text-white/60">Loading video…</p>}
      <p className="mt-2 text-xs text-white/60">
        <a className="underline" href={source.sourceUrl}>{source.attribution}</a>{" · "}
        <a className="underline" href={source.licenseUrl}>{source.license}</a>
      </p>
    </section>
  );
}
