import { signal } from '@angular/core';
import type { ActionGroup, ActionId } from '../actions/action-catalog';
import {
  INTL_LOCALES,
  PluralCategory,
  SupportedLocale,
  pluralCategory,
  resolveLocale,
} from './i18n.types';
import { DE_TRANSLATIONS, TranslationKey } from './translations.de';
import { EN_TRANSLATIONS } from './translations.en';
import { ES_TRANSLATIONS } from './translations.es';
import { FR_TRANSLATIONS } from './translations.fr';
import { PL_TRANSLATIONS } from './translations.pl';
import { RU_TRANSLATIONS } from './translations.ru';

export const TRANSLATION_CATALOGS: Readonly<
  Record<SupportedLocale, Readonly<Record<TranslationKey, string>>>
> = {
  de: DE_TRANSLATIONS,
  en: EN_TRANSLATIONS,
  fr: FR_TRANSLATIONS,
  es: ES_TRANSLATIONS,
  pl: PL_TRANSLATIONS,
  ru: RU_TRANSLATIONS,
};

/** Reactive active UI locale; synced by `I18nService` from `SettingsService`. */
export const activeLocale = signal<SupportedLocale>(resolveLocale('system'));

export function setActiveLocale(locale: SupportedLocale): void {
  activeLocale.set(locale);
}

export function currentIntlLocale(locale: SupportedLocale = activeLocale()): string {
  return INTL_LOCALES[locale];
}

export function translateFor(
  locale: SupportedLocale,
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  const catalog = TRANSLATION_CATALOGS[locale] ?? EN_TRANSLATIONS;
  let template = catalog[key] ?? EN_TRANSLATIONS[key] ?? DE_TRANSLATIONS[key] ?? key;
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      template = template.replaceAll(`{${name}}`, String(value));
    }
  }
  return template;
}

/** Reactive lookup reading `activeLocale()`. Safe inside templates, computeds, and plain helpers. */
export function tr(key: TranslationKey, params?: Record<string, string | number>): string {
  return translateFor(activeLocale(), key, params);
}

export type PluralBaseKey = {
  [K in TranslationKey]: K extends `${infer Base}.one` ? Base : never;
}[TranslationKey];

export function translatePluralFor(
  locale: SupportedLocale,
  baseKey: PluralBaseKey,
  count: number,
  params?: Record<string, string | number>,
): string {
  const cat: PluralCategory = pluralCategory(count, locale);
  const key = `${baseKey}.${cat}` as TranslationKey;
  return translateFor(locale, key, { count, ...params });
}

export function trPlural(
  baseKey: PluralBaseKey,
  count: number,
  params?: Record<string, string | number>,
): string {
  return translatePluralFor(activeLocale(), baseKey, count, params);
}

export function actionLabel(id: ActionId): string {
  return tr(`action.${id}` as TranslationKey);
}

export function actionGroupLabel(group: ActionGroup): string {
  return tr(`actionGroup.${group}` as TranslationKey);
}

export type { TranslationKey };
