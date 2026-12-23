import type { Metadata } from "next";
import { Suspense } from "react";
import SearchPageClient from "@/components/Search/SearchPageClient";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Search",
  description: "Discover movies, TV shows, and anime on Cinevo.",
};

function SearchPageFallback() {
  return (
    <main className="min-h-screen bg-[#0c0c0c] px-4 pb-16 pt-40 text-center text-white">
      <p className="text-sm text-white/55">Loading search...</p>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageFallback />}>
      <SearchPageClient />
    </Suspense>
  );
}
