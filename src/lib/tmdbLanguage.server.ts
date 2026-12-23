import { cookies } from "next/headers";
import { getTmdbLocale } from "./tmdbLanguage";

export async function getStoredTmdbLocale() {
  const cookieStore = await cookies();
  const language = cookieStore.get("cinevo_language")?.value || "en";
  return getTmdbLocale(language);
}

export async function getStoredAdultContent() {
  const cookieStore = await cookies();
  return cookieStore.get("cinevo_adult_content")?.value === "true";
}
