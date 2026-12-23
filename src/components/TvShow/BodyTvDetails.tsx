"use client";
import type { DetailViewProps } from "@/Types/detailView.type";
import React, { useState } from "react";
import moment from "moment";
import Image from "next/image";
import Link from "next/link";
import { useSettings } from "@/contexts/SettingsContext";
import { getPreferredGenreIds, TV_GENRES as PREFERRED_TV_GENRES } from "@/lib/tmdbGenres";
import { getYouTubeEmbedUrl } from "@/lib/playbackSettings";

const TV_GENRES: Record<number, string> = {
  10759: "Action & Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  10762: "Kids",
  9648: "Mystery",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
  37: "Western",
};

export default function BodyTvDetails({
  response,
  response2,
  response3,
  response4,
  response5,
}: DetailViewProps) {
  const { settings } = useSettings();
  const casts = response2.cast || [];
  const crews = response2.crew || [];
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const imageUrl = "https://image.tmdb.org/t/p/w200";

  const videos = (response3.results || [])
    .filter(
      (v) =>
        v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"),
    )
    .slice(0, 2);
  const creator =
    response.created_by?.map((c) => c.name).join(", ") ||
    crews
      .filter((p) => p.job === "Director")
      .map((p) => p.name)
      .join(", ");
  const writer = crews
    .filter(
      (p) =>
        p.job === "Writer" || p.job === "Screenplay" || p.job === "Story",
    )
    .map((p) => p.name)
    .join(", ");
  const studio = response.production_companies?.[0]?.name;
  const recommended = response4.results || [];
  const preferredGenreIds = getPreferredGenreIds(settings.preferredGenres, PREFERRED_TV_GENRES);
  const filteredRecommended = preferredGenreIds.length === 0
    ? recommended
    : recommended.filter((reco) =>
        reco.genre_ids?.some((id: number) => preferredGenreIds.includes(id))
      );
  const reviews = response5.results || [];

  const cleanContent = (text: string) =>
    text
      .replace(/<[^>]*>/g, "")
      .replace(/\*\*/g, "")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\r\n/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const getPreview = (text: string) => {
    const clean = cleanContent(text);
    const sentences = clean.split(/(?<=[.!?])\s+/);
    let preview = sentences.slice(0, 2).join(" ");
    if (preview.length > 240) preview = preview.slice(0, 240).trim() + "...";
    else if (clean.length > preview.length) preview += "...";
    return preview;
  };

  return (
    <section className="bg-[#101014] py-8">
      <div className="container bg-[#101014] mx-auto px-4">
        <h2 className="text-3xl text-white font-bold relative after:absolute after:-bottom-1 after:left-0 after:bg-red-700 after:w-[70%] after:h-0.5 w-fit">
          OverView
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-10">
          <div className="min-w-0">
            <p className="text-sm text-white sm:text-base">{response.overview}</p>

            <div>
              <h3 className="text-white text-3xl mt-8 mb-4">Cast</h3>
              <div className="w-full overflow-x-auto flex gap-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {casts.map((cast) => (
                  <div
                    key={cast.cast_id}
                    className="flex w-[90px] shrink-0 flex-col items-center gap-2 text-center sm:w-[calc(20%_-_16px)]"
                  >
                    {cast.profile_path ? (
                      <Image
                        src={`${imageUrl}${cast.profile_path}`}
                        className="h-[70px] w-[70px] rounded-full object-cover"
                        width={70}
                        height={70}
                        alt={cast.name}
                      />
                    ) : (
                      <div className="flex h-[70px] w-[70px] items-center justify-center rounded-full bg-red-700 text-2xl font-bold uppercase text-white">
                        {cast.name?.[0]}
                      </div>
                    )}
                    <div>
                      <h4 className="break-words text-sm font-semibold leading-tight text-white">
                        {cast.name}
                      </h4>
                      <h5 className="mt-1 break-words text-xs leading-tight text-white/60">
                        {cast.character}
                      </h5>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-white text-3xl mt-8 mb-4">Crew</h3>
              <div className="w-full overflow-x-auto flex gap-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {crews.map((crew) => (
                  <div
                    key={crew.credit_id}
                    className="flex w-[90px] shrink-0 flex-col items-center gap-2 text-center sm:w-[calc(20%_-_16px)]"
                  >
                    {crew.profile_path ? (
                      <Image
                        src={`${imageUrl}${crew.profile_path}`}
                        width={70}
                        height={70}
                        className="h-[70px] w-[70px] rounded-full object-cover"
                        alt={crew.name}
                      />
                    ) : (
                      <div className="flex h-[70px] w-[70px] shrink-0 items-center justify-center rounded-full bg-red-700 text-2xl font-bold uppercase text-white">
                        {crew.name?.[0]}
                      </div>
                    )}
                    <div>
                      <h4 className="break-words text-sm font-semibold leading-tight text-white">
                        {crew.name}
                      </h4>
                      <h5 className="mt-1 break-words text-xs leading-tight text-white/60">
                        {crew.job}
                      </h5>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-white text-3xl mt-8 mb-4">Trailers</h3>
              <div className="flex flex-wrap gap-3">
                {videos.map((video) => (
                  <div
                    key={video.id}
                    className="bg-[#222126] rounded-b-md w-full sm:w-[48%]"
                  >
                    <iframe
                      src={getYouTubeEmbedUrl(video.key, settings)}
                      allowFullScreen
                      className="aspect-video w-full"
                    ></iframe>
                    <p className="text-white text-center p-2 font-extrabold">
                      {video.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <div className="Details p-5 rounded-md bg-[#222128]">
              <h3 className="text-white font-bold text-xl">Details</h3>
              <ul className="flex flex-col gap-3 mt-5">
                <li className="flex flex-wrap justify-between gap-2 text-gray-400 border-b border-gray-600 pb-2">
                  <span className="shrink-0">Creator</span>
                  <span className="text-right">{creator || "N/A"}</span>
                </li>
                <li className="flex flex-wrap justify-between gap-2 text-gray-400 border-b border-gray-600 pb-2">
                  <span className="shrink-0">Writer</span>
                  <span className="text-right">{writer || "N/A"}</span>
                </li>
                <li className="flex flex-wrap justify-between gap-2 text-gray-400 border-b border-gray-600 pb-2">
                  <span className="shrink-0">Studio</span>
                  <span className="text-right">{studio || "N/A"}</span>
                </li>
                <li className="flex flex-wrap justify-between gap-2 text-gray-400 border-b border-gray-600 pb-2">
                  <span>First Air Date</span>
                  <span>{response.first_air_date}</span>
                </li>
                <li className="flex flex-wrap justify-between gap-2 text-gray-400 border-b border-gray-600 pb-2">
                  <span>Seasons</span>
                  <span>{response.number_of_seasons}</span>
                </li>
                <li className="flex flex-wrap justify-between gap-2 text-gray-400 border-b border-gray-600 pb-2">
                  <span>Episodes</span>
                  <span>{response.number_of_episodes}</span>
                </li>
                <li className="flex flex-wrap justify-between gap-2 text-gray-400 border-b border-gray-600 pb-2">
                  <span>Episode Runtime</span>
                  <span>{response.episode_run_time?.[0] || "N/A"} min</span>
                </li>
                <li className="flex flex-wrap justify-between gap-2 text-gray-400 border-b border-gray-600 pb-2">
                  <span className="shrink-0">Production Companies</span>
                  <span className="text-right">
                    {response.production_companies
                      ?.map((c) => c.name)
                      .join(", ")}
                  </span>
                </li>
                <li className="flex flex-wrap justify-between gap-2 text-white mt-2 border-b border-gray-600 pb-2">
                  <span>Status</span>
                  <span>{response.status}</span>
                </li>
                <li className="flex flex-wrap justify-between gap-2 text-white border-b border-gray-600 pb-2">
                  <span>Original Name</span>
                  <span>{response.original_name}</span>
                </li>
                <li className="flex flex-wrap justify-between gap-2 text-white border-b border-gray-600 pb-2">
                  <span>Origin Country</span>
                  <span>{response.origin_country?.join(", ")}</span>
                </li>
                <li className="flex flex-wrap justify-between gap-2 text-white border-b border-gray-600 pb-2">
                  <span>Language</span>
                  <span>{response.original_language}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <h3 className="text-white text-2xl font-bold">Recommended For You</h3>
          {filteredRecommended.length === 0 ? (
            <p className="text-white/50 mt-4">No recommendations available.</p>
          ) : (
            <div className="mt-5 overflow-x-auto flex gap-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {filteredRecommended.map((reco) => (
                <Link
                  key={reco.id}
                  href={`/tvShow/${reco.id}`}
                  className="w-[190px] shrink-0 overflow-hidden rounded-md bg-[#222126] p-2 sm:w-[220px] lg:w-[250px]"
                >
                  <div className="w-full overflow-hidden rounded-sm bg-zinc-800">
                    {reco.poster_path ? (
                      <Image
                        src={`https://image.tmdb.org/t/p/w200${reco.poster_path}`}
                        className="w-full object-cover"
                        width={200}
                        height={300}
                        alt={reco.name || "Untitled"}
                      />
                    ) : (
                      <div className="w-full h-full flex justify-center items-center text-white text-sm">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="p-1 pt-2">
                    <h4 className="min-h-10 line-clamp-2 break-words text-center text-sm font-bold leading-tight text-white">
                      {reco.name}
                    </h4>
                    <p className="mt-1 break-words text-center text-xs text-white/60">
                      {reco.first_air_date
                        ? moment(reco.first_air_date).format("YYYY")
                        : ""}{" "}
                      •{" "}
                      {reco.genre_ids
                        ?.map((id: number) => TV_GENRES[id])
                        .filter(Boolean)
                        .slice(0, 2)
                        .join(" • ")}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* REVIEWS - رسالة لو مفيش */}
        <div className="mt-12">
          <h3 className="text-white text-2xl font-bold">Reviews</h3>
          {reviews.length === 0 ? (
            <div className="mt-5 bg-[#222126] border border-gray-600 rounded-xl p-6 text-center">
              <p className="text-white font-semibold">No reviews yet</p>
              <p className="text-white/50 text-sm mt-1">
                Be the first to share your thoughts on this show.
              </p>
            </div>
          ) : (
            <div className="mt-5 flex gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {reviews.map((review) => {
                const clean = cleanContent(review.content);
                const preview = getPreview(review.content);
                const isExpanded = expandedId === review.id;
                const displayName =
                  review.author_details?.name || review.author;
                return (
                  <div
                    key={review.id}
                    className="w-[260px] shrink-0 overflow-hidden rounded-xl border border-gray-600 bg-[#222126] p-4 lg:w-[calc(33.333%_-_14px)]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <p className="shrink-0 capitalize text-xl text-white font-bold bg-red-700 w-[50px] h-[50px] rounded-full flex items-center justify-center">
                        {displayName?.[0]}
                      </p>
                      <div className="min-w-0">
                        <h5 className="text-white font-bold truncate">
                          {displayName}
                        </h5>
                        <h6 className="truncate text-xs font-extralight text-white">
                          @{review.author_details?.username}
                        </h6>
                        <span className="text-xs text-white sm:text-sm">
                          {moment(review.updated_at).format("MMMM Do YYYY")}
                        </span>
                      </div>
                      {review.author_details?.rating != null && (
                        <span className="ml-auto bg-red-700 text-white text-sm font-bold px-2 py-1 rounded-md shrink-0">
                          ★ {review.author_details.rating}
                        </span>
                      )}
                    </div>
                    <p className="mt-4 break-words text-sm leading-6 text-[#ffffffc2] [overflow-wrap:anywhere] whitespace-pre-line">
                      {isExpanded ? clean : preview}
                    </p>
                    {clean.length > preview.length && (
                      <button
                        onClick={() =>
                          setExpandedId(isExpanded ? null : review.id)
                        }
                        className="mt-2 text-sm font-semibold text-red-500"
                      >
                        {isExpanded ? "Show Less" : "Read More"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
