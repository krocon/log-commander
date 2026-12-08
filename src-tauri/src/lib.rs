//! Log Commander backend. The Rust side holds the data (a line index per open file); the frontend
//! only ever shows a window of it.
//!
//! - `session`: open files, queries, background jobs
//! - `tail`: following a file (notify + polling, partial lines, truncation, rotation)
//! - `indexer`: line index, block splitter, reading text back
//! - `level`, `profile`: level detection
//! - `fields`, `timestamp`: format detection, fields of a line, timestamps
//! - `filter`: filtered line list, text search
//! - `merge`: several files as one session, in time order
//! - `report_db`: the dashboard database (SQLite) and its guarded queries
//! - `export`, `anchor`, `workspace`: export jobs, anchored lines, workspace files (prompt 015)
//! - `spool`, `sources`: sources without a file (syslog …) write a spool the session follows (016)
//! - `update`: asks GitHub for the latest release (a hint only)
//! - `commands`: the thin Tauri command layer; everything else is free of Tauri

pub mod anchor;
pub mod commands;
#[cfg(debug_assertions)]
pub mod e2e;
pub mod encoding;
pub mod error;
pub mod export;
pub mod extract;
pub mod fields;
pub mod filter;
pub mod filter_expr;
pub mod i18n;
pub mod indexer;
pub mod level;
pub mod mcp;
pub mod menu_accel;
pub mod merge;
pub mod model;
pub mod order;
pub mod overview;
pub mod platform;
pub mod profile;
pub mod remote;
pub mod report_db;
pub mod session;
pub mod sources;
pub mod spool;
pub mod tail;
#[cfg(test)]
pub(crate) mod test_support;
pub mod timeline;
pub mod timestamp;
pub mod update;
pub mod views;
pub mod workspace;

use session::SessionManager;
use tauri::menu::{CheckMenuItem, Menu, MenuItem, SubmenuBuilder};
use tauri::{Emitter, Manager};

// Menu ids are action ids (prompt 021, `menu_accel::MENU_ACTIONS`): a chosen entry runs that action.
const MENU_OPEN: &str = "OPEN_FILE";
const MENU_OPEN_PATH: &str = "OPEN_PATH";
const MENU_MERGE: &str = "MERGE_FILES";
const MENU_EXPORT: &str = "EXPORT";
const MENU_WORKSPACE_OPEN: &str = "OPEN_WORKSPACE";
const MENU_WORKSPACE_SAVE: &str = "SAVE_WORKSPACE";
const MENU_OPEN_SOURCE: &str = "OPEN_SOURCE";
const MENU_OPEN_REMOTE: &str = "OPEN_REMOTE";
const MENU_SETTINGS: &str = "OPEN_SETTINGS";
const MENU_CLOSE_TAB: &str = "CLOSE_TAB";
const MENU_COLOR_SCHEME: &str = "COLOR_SCHEME";
const MENU_SHORTCUTS: &str = "OPEN_SHORTCUTS";
const MENU_CHECK_UPDATE: &str = "CHECK_UPDATE";
const MENU_LANG_PREFIX: &str = "SET_LANGUAGE_";
/// The window starts hidden (prompt 020) and is shown with the first colour scheme; at the latest then.
const SHOW_FALLBACK: std::time::Duration = std::time::Duration::from_secs(1);

