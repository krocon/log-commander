import { Injectable, computed, effect, inject, untracked } from '@angular/core';
import { isTauri } from '@tauri-apps/api/core';
import { call } from '../backend/call';
import { SettingsService } from '../settings/settings.service';
import {
  PluralBaseKey,
  TranslationKey,
  activeLocale,
  translateFor,
  translatePluralFor,
} from './i18n';
import {
  INTL_LOCALES,
  LANGUAGE_OPTIONS,
  LanguageOption,
  LanguageSetting,
  SupportedLocale,
  detectSystemLanguage,
  isLanguageSetting,
  resolveLocale,
} from './i18n.types';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly settings = inject(SettingsService);

  readonly options: readonly LanguageOption[] = LANGUAGE_OPTIONS;

  readonly languageSetting = computed<LanguageSetting>(() => {
    const raw = this.settings.settings().language;
    return isLanguageSetting(raw) ? raw : 'system';
  });

  readonly locale = computed<SupportedLocale>(() => resolveLocale(this.languageSetting()));

  readonly intlLocale = computed<string>(() => INTL_LOCALES[this.locale()]);

  constructor() {
    effect(() => {
      const setting = this.languageSetting();
      const loc = this.locale();
      activeLocale.set(loc);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = loc;
      }
      if (isTauri() && this.settings.loaded()) {
        const systemLang = detectSystemLanguage();
        untracked(() => {
          void call('set_menu_language', { language: setting, systemLang }).catch(() => undefined);
        });
      }
    });
  }

  t(key: TranslationKey, params?: Record<string, string | number>): string {
    return translateFor(this.locale(), key, params);
  }

  plural(baseKey: PluralBaseKey, count: number, params?: Record<string, string | number>): string {
    return translatePluralFor(this.locale(), baseKey, count, params);
  }

  setLanguage(language: LanguageSetting): void {
    this.settings.update({ language });
    activeLocale.set(resolveLocale(language));
    if (typeof document !== 'undefined') {
      document.documentElement.lang = activeLocale();
    }
  }
}

export * from './i18n';
export * from './i18n.types';
