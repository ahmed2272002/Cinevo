"use client";

import { Button } from "@/components/ui/button";
import { TmdbMediaType } from "@/services/auth.services";
import { Check, Plus } from "lucide-react";
import { useWatchlist } from "@/components/common/useWatchlist";

export default function WatchlistHeroButton({
  id,
  mediaType,
}: {
  id: number;
  mediaType: TmdbMediaType;
}) {
  const { inWatchlist, loading, statusLoaded, error, toggleWatchlist } =
    useWatchlist(id, mediaType);

  return (
    <Button
      type="button"
      onClick={toggleWatchlist}
      disabled={loading || !statusLoaded}
      aria-pressed={inWatchlist}
      title={
        error || (inWatchlist ? "Remove from My List" : "Add to My List")
      }
      className="text-white p-5 rounded-md border border-white"
      variant="ghost"
    >
      {inWatchlist ? <Check /> : <Plus className="fill-white" />}
      {inWatchlist ? "In My List" : "My List"}
    </Button>
  );
}
