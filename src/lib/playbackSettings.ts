export function getYouTubeEmbedUrl(
  videoKey: string,
  preferences: {
    autoplayTrailers: boolean;
    subtitleLanguage: string;
    videoQuality: string;
  },
) {
  const params = new URLSearchParams({
    autoplay: preferences.autoplayTrailers ? "1" : "0",
    cc_lang_pref: preferences.subtitleLanguage,
  });

  const qualityMap: Record<string, string> = {
    "1080p": "hd1080",
    "720p": "hd720",
    "480p": "medium",
  };

  if (qualityMap[preferences.videoQuality]) {
    params.set("vq", qualityMap[preferences.videoQuality]);
  }

  return `https://www.youtube.com/embed/${videoKey}?${params.toString()}`;
}
