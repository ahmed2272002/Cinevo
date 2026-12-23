
"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

export type SettingsData = {
  language: string;
  country: string;
  timeFormat: string;
  landingPage: string;
  reducedMotion: boolean;
  autoplay: boolean;
  autoplayTrailers: boolean;
  subtitleLanguage: string;
  subtitleSize: string;
  videoQuality: string;
  rememberPlayback: boolean;
  movies: boolean;
  tvShows: boolean;
  anime: boolean;
  adultContent: boolean;
  preferredGenres?: string[];
  newEpisodes: boolean;
  watchlistUpdates: boolean;
  newReleases: boolean;
  recommendations: boolean;
  announcements: boolean;
};

export const DEFAULT_SETTINGS: SettingsData = {
  language: "en",
  country: "US",
  timeFormat: "12",
  landingPage: "home",
  reducedMotion: false,
  autoplay: true,
  autoplayTrailers: false,
  subtitleLanguage: "en",
  subtitleSize: "medium",
  videoQuality: "auto",
  rememberPlayback: true,
  movies: true,
  tvShows: true,
  anime: true,
  adultContent: false,
  newEpisodes: true,
  watchlistUpdates: true,
  newReleases: true,
  recommendations: false,
  announcements: false,
};

type SettingsContextType = {
  settings: SettingsData;
  setSettings: React.Dispatch<React.SetStateAction<SettingsData>>;
  updateSettings: (newSettings: SettingsData) => void;
  resetSettings: () => void;
  isSettingsLoaded: boolean;
};

const SettingsContext = createContext<SettingsContextType | null>(null);

const STORAGE_KEY = "cinevo_settings";

const subscribeToHydration = () => () => {};
const clientHydrated = () => true;
const serverHydrated = () => false;

export function SettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const isSettingsLoaded = useSyncExternalStore(
    subscribeToHydration, clientHydrated, serverHydrated
  );
  const initial = useMemo(() => {
    if (!isSettingsLoaded) return { settings: DEFAULT_SETTINGS, stored: false };
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return { settings: DEFAULT_SETTINGS, stored: false };
      const persisted = { ...JSON.parse(stored) };
      delete persisted.preferredGenres;
      return { settings: { ...DEFAULT_SETTINGS, ...persisted } as SettingsData, stored: true };
    } catch (error) {
      console.error("Settings loading error:", error);
      return { settings: DEFAULT_SETTINGS, stored: false };
    }
  }, [isSettingsLoaded]);
  const [updatedSettings, setUpdatedSettings] = useState<SettingsData | null>(null);
  const settings = updatedSettings ?? initial.settings;
  const setSettings = useCallback<React.Dispatch<React.SetStateAction<SettingsData>>>(
    (action) => {
      setUpdatedSettings(previous => typeof action === "function"
        ? action(previous ?? initial.settings)
        : action);
    },
    [initial.settings]
  );

  useEffect(() => {
    if (!isSettingsLoaded) return;
    try {
      document.cookie = "cinevo_preferred_genres=; path=/; max-age=0";
      if (initial.stored) {
        const loadedSettings = initial.settings;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(loadedSettings));
        document.cookie = `cinevo_movies=${loadedSettings.movies}; path=/; max-age=31536000; SameSite=Lax`;
        document.cookie = `cinevo_tv_shows=${loadedSettings.tvShows}; path=/; max-age=31536000; SameSite=Lax`;
        document.cookie = `cinevo_anime=${loadedSettings.anime}; path=/; max-age=31536000; SameSite=Lax`;
      }
    } catch (error) {
      console.error("Settings loading error:", error);
    }
  }, [isSettingsLoaded, initial]);

  useEffect(() => {
    if (!isSettingsLoaded) return;

    document.documentElement.lang = settings.language;
    document.documentElement.dir =
      settings.language === "ar" ? "rtl" : "ltr";

    document.documentElement.classList.toggle(
      "reduce-motion",
      settings.reducedMotion
    );
  }, [settings, isSettingsLoaded]);

  function updateSettings(newSettings: SettingsData) {
  const settingsToStore = { ...newSettings };
  delete settingsToStore.preferredGenres;

  setSettings(settingsToStore);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(settingsToStore));

  document.cookie = `cinevo_country=${newSettings.country}; path=/; max-age=31536000; SameSite=Lax`;
  document.cookie = `cinevo_language=${newSettings.language}; path=/; max-age=31536000; SameSite=Lax`;
  document.cookie = `cinevo_adult_content=${newSettings.adultContent}; path=/; max-age=31536000; SameSite=Lax`;
  document.cookie = `cinevo_movies=${newSettings.movies}; path=/; max-age=31536000; SameSite=Lax`;
  document.cookie = `cinevo_tv_shows=${newSettings.tvShows}; path=/; max-age=31536000; SameSite=Lax`;
  document.cookie = `cinevo_anime=${newSettings.anime}; path=/; max-age=31536000; SameSite=Lax`;
  document.cookie = "cinevo_preferred_genres=; path=/; max-age=0";

  window.dispatchEvent(new Event("cinevo-settings-updated"));
}

  function resetSettings() {
    updateSettings(DEFAULT_SETTINGS);
  }

  return (
    <SettingsContext.Provider
      value={{
        settings,
        setSettings,
        updateSettings,
        resetSettings,
        isSettingsLoaded,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error("useSettings must be used inside SettingsProvider");
  }

  return context;
}