pub fn run() {
    #[allow(unused_mut)] // changed by end-to-end runs (debug builds) only
    let mut context = tauri::generate_context!();
    let builder = tauri::Builder::default();
    #[cfg(debug_assertions)]
    let builder = match e2e::scenario() {
        Some(script) => {
            e2e::keep_in_background(builder, &mut context).on_page_load(move |webview, payload| {
                if payload.event() == tauri::webview::PageLoadEvent::Finished {
                    let _ = webview.eval(&script);
                }
            })
        }
        None => builder,
    };
    builder
        .plugin(tauri_plugin_cli::init())
        .plugin(tauri_plugin_dialog::init())
        // Only from Rust (`open_release_page`): the window has no permission of this plugin.
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        // The window starts hidden until its colour scheme is on (prompt 020): restoring "visible" would
        // show it before that.
        .plugin(
            tauri_plugin_window_state::Builder::default()
                .with_state_flags(
                    tauri_plugin_window_state::StateFlags::all()
                        - tauri_plugin_window_state::StateFlags::VISIBLE,
                )
                .build(),
        )
        .manage(SessionManager::default())
        .manage(export::ExportJobs::default())
        .manage(commands::McpState::default())
        .manage(commands::MenuState::default())
        .setup(|app| {
            // Prompt 020: a frontend that never applies a scheme must not leave the window hidden.
            let handle = app.handle().clone();
            std::thread::spawn(move || {
                std::thread::sleep(SHOW_FALLBACK);
                commands::show_main(&handle);
            });
            // Dashboard databases (prompt 012) live in this process's cache folder; what a crashed
            // process left behind is removed here.
            match app.path().app_cache_dir() {
                Ok(cache) => match report_db::ReportDir::prepare(&cache) {
                    Ok(dir) => {
                        app.state::<SessionManager>()
                            .set_report_dir(dir.path.clone());
                        app.manage(dir);
                    }
                    Err(e) => eprintln!("no folder for dashboards: {e}"),
                },
                Err(e) => eprintln!("no cache folder: {e}"),
            }
            // Spools of sources (prompt 016), cleaned up like the dashboards.
            if let Ok(cache) = app.path().app_cache_dir() {
                match spool::SpoolRoot::prepare(&cache) {
                    Ok(root) => app
                        .state::<SessionManager>()
                        .set_spool_root(std::sync::Arc::new(root)),
                    Err(e) => eprintln!("no folder for spools: {e}"),
                }
            }
            // SSH (prompt 017): host keys the user confirmed go into the app's own known_hosts,
            // `~/.ssh/known_hosts` is only read. End-to-end runs use neither the user's files nor
            // the real keychain.
            let hub = remote_hub(app.path().app_config_dir().ok());
            let hub = std::sync::Arc::new(hub);
            remote::start_sweeper(std::sync::Arc::downgrade(&hub));
            app.state::<SessionManager>().set_remote(hub);
            Ok(())
        })
        .menu(build_menu)
        .on_menu_event(|app, event| {
            let id = event.id().as_ref();
            if let Some(lang) = id.strip_prefix(MENU_LANG_PREFIX) {
                let _ = app.emit("menu-language", lang);
            } else if menu_accel::MENU_ACTIONS.contains(&id) {
                let _ = app.emit("menu-action", id);
            }
        })
        .invoke_handler(tauri::generate_handler![
            commands::open_log,
            commands::open_merged,
            commands::open_source,
            commands::set_spool_keep,
            commands::set_spool_limit,
            commands::kept_spools,
            commands::delete_kept_spools,
            commands::inspect_merge_source,
            commands::resort,
            commands::close_log,
            commands::get_lines,
            commands::set_filter,
            commands::open_view,
            commands::close_view,
            commands::set_profile,
            commands::get_columns,
            commands::preview_fields,
            commands::get_stats,
            commands::find_next,
            commands::find_prev,
            commands::get_position,
            commands::get_entry_range,
            commands::get_overview,
            commands::find_level,
            commands::get_timeline,
            commands::position_at_time,
            commands::get_entry,
            commands::copy_lines,
            commands::set_keep_on_rotate,
            commands::set_frozen,
            commands::list_profiles,
            commands::set_custom_profiles,
            commands::set_extract_rules,
            commands::load_extract_rules,
            commands::suggest_fields,
            commands::preview_extract_rule,
            commands::open_report,
            commands::close_report,
            commands::run_report,
            commands::get_report_schema,
            commands::export_view,
            commands::cancel_export,
            commands::line_anchors,
            commands::resolve_anchors,
            commands::read_workspace,
            commands::write_workspace,
            commands::probe_paths,
            commands::scripted_dialogs,
            commands::remote_hosts,
            commands::remote_list_dir,
            commands::forget_remote_secret,
            commands::winevent_supported,
            commands::winevent_channels,
            commands::forget_winevent_secret,
            commands::db_preview,
            commands::db_tables,
            commands::forget_db_secret,
            commands::set_window_chrome,
            commands::set_menu_accelerators,
            commands::set_menu_language,
            commands::subscribe_mcp,
            commands::mcp_set_enabled,
            commands::mcp_info,
            commands::mcp_reply,
            commands::mcp_disconnect,
            commands::mcp_probe,
            commands::check_for_update,
            commands::open_release_page,
            #[cfg(debug_assertions)]
            e2e::e2e_report,
            #[cfg(debug_assertions)]
            e2e::e2e_sftp_server,
            #[cfg(debug_assertions)]
            e2e::e2e_sftp_stop,
        ])
        .build(context)
        .expect("error while building Log Commander")
        .run(|app, event| {
            // Prompt 015: an export running while the app quits leaves no temporary file.
            if let tauri::RunEvent::Exit = event {
                app.state::<export::ExportJobs>().shutdown();
                // Prompt 022: the AI bridge closes, its endpoint file goes.
                app.state::<commands::McpState>().shutdown();
                // Prompt 016: listeners stop, spools are deleted or kept as chosen.
                app.state::<SessionManager>().close_all();
            }
        });
}

