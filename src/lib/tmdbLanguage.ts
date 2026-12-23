const LANGUAGE_LOCALES: Record<string, string> = {
  en: "en-US",
  ar: "ar-SA",
  fr: "fr-FR",
  es: "es-ES",
  de: "de-DE",
};

export function getTmdbLocale(language: string = "en") {
  return LANGUAGE_LOCALES[language] || "en-US";
}
