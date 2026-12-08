import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import {
  I18nService,
  LANGUAGE_OPTIONS,
  SUPPORTED_LOCALES,
  TRANSLATION_CATALOGS,
  TranslationKey,
  pluralCategory,
  resolveLocale,
  setActiveLocale,
  tr,
  trPlural,
} from './i18n.service';
import { DEFAULT_SETTINGS } from '../settings/settings.models';
import { DE_TRANSLATIONS } from './translations.de';

function placeholders(template: string): string[] {
  const matches = template.match(/\{[a-zA-Z0-9_]+\}/g) ?? [];
  return [...new Set(matches)].sort();
}

describe('I18nService', () => {
  afterEach(() => {
    setActiveLocale('de');
    document.documentElement.lang = 'de';
  });

  it('resolves explicit locales and system locale with fallback to English', () => {
    expect(resolveLocale('de', 'en-US')).toBe('de');
    expect(resolveLocale('en', 'de-DE')).toBe('en');
    expect(resolveLocale('fr', 'de-DE')).toBe('fr');
    expect(resolveLocale('es', 'de-DE')).toBe('es');
    expect(resolveLocale('pl', 'de-DE')).toBe('pl');
    expect(resolveLocale('ru', 'de-DE')).toBe('ru');

    expect(resolveLocale('system', 'de-AT')).toBe('de');
    expect(resolveLocale('system', 'en-GB')).toBe('en');
    expect(resolveLocale('system', 'fr-FR')).toBe('fr');
    expect(resolveLocale('system', 'es-ES')).toBe('es');
    expect(resolveLocale('system', 'pl-PL')).toBe('pl');
    expect(resolveLocale('system', 'ru-RU')).toBe('ru');
    expect(resolveLocale('system', 'ja-JP')).toBe('en');
  });

  it('exposes system plus all 6 languages with native names', () => {
    expect(LANGUAGE_OPTIONS).toEqual([
      { code: 'system', nativeLabel: 'System' },
      { code: 'de', nativeLabel: 'Deutsch' },
      { code: 'en', nativeLabel: 'English' },
      { code: 'fr', nativeLabel: 'Français' },
      { code: 'es', nativeLabel: 'Español' },
      { code: 'pl', nativeLabel: 'Polski' },
      { code: 'ru', nativeLabel: 'Русский' },
    ]);
  });

  it('has complete, non-empty translations with matching placeholders across all 6 languages', () => {
    const keys = Object.keys(DE_TRANSLATIONS) as TranslationKey[];
    expect(keys.length).toBeGreaterThan(300);

    for (const locale of SUPPORTED_LOCALES) {
      const catalog = TRANSLATION_CATALOGS[locale];
      expect(Object.keys(catalog).sort()).toEqual([...keys].sort());
      for (const key of keys) {
        const value = catalog[key];
        expect(value.trim().length, `${locale}.${key} must not be empty`).toBeGreaterThan(0);
        expect(
          placeholders(value),
          `${locale}.${key} placeholders must match German catalog`,
        ).toEqual(placeholders(DE_TRANSLATIONS[key]));
      }
    }
  });

  it('handles plural categories accurately for Slavic, Romance and Germanic languages', () => {
    expect(pluralCategory(1, 'pl')).toBe('one');
    expect(pluralCategory(2, 'pl')).toBe('few');
    expect(pluralCategory(4, 'pl')).toBe('few');
    expect(pluralCategory(5, 'pl')).toBe('other');
    expect(pluralCategory(12, 'pl')).toBe('other');
    expect(pluralCategory(22, 'pl')).toBe('few');

    expect(pluralCategory(1, 'ru')).toBe('one');
    expect(pluralCategory(21, 'ru')).toBe('one');
    expect(pluralCategory(2, 'ru')).toBe('few');
    expect(pluralCategory(24, 'ru')).toBe('few');
    expect(pluralCategory(5, 'ru')).toBe('other');
    expect(pluralCategory(11, 'ru')).toBe('other');

    expect(pluralCategory(0, 'fr')).toBe('one');
    expect(pluralCategory(1, 'fr')).toBe('one');
    expect(pluralCategory(2, 'fr')).toBe('other');
  });

  it('updates reactive translations, helper functions, and <html lang> live on switch', () => {
    expect(DEFAULT_SETTINGS.language).toBe('system');
    TestBed.configureTestingModule({});
    const i18n = TestBed.inject(I18nService);
    TestBed.flushEffects();

    expect(i18n.languageSetting()).toBe('system');
    expect(i18n.locale()).toBe('de');
    expect(document.documentElement.lang).toBe('de');
    expect(i18n.t('settings.title')).toBe('Einstellungen');

    i18n.setLanguage('en');
    TestBed.flushEffects();
    expect(i18n.locale()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(i18n.t('settings.title')).toBe('Settings');
    expect(tr('settings.title')).toBe('Settings');

    i18n.setLanguage('pl');
    TestBed.flushEffects();
    expect(document.documentElement.lang).toBe('pl');
    expect(trPlural('merge.tabTitle', 2)).toContain('2');
    expect(trPlural('merge.tabTitle', 5)).toContain('5');

    i18n.setLanguage('ru');
    TestBed.flushEffects();
    expect(document.documentElement.lang).toBe('ru');
    expect(i18n.t('settings.title')).toBe('Настройки');
  });
});
