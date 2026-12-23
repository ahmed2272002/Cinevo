export interface MyAccountIF {
  accent_color: number
  avatar: Avatar
  background_image: string
  description: string
  id: number
  iso_639_1: string
  iso_3166_1: string
  name: string
  content_settings: ContentSettings
  include_adult: boolean
  regional_settings: RegionalSettings
  social_links: SocialLinks
  username: string
}

export interface Avatar {
  gravatar: Gravatar
  tmdb: Tmdb
}

export interface Gravatar {
  hash: string
}

export interface Tmdb {
  avatar_path: string | null
}

export interface ContentSettings {
  adult_content: boolean
  filter_profanity: boolean
  emoji_tone: number
}

export interface RegionalSettings {
  language: string
  fallback_language: string
  country: string
  timezone: string
}

export interface SocialLinks {
  facebook_id: string
  instagram_id: string
  tiktok_id: string
  twitter_id: string
  youtube_id: string
}
