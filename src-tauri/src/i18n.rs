//! Native menu localization for Log Commander (6 languages + system fallback to English).

use std::sync::OnceLock;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Locale {
    De,
    En,
    Fr,
    Es,
    Pl,
    Ru,
}

impl Locale {
    pub const ALL: [Self; 6] = [Self::De, Self::En, Self::Fr, Self::Es, Self::Pl, Self::Ru];

    pub const fn as_code(self) -> &'static str {
        match self {
            Self::De => "de",
            Self::En => "en",
            Self::Fr => "fr",
            Self::Es => "es",
            Self::Pl => "pl",
            Self::Ru => "ru",
        }
    }

    pub fn from_setting(setting: &str) -> Self {
        resolve_locale(setting, Some(cached_system_locale()))
    }

    pub fn from_system() -> Self {
        resolve_locale("system", Some(cached_system_locale()))
    }
}

pub fn resolve_locale(setting: &str, system_lang: Option<&str>) -> Locale {
    match setting.trim().to_ascii_lowercase().as_str() {
        "de" => return Locale::De,
        "en" => return Locale::En,
        "fr" => return Locale::Fr,
        "es" => return Locale::Es,
        "pl" => return Locale::Pl,
        "ru" => return Locale::Ru,
        _ => {}
    }

    let candidate = system_lang.unwrap_or("en").trim().to_ascii_lowercase();
    if candidate.starts_with("de") {
        Locale::De
    } else if candidate.starts_with("fr") {
        Locale::Fr
    } else if candidate.starts_with("es") {
        Locale::Es
    } else if candidate.starts_with("pl") {
        Locale::Pl
    } else if candidate.starts_with("ru") {
        Locale::Ru
    } else {
        Locale::En
    }
}

fn cached_system_locale() -> &'static str {
    static SYSTEM_LOCALE: OnceLock<String> = OnceLock::new();
    SYSTEM_LOCALE.get_or_init(detect_system_locale).as_str()
}

fn detect_system_locale() -> String {
    for key in ["LC_ALL", "LC_MESSAGES", "LANG", "LANGUAGE"] {
        if let Ok(val) = std::env::var(key) {
            let trimmed = val.split(':').next().unwrap_or("").trim();
            if !trimmed.is_empty()
                && !trimmed.eq_ignore_ascii_case("C")
                && !trimmed.starts_with("C.")
                && trimmed != "POSIX"
            {
                return trimmed.to_string();
            }
        }
    }
    "en".to_string()
}

#[derive(Debug, Clone, Copy)]
pub struct MenuTexts {
    pub file_menu: &'static str,
    pub view_menu: &'static str,
    pub help_menu: &'static str,
    pub open: &'static str,
    pub open_path: &'static str,
    pub open_source: &'static str,
    pub open_remote: &'static str,
    pub merge: &'static str,
    pub export: &'static str,
    pub workspace_open: &'static str,
    pub workspace_save: &'static str,
    pub close_tab: &'static str,
    pub color_scheme: &'static str,
    pub language_menu: &'static str,
    pub language_system: &'static str,
    pub settings: &'static str,
    pub shortcuts: &'static str,
    pub check_update: &'static str,
}

