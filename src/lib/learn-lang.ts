/** Languages the Learn pages are available in. The rest of the site is in English. */
export const LEARN_LANGS = [
  { code: "en", name: "English", english: "English" },
  { code: "sr", name: "Srpski / Hrvatski", english: "Serbian / Croatian" },
  { code: "de", name: "Deutsch", english: "German" },
  { code: "fr", name: "Français", english: "French" },
  { code: "es", name: "Español", english: "Spanish" },
  { code: "pt", name: "Português (Brasil)", english: "Portuguese (Brazil)" },
  { code: "zh", name: "简体中文", english: "Chinese (Simplified)" },
  { code: "hu", name: "Magyar", english: "Hungarian" },
  { code: "sl", name: "Slovenščina", english: "Slovenian" },
  { code: "tr", name: "Türkçe", english: "Turkish" },
  { code: "vi", name: "Tiếng Việt", english: "Vietnamese" },
  { code: "ru", name: "Русский", english: "Russian" },
  { code: "uk", name: "Українська", english: "Ukrainian" },
] as const;

export type LearnLang = (typeof LEARN_LANGS)[number]["code"];

/** First-party cookie that holds the chosen Learn language. Set only when you pick one. */
export const LEARN_LANG_COOKIE = "gumshoe_lang";
export const LEARN_LANG_MAX_AGE = 365 * 24 * 60 * 60;

/** BCP 47 tag for the lang attribute. */
export const LANG_TAG: Record<LearnLang, string> = {
  en: "en",
  sr: "sr-Latn",
  de: "de",
  fr: "fr",
  es: "es",
  pt: "pt-BR",
  zh: "zh-Hans",
  hu: "hu",
  sl: "sl",
  tr: "tr",
  vi: "vi",
  ru: "ru",
  uk: "uk",
};

export function isLearnLang(v: unknown): v is LearnLang {
  return typeof v === "string" && LEARN_LANGS.some((l) => l.code === v);
}
