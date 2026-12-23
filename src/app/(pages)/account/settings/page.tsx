"use client";

import {
  useSettings,
  type SettingsData,
  DEFAULT_SETTINGS,
} from "@/contexts/SettingsContext";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  Settings,
  UserRound,
  Play,
  Film,
  Bell,
  ShieldCheck,
  Database,
  Globe,
  Monitor,
  Languages,
  Clock,
  ChevronRight,
  Check,
  Save,
  RotateCcw,
  LogOut,
  Trash2,
  ExternalLink,
  Clapperboard,
  Sparkles,
  Eye,
  Heart,
  Bookmark,
  Star,
  Loader2,
  CircleCheck,
  AlertCircle,
  Subtitles,
  Palette,
  Lock,
  Tv,
} from "lucide-react";

import {
  GetAccountDetails,
  GetFavoriteMovies,
  GetFavoriteTV,
  GetWatchlistMovies,
  GetWatchlistTV,
  GetRatedMovies,
  Logout,
} from "@/services/auth.services";

import type { MyAccountIF } from "@/Types/myAccount.type";

type Tab =
  | "general"
  | "account"
  | "playback"
  | "content"
  | "notifications"
  | "privacy"
  | "data";


const HISTORY_KEY = "cinevo_watch_history";

const NAVIGATION = [
  { id: "general", label: "General", icon: Settings },
  { id: "account", label: "Profile & Account", icon: UserRound },
  { id: "playback", label: "Playback", icon: Play },
  { id: "content", label: "Content Preferences", icon: Film },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "privacy", label: "Privacy & Security", icon: ShieldCheck },
  { id: "data", label: "Data Management", icon: Database },
] as const;

function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-7 flex items-start gap-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-600/10 text-red-500">
        <Icon size={21} />
      </div>

      <div>
        <h2 className="text-xl font-bold text-white">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-white/40">{description}</p>
      </div>
    </div>
  );
}

function SettingCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-white/[0.06] bg-[#101318] p-5 md:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

function SettingRow({
  icon: Icon,
  title,
  description,
  children,
  last = false,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className={`flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between ${
        !last ? "border-b border-white/[0.06]" : ""
      }`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <Icon size={18} className="mt-1 shrink-0 text-white/35" />

        <div>
          <h4 className="text-sm font-semibold text-white">{title}</h4>
          <p className="mt-1 text-xs leading-5 text-white/40">{description}</p>
        </div>
      </div>

      <div className="sm:shrink-0">{children}</div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${
        checked ? "bg-red-700" : "bg-white/15"
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all duration-300 ${
          checked ? "left-6" : "left-1"
        }`}
      />
    </button>
  );
}

function SelectField({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-w-[150px] rounded-lg border border-white/10 bg-[#08090D] px-3 py-2.5 text-xs text-white outline-none transition focus:border-red-600/60"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("general");

  const {
  settings: globalSettings,
  updateSettings,
  resetSettings: resetGlobalSettings,
  isSettingsLoaded,
} = useSettings();

  const [draft, setDraft] = useState(() => ({
    source: globalSettings,
    loaded: isSettingsLoaded,
    value: isSettingsLoaded ? globalSettings : DEFAULT_SETTINGS,
  }));
  const settings = draft.source === globalSettings && draft.loaded === isSettingsLoaded
    ? draft.value
    : isSettingsLoaded ? globalSettings : DEFAULT_SETTINGS;

  function setSettings(action: React.SetStateAction<SettingsData>) {
    setDraft(previous => {
      const current = previous.source === globalSettings && previous.loaded === isSettingsLoaded
        ? previous.value
        : isSettingsLoaded ? globalSettings : DEFAULT_SETTINGS;
      return {
        source: globalSettings,
        loaded: isSettingsLoaded,
        value: typeof action === "function" ? action(current) : action,
      };
    });
  }

  const [account, setAccount] = useState<MyAccountIF | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [accountStats, setAccountStats] = useState({
    favorites: 0,
    watchlist: 0,
    rated: 0,
  });

  const [historyCount, setHistoryCount] = useState(0);

  useEffect(() => {
  async function initialize() {
    try {
      const history = JSON.parse(
        localStorage.getItem(HISTORY_KEY) || "[]"
      );

      setHistoryCount(history.length);

      const response = await GetAccountDetails();

      if (!response.success) {
        setError(response.message || "Unable to load account.");
        return;
      }

      const user = response.data as MyAccountIF;
      setAccount(user);

      const [
        favoriteMovies,
        favoriteTV,
        watchlistMovies,
        watchlistTV,
        ratedMovies,
      ] = await Promise.all([
        GetFavoriteMovies(user.id),
        GetFavoriteTV(user.id),
        GetWatchlistMovies(user.id),
        GetWatchlistTV(user.id),
        GetRatedMovies(user.id),
      ]);

      setAccountStats({
        favorites:
          (favoriteMovies.success
            ? favoriteMovies.data?.total_results || 0
            : 0) +
          (favoriteTV.success
            ? favoriteTV.data?.total_results || 0
            : 0),

        watchlist:
          (watchlistMovies.success
            ? watchlistMovies.data?.total_results || 0
            : 0) +
          (watchlistTV.success
            ? watchlistTV.data?.total_results || 0
            : 0),

        rated: ratedMovies.success
          ? ratedMovies.data?.total_results || 0
          : 0,
      });
    } catch (err) {
      console.error(err);
      setError("Something went wrong while loading settings.");
    } finally {
      setLoading(false);
    }
  }

  initialize();
}, []);

  function updateSetting<K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K],
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaved(false);
  }

  function resetSettings() {
  if (!window.confirm("Reset all settings to their default values?")) {
    return;
  }

  resetGlobalSettings();
  setSettings(DEFAULT_SETTINGS);
  setSaved(true);
}

function saveSettings() {
  setSaving(true);
  setSaved(false);
  setError("");

  try {
    updateSettings(settings);
    setSaved(true);
  } catch (error) {
    console.error("Settings saving error:", error);
    setError("Unable to save your preferences.");
  } finally {
    setSaving(false);
  }
}

  async function handleLogout() {
    if (!window.confirm("Are you sure you want to sign out?")) return;

    try {
      const result = await Logout();

      if (!result.success) {
        setError(result.message || "Unable to log out. Please try again.");
        return;
      }

      window.dispatchEvent(new Event("cinevo-auth-updated"));
      window.location.href = "/";
    } catch (error) {
      console.error("Logout Error:", error);
      setError("Unable to log out. Please try again.");
    }
  }

  function clearHistory() {
    if (!window.confirm("Permanently clear your viewing history?")) {
      return;
    }

    localStorage.removeItem(HISTORY_KEY);
    setHistoryCount(0);

    window.dispatchEvent(new Event("cinevo-history-updated"));
  }

  const avatarPath = account?.avatar?.tmdb?.avatar_path;

  const avatarURL = avatarPath
    ? `https://image.tmdb.org/t/p/w185${avatarPath}`
    : null;

  const countries = [
    { label: "United States", value: "US" },
    { label: "Egypt", value: "EG" },
    { label: "United Kingdom", value: "GB" },
    { label: "Saudi Arabia", value: "SA" },
    { label: "United Arab Emirates", value: "AE" },
    { label: "Canada", value: "CA" },
    { label: "Germany", value: "DE" },
    { label: "France", value: "FR" },
  ];

  const languages = [
    { label: "English", value: "en" },
    { label: "Arabic", value: "ar" },
    { label: "French", value: "fr" },
    { label: "Spanish", value: "es" },
    { label: "German", value: "de" },
    { label: "Japanese", value: "ja" },
  ];

  return (
    <section className="min-h-screen pb-20 text-white">
      {/* HERO */}

      <div className="relative overflow-hidden border-b border-white/[0.05] bg-[#101318]">
        <div className="pointer-events-none absolute -right-32 -top-40 h-[400px] w-[400px] rounded-full bg-red-700/10 blur-[120px]" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-64 w-64 rounded-full bg-red-900/10 blur-[100px]" />

        <div className="body relative z-10 px-4 py-14 sm:px-6 md:py-15 lg:px-10">
          <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[3px] text-red-500">
            <Settings size={16} />
            Account Management
          </div>

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h1 className="text-4xl font-black tracking-tight md:text-6xl">
                Your <span className="text-red-600">Settings</span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/45">
                Manage your account, personalize your cinematic experience, and
                control your preferences.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/30 p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-700/15 text-red-500">
                <Clapperboard size={21} />
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
                  Your Experience
                </p>
                <p className="text-sm font-bold">Cinevo Premium</p>
              </div>
              <Sparkles size={17} className="ml-2 text-red-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="body mt-10">
        {loading ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin text-red-600" size={35} />
            <p className="text-sm text-white/40">Loading your settings...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-[250px_minmax(0,1fr)]">
            {/* SIDEBAR */}

            <aside className="h-fit rounded-2xl border border-white/[0.06] bg-[#101318] p-4 lg:sticky lg:top-24">
              <div className="mb-5 flex items-center gap-3 border-b border-white/[0.06] px-2 pb-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-700/15 text-red-500">
                  <Settings size={20} />
                </div>

                <div>
                  <h3 className="text-sm font-bold">Settings</h3>
                  <p className="mt-1 text-[10px] text-white/35">
                    Manage your experience
                  </p>
                </div>
              </div>

              <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
                {NAVIGATION.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold transition-all ${
                        active
                          ? "border border-red-600/20 bg-red-700/15 text-red-500"
                          : "border border-transparent text-white/45 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <Icon size={17} />
                      {item.label}

                      {active && (
                        <ChevronRight
                          size={15}
                          className="ml-auto hidden lg:block"
                        />
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="mt-6 hidden rounded-xl border border-white/[0.05] bg-black/20 p-4 lg:block">
                <div className="mb-2 flex items-center gap-2 text-red-500">
                  <Sparkles size={15} />
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Cinevo Experience
                  </span>
                </div>

                <p className="text-[11px] leading-5 text-white/35">
                  Your cinematic world, personalized just the way you like it.
                </p>
              </div>
            </aside>

            {/* MAIN CONTENT */}

            <main className="min-w-0 space-y-6">
              {error && (
                <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              {/* GENERAL */}

              {activeTab === "general" && (
                <>
                  <SettingCard>
                    <SectionHeader
                      icon={Globe}
                      title="General Preferences"
                      description="Customize the way Cinevo looks and feels."
                    />

                    <SettingRow
                      icon={Languages}
                      title="Interface Language"
                      description="Choose your preferred display language."
                    >
                      <SelectField
                        value={settings.language}
                        onChange={(v) => updateSetting("language", v)}
                        options={languages}
                      />
                    </SettingRow>

                    <SettingRow
                      icon={Globe}
                      title="Country / Region"
                      description="Set your preferred country or region."
                    >
                      <SelectField
                        value={settings.country}
                        onChange={(v) => updateSetting("country", v)}
                        options={countries}
                      />
                    </SettingRow>

                    <SettingRow
                      icon={Clock}
                      title="Time Format"
                      description="Choose how time is displayed."
                    >
                      <SelectField
                        value={settings.timeFormat}
                        onChange={(v) => updateSetting("timeFormat", v)}
                        options={[
                          { label: "12-hour", value: "12" },
                          { label: "24-hour", value: "24" },
                        ]}
                      />
                    </SettingRow>

                    <SettingRow
                      icon={Monitor}
                      title="Default Landing Page"
                      description="Choose where your cinematic journey begins."
                      last
                    >
                      <SelectField
                        value={settings.landingPage}
                        onChange={(v) => updateSetting("landingPage", v)}
                        options={[
                          { label: "Home", value: "home" },
                          { label: "Movies", value: "movies" },
                          { label: "TV Shows", value: "tv" },
                          { label: "Anime", value: "anime" },
                        ]}
                      />
                    </SettingRow>
                  </SettingCard>

                  <SettingCard>
                    <SectionHeader
                      icon={Palette}
                      title="Accessibility"
                      description="Make your browsing experience more comfortable."
                    />

                    <SettingRow
                      icon={Sparkles}
                      title="Reduced Motion"
                      description="Reduce animations and motion effects."
                      last
                    >
                      <Toggle
                        checked={settings.reducedMotion}
                        onChange={(v) => updateSetting("reducedMotion", v)}
                      />
                    </SettingRow>
                  </SettingCard>
                </>
              )}

              {/* ACCOUNT */}

              {activeTab === "account" && (
                <>
                  <SettingCard>
                    <SectionHeader
                      icon={UserRound}
                      title="Profile Information"
                      description="Your account information retrieved directly from TMDB."
                    />

                    <div className="flex flex-col gap-5 rounded-xl border border-white/[0.06] bg-black/20 p-5 sm:flex-row sm:items-center">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-red-500/20 bg-red-700/10">
                        {avatarURL ? (
                          <Image
                            src={avatarURL}
                            alt="Profile avatar"
                            width={80}
                            height={80}
                            unoptimized
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserRound size={35} className="text-red-500" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-xl font-bold">
                            {account?.name ||
                              account?.username ||
                              "Cinevo User"}
                          </h3>

                          <span className="flex items-center gap-1 rounded-full bg-green-500/10 px-2 py-1 text-[10px] font-bold text-green-400">
                            <Check size={11} />
                            Connected
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-white/40">
                          @{account?.username || "N/A"}
                        </p>

                        <p className="mt-2 text-[11px] text-white/30">
                          TMDB Account ID: {account?.id || "N/A"}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/50">
                        <Clapperboard size={15} className="text-red-500" />
                        TMDB
                        <ExternalLink size={12} />
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
                        <p className="text-[10px] uppercase tracking-wider text-white/35">
                          Account ID
                        </p>
                        <p className="mt-2 font-semibold">
                          {account?.id || "N/A"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
                        <p className="text-[10px] uppercase tracking-wider text-white/35">
                          Username
                        </p>
                        <p className="mt-2 font-semibold">
                          {account?.username || "N/A"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
                        <p className="text-[10px] uppercase tracking-wider text-white/35">
                          Account Language
                        </p>
                        <p className="mt-2 font-semibold uppercase">
                          {account?.iso_639_1 || "N/A"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
                        <p className="text-[10px] uppercase tracking-wider text-white/35">
                          Account Region
                        </p>
                        <p className="mt-2 font-semibold uppercase">
                          {account?.iso_3166_1 || "N/A"}
                        </p>
                      </div>
                    </div>
                  </SettingCard>

                  <SettingCard>
                    <SectionHeader
                      icon={Database}
                      title="TMDB Account Activity"
                      description="An overview of your account collections."
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {[
                        {
                          label: "Favorites",
                          value: accountStats.favorites,
                          icon: Heart,
                        },
                        {
                          label: "Watchlist",
                          value: accountStats.watchlist,
                          icon: Bookmark,
                        },
                        {
                          label: "Rated Movies",
                          value: accountStats.rated,
                          icon: Star,
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-xl border border-white/[0.06] bg-black/20 p-5"
                        >
                          <item.icon size={21} className="mb-3 text-red-500" />
                          <p className="text-2xl font-bold">{item.value}</p>
                          <p className="mt-1 text-xs text-white/40">
                            {item.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  </SettingCard>

                  <SettingCard>
                    <SectionHeader
                      icon={ShieldCheck}
                      title="Connected Services"
                      description="Manage external services connected to Cinevo."
                    />

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-700/15 text-red-500">
                          <Clapperboard size={23} />
                        </div>

                        <div>
                          <h4 className="text-sm font-bold">TMDB</h4>
                          <p className="mt-1 text-xs text-white/40">
                            Your movie database account.
                          </p>
                        </div>
                      </div>

                      <span className="rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-2 text-xs font-semibold text-green-400">
                        Connected
                      </span>
                    </div>
                  </SettingCard>
                </>
              )}

              {/* PLAYBACK */}

              {activeTab === "playback" && (
                <SettingCard>
                  <SectionHeader
                    icon={Play}
                    title="Playback Preferences"
                    description="Configure your preferred viewing experience."
                  />

                  <SettingRow
                    icon={Tv}
                    title="Autoplay Next Episode"
                    description="Automatically play the next episode."
                  >
                    <Toggle
                      checked={settings.autoplay}
                      onChange={(v) => updateSetting("autoplay", v)}
                    />
                  </SettingRow>

                  <SettingRow
                    icon={Play}
                    title="Autoplay Trailers"
                    description="Automatically play trailers while browsing."
                  >
                    <Toggle
                      checked={settings.autoplayTrailers}
                      onChange={(v) => updateSetting("autoplayTrailers", v)}
                    />
                  </SettingRow>

                  <SettingRow
                    icon={Subtitles}
                    title="Subtitle Language"
                    description="Your preferred subtitle language."
                  >
                    <SelectField
                      value={settings.subtitleLanguage}
                      onChange={(v) => updateSetting("subtitleLanguage", v)}
                      options={languages}
                    />
                  </SettingRow>

                  <SettingRow
                    icon={Monitor}
                    title="Subtitle Size"
                    description="Choose your subtitle display size."
                  >
                    <SelectField
                      value={settings.subtitleSize}
                      onChange={(v) => updateSetting("subtitleSize", v)}
                      options={[
                        { label: "Small", value: "small" },
                        { label: "Medium", value: "medium" },
                        { label: "Large", value: "large" },
                      ]}
                    />
                  </SettingRow>

                  <SettingRow
                    icon={Film}
                    title="Preferred Video Quality"
                    description="Select your preferred playback quality."
                  >
                    <SelectField
                      value={settings.videoQuality}
                      onChange={(v) => updateSetting("videoQuality", v)}
                      options={[
                        { label: "Auto", value: "auto" },
                        { label: "1080p", value: "1080p" },
                        { label: "720p", value: "720p" },
                        { label: "480p", value: "480p" },
                      ]}
                    />
                  </SettingRow>

                  <SettingRow
                    icon={Lock}
                    title="Remember Playback Preferences"
                    description="Keep your selected playback preferences."
                    last
                  >
                    <Toggle
                      checked={settings.rememberPlayback}
                      onChange={(v) => updateSetting("rememberPlayback", v)}
                    />
                  </SettingRow>
                </SettingCard>
              )}

              {/* CONTENT */}

              {activeTab === "content" && (
                <>
                  <SettingCard>
                    <SectionHeader
                      icon={Film}
                      title="Content Preferences"
                      description="Choose what you want to discover on Cinevo."
                    />

                    <SettingRow
                      icon={Film}
                      title="Movies"
                      description="Include movies in your discovery experience."
                    >
                      <Toggle
                        checked={settings.movies}
                        onChange={(v) => updateSetting("movies", v)}
                      />
                    </SettingRow>

                    <SettingRow
                      icon={Tv}
                      title="TV Shows"
                      description="Include TV shows in your discovery experience."
                    >
                      <Toggle
                        checked={settings.tvShows}
                        onChange={(v) => updateSetting("tvShows", v)}
                      />
                    </SettingRow>

                    <SettingRow
                      icon={Clapperboard}
                      title="Anime"
                      description="Include anime in your discovery experience."
                    >
                      <Toggle
                        checked={settings.anime}
                        onChange={(v) => updateSetting("anime", v)}
                      />
                    </SettingRow>

                    <SettingRow
                      icon={Eye}
                      title="Adult Content"
                      description="Allow adult content where supported."
                      last
                    >
                      <Toggle
                        checked={settings.adultContent}
                        onChange={(v) => updateSetting("adultContent", v)}
                      />
                    </SettingRow>
                  </SettingCard>
                </>
              )}

              {/* NOTIFICATIONS */}

              {activeTab === "notifications" && (
                <SettingCard>
                  <SectionHeader
                    icon={Bell}
                    title="Notification Preferences"
                    description="Choose which updates you want to receive."
                  />

                  <SettingRow
                    icon={Tv}
                    title="New Episodes"
                    description="Get updates when new episodes become available."
                  >
                    <Toggle
                      checked={settings.newEpisodes}
                      onChange={(v) => updateSetting("newEpisodes", v)}
                    />
                  </SettingRow>

                  <SettingRow
                    icon={Bookmark}
                    title="Watchlist Updates"
                    description="Receive updates about your watchlist."
                  >
                    <Toggle
                      checked={settings.watchlistUpdates}
                      onChange={(v) => updateSetting("watchlistUpdates", v)}
                    />
                  </SettingRow>

                  <SettingRow
                    icon={Film}
                    title="New Releases"
                    description="Stay informed about upcoming releases."
                  >
                    <Toggle
                      checked={settings.newReleases}
                      onChange={(v) => updateSetting("newReleases", v)}
                    />
                  </SettingRow>

                  <SettingRow
                    icon={Sparkles}
                    title="Personalized Recommendations"
                    description="Receive movie and TV recommendations."
                  >
                    <Toggle
                      checked={settings.recommendations}
                      onChange={(v) => updateSetting("recommendations", v)}
                    />
                  </SettingRow>

                  <SettingRow
                    icon={Bell}
                    title="Product Announcements"
                    description="Receive updates about new Cinevo features."
                    last
                  >
                    <Toggle
                      checked={settings.announcements}
                      onChange={(v) => updateSetting("announcements", v)}
                    />
                  </SettingRow>
                </SettingCard>
              )}

              {/* PRIVACY */}

              {activeTab === "privacy" && (
                <>
                  <SettingCard>
                    <SectionHeader
                      icon={ShieldCheck}
                      title="Privacy & Security"
                      description="Manage your connected account and security."
                    />

                    <div className="rounded-xl border border-white/[0.06] bg-black/20 p-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
                          <ShieldCheck size={22} />
                        </div>

                        <div>
                          <h4 className="text-sm font-bold">
                            TMDB Authentication
                          </h4>
                          <p className="mt-1 text-xs text-white/40">
                            Your TMDB account is connected.
                          </p>
                        </div>

                        <span className="ml-auto text-xs font-semibold text-green-400">
                          Active
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-white/[0.06] bg-black/20 p-5">
                      <div className="flex items-center gap-3">
                        <Lock size={20} className="text-red-500" />
                        <div>
                          <h4 className="text-sm font-bold">
                            Account Security
                          </h4>
                          <p className="mt-1 text-xs text-white/40">
                            Authentication is managed through TMDB.
                          </p>
                        </div>
                      </div>
                    </div>
                  </SettingCard>

                  <SettingCard>
                    <SectionHeader
                      icon={LogOut}
                      title="Sign Out"
                      description="End your current Cinevo session."
                    />

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h4 className="text-sm font-semibold">
                          Sign out of Cinevo
                        </h4>
                        <p className="mt-1 text-xs text-white/40">
                          Your account session will be disconnected.
                        </p>
                      </div>

                      <button
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-2 rounded-lg border border-red-600/30 bg-red-700/10 px-5 py-3 text-xs font-bold text-red-400 transition hover:bg-red-700 hover:text-white"
                      >
                        <LogOut size={15} />
                        Sign Out
                      </button>
                    </div>
                  </SettingCard>
                </>
              )}

              {/* DATA */}

              {activeTab === "data" && (
                <>
                  <SettingCard>
                    <SectionHeader
                      icon={Database}
                      title="Your Data"
                      description="Review and manage your personal Cinevo collections."
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        {
                          title: "Favorites",
                          count: accountStats.favorites,
                          icon: Heart,
                        },
                        {
                          title: "Watchlist",
                          count: accountStats.watchlist,
                          icon: Bookmark,
                        },
                        {
                          title: "Rated Movies",
                          count: accountStats.rated,
                          icon: Star,
                        },
                        {
                          title: "Viewing History",
                          count: historyCount,
                          icon: Eye,
                        },
                      ].map((item) => (
                        <div
                          key={item.title}
                          className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-black/20 p-4"
                        >
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-700/10 text-red-500">
                            <item.icon size={19} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold">
                              {item.title}
                            </p>
                            <p className="mt-1 text-xs text-white/40">
                              {item.count} items
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </SettingCard>

                  <SettingCard>
                    <SectionHeader
                      icon={Eye}
                      title="Viewing History"
                      description="Manage the movies and shows you've watched."
                    />

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h4 className="text-sm font-semibold">
                          Clear Viewing History
                        </h4>
                        <p className="mt-1 text-xs text-white/40">
                          Permanently remove all locally stored history.
                        </p>
                      </div>

                      <button
                        onClick={clearHistory}
                        className="flex items-center justify-center gap-2 rounded-lg border border-red-600/30 px-4 py-2.5 text-xs font-bold text-red-400 transition hover:bg-red-700 hover:text-white"
                      >
                        <Trash2 size={15} />
                        Clear History
                      </button>
                    </div>
                  </SettingCard>

                  <SettingCard>
                    <SectionHeader
                      icon={ShieldCheck}
                      title="Data & Privacy"
                      description="Understand where your information is stored."
                    />

                    <div className="space-y-3 text-xs leading-6 text-white/45">
                      <p>
                        TMDB account information, favorites, watchlists, and
                        ratings are retrieved from your TMDB account.
                      </p>

                      <p>
                        Cinevo interface and playback preferences are currently
                        stored in your browser’s local storage.
                      </p>

                      <p>
                        Your viewing history is stored locally under
                        <span className="mx-1 font-mono text-red-400">
                          cinevo_watch_history
                        </span>
                        .
                      </p>
                    </div>
                  </SettingCard>
                </>
              )}

              {/* SAVE BAR */}

              <div className="sticky bottom-4 z-20 flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#17181F]/95 p-4 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  {saved ? (
                    <>
                      <CircleCheck size={17} className="text-green-400" />
                      <span className="text-xs font-semibold text-green-400">
                        Changes saved successfully
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertCircle size={17} className="text-white/35" />
                      <span className="text-xs text-white/45">
                        Remember to save your preferences.
                      </span>
                    </>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={resetSettings}
                    className="flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-xs font-semibold text-white/50 transition hover:bg-white/[0.05] hover:text-white"
                  >
                    <RotateCcw size={14} />
                    Reset
                  </button>

                  <button
                    onClick={saveSettings}
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-red-800 disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Save size={15} />
                    )}
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </main>
          </div>
        )}
      </div>
    </section>
  );
}