fn remote_hub(config_dir: Option<std::path::PathBuf>) -> remote::Hub {
    #[cfg(debug_assertions)]
    if e2e::scenario_active() {
        let dir = std::env::temp_dir().join(format!("lc-e2e-ssh-{}", std::process::id()));
        return remote::Hub::new(
            remote::trust::KnownHosts {
                user: None,
                app: dir.join("known_hosts"),
            },
            None,
            std::sync::Arc::new(remote::secrets::MemoryStore::default()),
        );
    }
    let env = remote::ssh_config::Environment::current();
    // Without a config folder nothing can be recorded (an unknown host key stays an error).
    let app = config_dir
        .map(|d| d.join("known_hosts"))
        .unwrap_or_default();
    remote::Hub::new(
        remote::trust::KnownHosts {
            user: env.as_ref().map(|e| e.ssh_dir().join("known_hosts")),
            app,
        },
        env,
        std::sync::Arc::new(SystemStore),
    )
}

/// The OS keychain behind the hub's store trait (set up on first use, not at start).
struct SystemStore;

impl remote::secrets::SecretStore for SystemStore {
    fn available(&self) -> bool {
        remote::secrets::system_store().available()
    }
    fn get(
        &self,
        account: &str,
    ) -> Result<Option<remote::secrets::Secret>, remote::secrets::StoreError> {
        remote::secrets::system_store().get(account)
    }
    fn set(
        &self,
        account: &str,
        secret: &remote::secrets::Secret,
    ) -> Result<(), remote::secrets::StoreError> {
        remote::secrets::system_store().set(account, secret)
    }
    fn delete(&self, account: &str) -> Result<(), remote::secrets::StoreError> {
        remote::secrets::system_store().delete(account)
    }
}

/// The platform's default menu plus File → Open…, Open Path…, Open Source…, Open Remote File…, Merge Files…, Export…, Open Workspace…,
/// Save Workspace…, Settings… and Close Tab, View → Colour Scheme… and Language ▸, Help → Keyboard Shortcuts… and Check for Updates….
/// The accelerators are the defaults; the frontend sets the keymap's with `set_menu_accelerators` (prompt 021).
fn build_menu<R: tauri::Runtime>(app: &tauri::AppHandle<R>) -> tauri::Result<Menu<R>> {
    build_menu_for(app, i18n::Locale::from_system(), "system")
}