pub const fn menu_texts(locale: Locale) -> MenuTexts {
    match locale {
        Locale::De => MenuTexts {
            file_menu: "Datei",
            view_menu: "Ansicht",
            help_menu: "Hilfe",
            open: "Öffnen…",
            open_path: "Pfad öffnen…",
            open_source: "Quelle öffnen…",
            open_remote: "Remote-Datei öffnen…",
            merge: "Dateien zusammenführen…",
            export: "Exportieren…",
            workspace_open: "Arbeitsstand öffnen…",
            workspace_save: "Arbeitsstand speichern…",
            close_tab: "Tab schließen",
            color_scheme: "Farbschema…",
            language_menu: "Sprache",
            language_system: "System",
            settings: "Einstellungen…",
            shortcuts: "Tastenkürzel…",
            check_update: "Nach Updates suchen…",
        },
        Locale::En => MenuTexts {
            file_menu: "File",
            view_menu: "View",
            help_menu: "Help",
            open: "Open…",
            open_path: "Open Path…",
            open_source: "Open Source…",
            open_remote: "Open Remote File…",
            merge: "Merge Files…",
            export: "Export…",
            workspace_open: "Open Workspace…",
            workspace_save: "Save Workspace…",
            close_tab: "Close Tab",
            color_scheme: "Colour Scheme…",
            language_menu: "Language",
            language_system: "System",
            settings: "Settings…",
            shortcuts: "Keyboard Shortcuts…",
            check_update: "Check for Updates…",
        },
        Locale::Fr => MenuTexts {
            file_menu: "Fichier",
            view_menu: "Affichage",
            help_menu: "Aide",
            open: "Ouvrir…",
            open_path: "Ouvrir un chemin…",
            open_source: "Ouvrir une source…",
            open_remote: "Ouvrir un fichier distant…",
            merge: "Fusionner les fichiers…",
            export: "Exporter…",
            workspace_open: "Ouvrir l’espace de travail…",
            workspace_save: "Enregistrer l’espace de travail…",
            close_tab: "Fermer l’onglet",
            color_scheme: "Palette de couleurs…",
            language_menu: "Langue",
            language_system: "Système",
            settings: "Paramètres…",
            shortcuts: "Raccourcis clavier…",
            check_update: "Rechercher des mises à jour…",
        },
        Locale::Es => MenuTexts {
            file_menu: "Archivo",
            view_menu: "Ver",
            help_menu: "Ayuda",
            open: "Abrir…",
            open_path: "Abrir ruta…",
            open_source: "Abrir fuente…",
            open_remote: "Abrir archivo remoto…",
            merge: "Combinar archivos…",
            export: "Exportar…",
            workspace_open: "Abrir espacio de trabajo…",
            workspace_save: "Guardar espacio de trabajo…",
            close_tab: "Cerrar pestaña",
            color_scheme: "Esquema de colores…",
            language_menu: "Idioma",
            language_system: "Sistema",
            settings: "Configuración…",
            shortcuts: "Atajos de teclado…",
            check_update: "Buscar actualizaciones…",
        },
        Locale::Pl => MenuTexts {
            file_menu: "Plik",
            view_menu: "Widok",
            help_menu: "Pomoc",
            open: "Otwórz…",
            open_path: "Otwórz ścieżkę…",
            open_source: "Otwórz źródło…",
            open_remote: "Otwórz plik zdalny…",
            merge: "Połącz pliki…",
            export: "Eksportuj…",
            workspace_open: "Otwórz obszar roboczy…",
            workspace_save: "Zapisz obszar roboczy…",
            close_tab: "Zamknij kartę",
            color_scheme: "Motyw kolorystyczny…",
            language_menu: "Język",
            language_system: "Systemowy",
            settings: "Ustawienia…",
            shortcuts: "Skróty klawiszowe…",
            check_update: "Sprawdź aktualizacje…",
        },
        Locale::Ru => MenuTexts {
            file_menu: "Файл",
            view_menu: "Вид",
            help_menu: "Справка",
            open: "Открыть…",
            open_path: "Открыть путь…",
            open_source: "Открыть источник…",
            open_remote: "Открыть удалённый файл…",
            merge: "Объединить файлы…",
            export: "Экспорт…",
            workspace_open: "Открыть рабочую область…",
            workspace_save: "Сохранить рабочую область…",
            close_tab: "Закрыть вкладку",
            color_scheme: "Цветовая схема…",
            language_menu: "Язык",
            language_system: "Система",
            settings: "Настройки…",
            shortcuts: "Горячие клавиши…",
            check_update: "Проверить обновления…",
        },
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn resolves_explicit_and_system_locales() {
        assert_eq!(resolve_locale("de", Some("en-US")), Locale::De);
        assert_eq!(resolve_locale("en", Some("de-DE")), Locale::En);
        assert_eq!(resolve_locale("fr", Some("de-DE")), Locale::Fr);
        assert_eq!(resolve_locale("es", Some("de-DE")), Locale::Es);
        assert_eq!(resolve_locale("pl", Some("de-DE")), Locale::Pl);
        assert_eq!(resolve_locale("ru", Some("de-DE")), Locale::Ru);

        assert_eq!(resolve_locale("system", Some("de-AT")), Locale::De);
        assert_eq!(resolve_locale("system", Some("fr_FR.UTF-8")), Locale::Fr);
        assert_eq!(resolve_locale("system", Some("es-MX")), Locale::Es);
        assert_eq!(resolve_locale("system", Some("pl-PL")), Locale::Pl);
        assert_eq!(resolve_locale("system", Some("ru_RU")), Locale::Ru);
        assert_eq!(resolve_locale("system", Some("ja-JP")), Locale::En);
        assert_eq!(resolve_locale("system", None), Locale::En);
        assert_eq!(resolve_locale("unknown", Some("fr-CA")), Locale::Fr);
    }

    #[test]
    fn all_six_locales_have_non_empty_menu_texts() {
        for locale in Locale::ALL {
            assert_eq!(locale.as_code().len(), 2);
            let t = menu_texts(locale);
            for field in [
                t.file_menu,
                t.view_menu,
                t.help_menu,
                t.open,
                t.open_path,
                t.open_source,
                t.open_remote,
                t.merge,
                t.export,
                t.workspace_open,
                t.workspace_save,
                t.close_tab,
                t.color_scheme,
                t.language_menu,
                t.language_system,
                t.settings,
                t.shortcuts,
                t.check_update,
            ] {
                assert!(!field.trim().is_empty(), "empty menu text for {locale:?}");
            }
        }
    }
}
