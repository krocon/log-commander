export type SupportedLocale = 'de' | 'en' | 'fr' | 'es' | 'pl' | 'ru';
export type LanguageSetting = 'system' | SupportedLocale;

export interface LanguageOption {
  readonly code: LanguageSetting;
  readonly nativeLabel: string;
}

export const SUPPORTED_LOCALES: readonly SupportedLocale[] = ['de', 'en', 'fr', 'es', 'pl', 'ru'];

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'system', nativeLabel: 'System' },
  { code: 'de', nativeLabel: 'Deutsch' },
  { code: 'en', nativeLabel: 'English' },
  { code: 'fr', nativeLabel: 'Français' },
  { code: 'es', nativeLabel: 'Español' },
  { code: 'pl', nativeLabel: 'Polski' },
  { code: 'ru', nativeLabel: 'Русский' },
];

export const INTL_LOCALES: Readonly<Record<SupportedLocale, string>> = {
  de: 'de-DE',
  en: 'en-US',
  fr: 'fr-FR',
  es: 'es-ES',
  pl: 'pl-PL',
  ru: 'ru-RU',
};

export function isLanguageSetting(value: unknown): value is LanguageSetting {
  return (
    value === 'system' ||
    value === 'de' ||
    value === 'en' ||
    value === 'fr' ||
    value === 'es' ||
    value === 'pl' ||
    value === 'ru'
  );
}

export function detectSystemLanguage(): string {
  if (typeof navigator === 'undefined') return 'en';
  const langs =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];
  for (const candidate of langs) {
    if (typeof candidate !== 'string' || !candidate.trim()) continue;
    const base = candidate.trim().toLowerCase().split(/[-_]/)[0];
    if (
      base === 'de' ||
      base === 'en' ||
      base === 'fr' ||
      base === 'es' ||
      base === 'pl' ||
      base === 'ru'
    ) {
      return candidate;
    }
  }
  return navigator.language || 'en';
}

export function resolveLocale(setting: string, systemLang?: string): SupportedLocale {
  const normalized = setting.trim().toLowerCase();
  if (
    normalized === 'de' ||
    normalized === 'en' ||
    normalized === 'fr' ||
    normalized === 'es' ||
    normalized === 'pl' ||
    normalized === 'ru'
  ) {
    return normalized;
  }

  const candidate = (systemLang ?? detectSystemLanguage()).trim().toLowerCase();
  if (candidate.startsWith('de')) return 'de';
  if (candidate.startsWith('fr')) return 'fr';
  if (candidate.startsWith('es')) return 'es';
  if (candidate.startsWith('pl')) return 'pl';
  if (candidate.startsWith('ru')) return 'ru';
  return 'en';
}

export type PluralCategory = 'one' | 'few' | 'other';

/** Grammatical plural category for integer counts across all 6 supported languages. */
export function pluralCategory(count: number, locale: SupportedLocale): PluralCategory {
  const abs = Math.abs(Math.trunc(count));
  if (locale === 'fr') return abs <= 1 ? 'one' : 'other';
  if (locale === 'pl') {
    if (abs === 1) return 'one';
    const mod10 = abs % 10;
    const mod100 = abs % 100;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'few';
    return 'other';
  }
  if (locale === 'ru') {
    const mod10 = abs % 10;
    const mod100 = abs % 100;
    if (mod10 === 1 && mod100 !== 11) return 'one';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'few';
    return 'other';
  }
  return abs === 1 ? 'one' : 'other';
}