pub(crate) fn build_menu_for<R: tauri::Runtime>(
    app: &tauri::AppHandle<R>,
    locale: i18n::Locale,
    language_setting: &str,
) -> tauri::Result<Menu<R>> {
    let t = i18n::menu_texts(locale);
    let active_setting = match language_setting.trim().to_ascii_lowercase().as_str() {
        "de" => "de",
        "en" => "en",
        "fr" => "fr",
        "es" => "es",
        "pl" => "pl",
        "ru" => "ru",
        _ => "system",
    };
    let menu = Menu::default(app)?;
    let open = MenuItem::with_id(app, MENU_OPEN, t.open, true, Some("CmdOrCtrl+O"))?;
    let open_path = MenuItem::with_id(
        app,
        MENU_OPEN_PATH,
        t.open_path,
        true,
        Some("CmdOrCtrl+Shift+O"),
    )?;
    let merge = MenuItem::with_id(app, MENU_MERGE, t.merge, true, Some("CmdOrCtrl+Shift+M"))?;
    let open_source = MenuItem::with_id(
        app,
        MENU_OPEN_SOURCE,
        t.open_source,
        true,
        Some("CmdOrCtrl+Shift+L"),
    )?;
    let open_remote = MenuItem::with_id(
        app,
        MENU_OPEN_REMOTE,
        t.open_remote,
        true,
        Some("CmdOrCtrl+Shift+H"),
    )?;
    let export = MenuItem::with_id(app, MENU_EXPORT, t.export, true, Some("CmdOrCtrl+Shift+E"))?;
    let workspace_open = MenuItem::with_id(
        app,
        MENU_WORKSPACE_OPEN,
        t.workspace_open,
        true,
        None::<&str>,
    )?;
    let workspace_save = MenuItem::with_id(
        app,
        MENU_WORKSPACE_SAVE,
        t.workspace_save,
        true,
        None::<&str>,
    )?;
    let close_tab = MenuItem::with_id(app, MENU_CLOSE_TAB, t.close_tab, true, Some("CmdOrCtrl+W"))?;
    let settings = MenuItem::with_id(app, MENU_SETTINGS, t.settings, true, Some("CmdOrCtrl+,"))?;
    let separator = tauri::menu::PredefinedMenuItem::separator(app)?;
    let separator2 = tauri::menu::PredefinedMenuItem::separator(app)?;
    let separator3 = tauri::menu::PredefinedMenuItem::separator(app)?;
    // Prompt 021: on macOS the default menu gives ⌘W to "Close Window"; ⌘W closes a tab here (as before), so the
    // menu says so, and the window closes with its button or ⌘Q.
    #[cfg(target_os = "macos")]
    remove_close_window(&menu)?;
    #[cfg(target_os = "macos")]
    let settings_in_app_menu = {
        let app_sub = menu
            .items()?
            .into_iter()
            .next()
            .and_then(|item| item.as_submenu().cloned());
        if let Some(app_sub) = app_sub {
            app_sub.insert_items(&[&separator3, &settings], 1)?;
            true
        } else {
            false
        }
    };
    #[cfg(not(target_os = "macos"))]
    let settings_in_app_menu = false;
    let file = menu.items()?.into_iter().find_map(|item| {
        let submenu = item.as_submenu()?;
        (submenu.text().ok()? == "File").then(|| submenu.clone())
    });
    match file {
        Some(file) => {
            file.set_text(t.file_menu)?;
            if settings_in_app_menu {
                file.insert_items(
                    &[
                        &open,
                        &open_path,
                        &open_source,
                        &open_remote,
                        &merge,
                        &export,
                        &separator,
                        &workspace_open,
                        &workspace_save,
                        &separator2,
                        &close_tab,
                    ],
                    0,
                )?;
            } else {
                file.insert_items(
                    &[
                        &open,
                        &open_path,
                        &open_source,
                        &open_remote,
                        &merge,
                        &export,
                        &separator,
                        &workspace_open,
                        &workspace_save,
                        &separator2,
                        &settings,
                        &separator3,
                        &close_tab,
                    ],
                    0,
                )?;
            }
        }
        None => {
            let mut file_builder = SubmenuBuilder::new(app, t.file_menu)
                .item(&open)
                .item(&open_path)
                .item(&open_source)
                .item(&open_remote)
                .item(&merge)
                .item(&export)
                .item(&separator)
                .item(&workspace_open)
                .item(&workspace_save)
                .item(&separator2);
            if !settings_in_app_menu {
                file_builder = file_builder.item(&settings).item(&separator3);
            }
            menu.append(&file_builder.item(&close_tab).build()?)?;
        }
    }
    // Prompt 020: View → Colour Scheme… opens the picker (Cmd/Ctrl+Alt+T in the frontend).
    let scheme = MenuItem::with_id(
        app,
        MENU_COLOR_SCHEME,
        t.color_scheme,
        true,
        Some("CmdOrCtrl+Alt+T"),
    )?;
    let lang_system = CheckMenuItem::with_id(
        app,
        format!("{MENU_LANG_PREFIX}system"),
        t.language_system,
        true,
        active_setting == "system",
        None::<&str>,
    )?;
    let lang_de = CheckMenuItem::with_id(
        app,
        format!("{MENU_LANG_PREFIX}de"),
        "Deutsch",
        true,
        active_setting == "de",
        None::<&str>,
    )?;
    let lang_en = CheckMenuItem::with_id(
        app,
        format!("{MENU_LANG_PREFIX}en"),
        "English",
        true,
        active_setting == "en",
        None::<&str>,
    )?;
    let lang_fr = CheckMenuItem::with_id(
        app,
        format!("{MENU_LANG_PREFIX}fr"),
        "Français",
        true,
        active_setting == "fr",
        None::<&str>,
    )?;
    let lang_es = CheckMenuItem::with_id(
        app,
        format!("{MENU_LANG_PREFIX}es"),
        "Español",
        true,
        active_setting == "es",
        None::<&str>,
    )?;
    let lang_pl = CheckMenuItem::with_id(
        app,
        format!("{MENU_LANG_PREFIX}pl"),
        "Polski",
        true,
        active_setting == "pl",
        None::<&str>,
    )?;
    let lang_ru = CheckMenuItem::with_id(
        app,
        format!("{MENU_LANG_PREFIX}ru"),
        "Русский",
        true,
        active_setting == "ru",
        None::<&str>,
    )?;
    let lang_sep = tauri::menu::PredefinedMenuItem::separator(app)?;
    let language_submenu = SubmenuBuilder::new(app, t.language_menu)
        .item(&lang_system)
        .item(&lang_sep)
        .item(&lang_de)
        .item(&lang_en)
        .item(&lang_fr)
        .item(&lang_es)
        .item(&lang_pl)
        .item(&lang_ru)
        .build()?;
    let view = menu.items()?.into_iter().find_map(|item| {
        let submenu = item.as_submenu()?;
        (submenu.text().ok()? == "View").then(|| submenu.clone())
    });
    match view {
        Some(view) => {
            view.set_text(t.view_menu)?;
            view.insert_items(&[&scheme, &language_submenu], 0)?;
        }
        None => menu.append(
            &SubmenuBuilder::new(app, t.view_menu)
                .item(&scheme)
                .item(&language_submenu)
                .build()?,
        )?,
    }
    // Prompt 021: Help → Keyboard Shortcuts… (the editor); its accelerator follows the keymap too.
    let shortcuts = MenuItem::with_id(
        app,
        MENU_SHORTCUTS,
        t.shortcuts,
        true,
        Some("CmdOrCtrl+Shift+K"),
    )?;
    let help = menu.items()?.into_iter().find_map(|item| {
        let submenu = item.as_submenu()?;
        (submenu.text().ok()? == "Help").then(|| submenu.clone())
    });
    // Asks GitHub for the latest release; no accelerator by default.
    let check_update =
        MenuItem::with_id(app, MENU_CHECK_UPDATE, t.check_update, true, None::<&str>)?;
    match help {
        Some(help) => {
            help.set_text(t.help_menu)?;
            help.insert_items(&[&shortcuts, &check_update], 0)?;
        }
        None => menu.append(
            &SubmenuBuilder::new(app, t.help_menu)
                .item(&shortcuts)
                .item(&check_update)
                .build()?,
        )?,
    }
    Ok(menu)
}

/// Removes the default "Close Window" entries (File and Window menu on macOS), which own ⌘W.
#[cfg(target_os = "macos")]
fn remove_close_window<R: tauri::Runtime>(menu: &Menu<R>) -> tauri::Result<()> {
    for top in menu.items()? {
        let Some(sub) = top.as_submenu() else {
            continue;
        };
        for item in sub.items()? {
            let close = item
                .as_predefined_menuitem()
                .and_then(|p| p.text().ok())
                .is_some_and(|text| text.replace('&', "") == "Close Window");
            if close {
                sub.remove(&item)?;
            }
        }
    }
    Ok(())
}
