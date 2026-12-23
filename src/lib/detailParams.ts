import { notFound } from "next/navigation";
import type { AnimeMediaType } from "@/services/animeDetails.services";

export function detailId(value: string) {
  if (!/^\d+$/.test(value)) notFound();
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  return id;
}

export function animeMediaType(value: string | string[] | undefined): AnimeMediaType | undefined {
  if (value === undefined) return undefined;
  if (value !== "movie" && value !== "tv") notFound();
  return value;
}
