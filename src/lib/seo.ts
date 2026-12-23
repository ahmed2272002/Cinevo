import type { Metadata } from "next";

export function pageMetadata(title: string, description: string, image?: string | null): Metadata {
  const images = image ? [`https://image.tmdb.org/t/p/w1280${image}`] : undefined;
  return {
    title,
    description,
    openGraph: {
      title: `Cinevo | ${title}`,
      description,
      siteName: "Cinevo",
      type: "website",
      ...(images ? { images } : {}),
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: `Cinevo | ${title}`,
      description,
      ...(images ? { images } : {}),
    },
  };
}

export const privateRobots: Metadata["robots"] = { index: false, follow: true };
