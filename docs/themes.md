# Colours and Colour Schemes

> **[English](themes.md)** · [Deutsch](de/themes.md) · [Français](fr/themes.md) · [Español](es/themes.md) · [Polski](pl/themes.md) · [Русский](ru/themes.md)

Log Commander ships with **17 colour schemes**: the **dark** and **light** base schemes plus 15 schemes modelled after
well-known editor themes (prompt 020). They are chosen from a gallery with live previews (“◐” in the toolbar, View ▸
Colour Scheme…, `Cmd/Ctrl+Alt+T`, Settings ▸ “Choose colour scheme…”). Level colours can additionally be customised in
the settings; they sit on top of every scheme. All colours are design tokens — components only use `var(--…)`, never
hard-coded colour values.

![Colour scheme gallery](screenshots/scheme-picker.png)

## Structure

```css
/* src/styles.css */
/* @theme dark */
:root { --bg-app: #14171c; … }
/* @end */

/* @theme light */
:root[data-theme='light'] { --bg-app: #fbfbfc; … }
/* @end */

:root { --font-ui: …; --font-mono: …; --radius: 5px; }   /* non-colour, shared by both */
```

- **`src/styles.css` is the source of truth for dark and light.** dark is the base value on `:root`; light overrides it
  via `data-theme='light'`. Every colour token appears in **both** blocks as a six-digit hex value.
- **All other schemes** live as JSON files in `src/app/core/theme/themes/<id>.json` (`{ id, name, dark, tokens }`) and
  contain only what differs from the base of their polarity. A forgotten token is therefore never empty.
- `themes/dark.json` and `themes/light.json` expose the base values to the frontend (preview thumbnails, contrast
  checks). They are not edited by hand: `npm run contrast -- --write-base` generates them from `styles.css`, and
  `npm run contrast` fails if they diverge.
- **Catalogue** `src/app/core/theme/tokens.ts`: every token with its group, display name and kind (`color`, `font`). The
  colour tokens match the `@theme` blocks exactly (enforced by tests). A scheme may override `--font-ui` and
  `--font-mono` (Matrix and Amber use monospace everywhere).
- The GuiExpert Table of the log view receives its colours via `--ge-table-*` in `log-table-view.css`, exclusively as
  `var(--token)` or `transparent` (tested in `scripts/theme-from-fnf.test.mjs`). It therefore follows every scheme; the
  table's own stylesheet is not included.

## Selection and Application

Setting `themeSelection` = `{ mode: 'system' | 'fixed', theme, light, dark }` (default: follow system with light and
dark). “Follow system” uses a selectable light scheme and dark scheme. The legacy `theme` setting
(`system`/`dark`/`light`) is migrated in `mergeSettings`: `system` → follow system, `dark`/`light` → fixed.

`ThemeService` (`core/theme/theme.service.ts`) applies the scheme to the screen:

- `data-theme` and `color-scheme` on `<html>` according to the scheme's `dark` flag, `meta theme-color` = `--bg-app`.
- The scheme's tokens (overrides only, only catalogue tokens with valid values) inline via `style.setProperty`; anything
  set by the previous scheme and absent in the new one is removed. dark and light set nothing inline.
- Custom level colours (`colorOverrides`) are applied on top, including in the picker preview.
- **Window frame:** command `set_window_chrome(color, dark)` sets the background (`--bg-app`, `#rrggbb` only) and window
  appearance. For a fixed scheme the appearance is forced; for “Follow system” it stays with the OS (`dark = null`),
  because on macOS it also governs the WebView's `prefers-color-scheme` — forcing it would stop it from following the
  system.
- **Flash-free startup:** the window starts hidden (`"visible": false`); the first `set_window_chrome` after settings
  load shows it, and Rust shows it automatically after at most 1 s as a fallback. `tauri-plugin-window-state` therefore
  does not restore visibility.
- **On-demand loading:** the schemes form a separate lazy chunk (~33 KB); the initial bundle only knows their IDs and
  polarity (`BUILT_IN_DARK` in `theme.models.ts`, verified against the JSON files by tests). dark and light load nothing
  extra.
- Canvas widgets (Overview Ruler, Timeline, Dashboard) read colours via `getComputedStyle` and redraw via a
  `MutationObserver` on `data-theme` and `style` of `<html>`. Every change above, including live preview, touches one of
  them.

### Picker

`features/themes/theme-picker.ts`: grid of cards (`listbox` with `aria-activedescendant`), “Follow system” first (split
thumbnail of the chosen light and dark schemes with two selectors underneath), followed by the dark schemes and then the
light schemes. Filter by words in the name or by “light”/“dark”, with a live count (`role="status"`). Arrow keys and
pointer hover preview a scheme immediately, `Enter`/OK keeps it, `Esc`/Cancel/× reverts. Pressing Up from the first row
moves focus to the filter input; typing in the grid filters directly. When custom level colours are active, a notice
explains that they sit on top of every scheme. The preview thumbnails (`theme-thumb.ts`) draw a mini log solely from
the tokens: toolbar strip, gutter, TRACE, INFO with timestamp and number, a selected line with a search match, WARN,
ERROR with left border, DEBUG, FATAL and the status bar. Only resolved `#rrggbb` values reach the card styles as
`--thumb-*`.

## Tokens

| Group | Tokens | Purpose |
|---|---|---|
| Surfaces | `--bg-app`, `--bg-panel`, `--bg-raised`, `--bg-hover`, `--bg-gutter`, `--border` | Window, bars, menus, hover, line numbers, dividers |
| Text | `--text`, `--text-dim` | Primary and muted text |
| Accent and status | `--accent`, `--accent-text`, `--danger`, `--ok` | Focus, active elements, primary button, errors, success |
| Selection and matches | `--row-selected`, `--hit-bg`, `--hit-text`, `--hit-current-bg`, `--hit-current-text` | Selected entry, search hits, current hit |
| Levels | `--lv-<level>-fg`, `--lv-<level>-bg` for `trace`, `debug`, `info`, `warn`, `error`, `fatal`, `unknown`; plus `--lv-info-badge`, `--lv-error-edge` | Line colour per level, left-edge marker |
| Inline tokens | `--tok-time`, `--tok-number`, `--tok-string`, `--tok-id`, `--tok-url` | In-line highlighting (`highlight.ts`), JSON/XML in the detail panel |
| Splitter | `--splitter-bg`, `--splitter-grip`, `--splitter-hover-bg` | Divider bar, centre grip, hover/drag state (`shared/splitter.ts`) |
| Sources (merge) | `--src-1` … `--src-8`, class `src-N` sets `--src` | Gutter stripe, chips, dialog, tree and statistics (prompt 006) |
| Overview Ruler | `--ruler-bg`, `--ruler-band`, `--ruler-band-edge`, `--ruler-fatal`, `--ruler-error`, `--ruler-warn`, `--ruler-bookmark`, `--ruler-selection` | Bar on the right (prompt 007) |
| Notes | `--note` | Pencil in the gutter, diamond on the ruler, icon in the detail panel (prompt 015) |
| Timeline | `--tl-all`, `--tl-gap` (plus ruler tokens, `--accent`, `--text-dim`) | Strip above the log (prompt 014) |
| Dashboard | `--chart-1` … `--chart-8`, `--chart-lv-<level>`, `--chart-grid` | Series, per-level series, grid lines (prompt 012) |
| Typography | `--font-ui`, `--font-mono` | Customisable per scheme (font family names only) |

Every cell of a line carries the class `lv-<LEVEL>` (`table-logic.ts`), from which `log-table-view.css` sets foreground
and background. FATAL is the only level with a solid fill; ERROR and WARN use a tinted background and ERROR adds a
left-edge bar. Filter tabs (prompt 013), header and column menu (009), detail panel (004) and sidebar (005) all reuse
existing tokens.

## Contrast (WCAG AA)

All checked pairs live in **one** file: `src/app/core/theme/contrast-pairs.json`, each as `[foreground, background,
threshold]` — 32 text pairs at 4.5:1 and 83 graphical pairs at 3:1 (WCAG 1.4.11). Added in prompt 020: `--accent` on
`--bg-panel` and `--lv-error-edge` on `--lv-error-bg` (both 3:1).

- `npm run contrast` (`scripts/check-contrast.mjs`, first step of `npm run check`) verifies dark and light from
  `styles.css` and **every** scheme in `themes/`, completed from its base. Output names the scheme, pair and ratio
  (`matrix: --text-dim on --bg-panel = 3.80 (below 4.5)`). It also checks that dark/light match `styles.css`, only
  catalogue tokens are used, and colours are `#rrggbb` or `var(--token)` only. `--dir <folder>` checks another directory
  (tested with the deliberately failing scheme in `scripts/fixtures/bad-scheme/`).
- The exact same check runs under Vitest (`builtin-themes.spec.ts`) via `checkContrast` in `theme-logic.ts`, which a
  future editor and import will also reuse.
- What the pairs cover: all level pairs, text on surfaces and selection, search matches, inline tokens on the log and in
  the detail panel, `--accent-text` on `--accent`, `--danger` on `--bg-panel`, timeline axis text; as graphical elements:
  splitter grip, statistics level dots, source colours against gutter, selection, panel and menus, all ruler markers
  against surface and band, timeline bars and outage hatching, notes, and dashboard series. Grid lines (`--chart-grid`)
  are decorative and not tested.
- Whenever a new foreground/background pair is introduced, add it to `contrast-pairs.json`. A token without a pair is
  not checked.
- Colour is never the sole means of conveying information: levels appear as words in the line, sources carry names,
  states use text or icons, and dashboard series have a legend.
- Schemes satisfy WCAG AA **without runtime adjustment**. Wherever a colour from an original theme was too weak, it was
  adjusted once during generation (see below).

## Custom Level Colours

In the settings, tokens from `COLOR_TOKENS` (`settings.models.ts`) can be overridden: text, background, badge and edge
for log levels. Stored in `colorOverrides` (token name without `--` → colour), applied by `ThemeService` on top of the
active scheme.

- Only tokens with the `lv-` prefix and pure colours (`#hex`, `rgb()`, `hsl()`); everything else is rejected already in
  `mergeSettings`.
- Overrides apply to **every** scheme and are not contrast-checked — they reflect the user's explicit choice. The picker
  displays a notice whenever overrides are active.
- “Reset colours” clears `colorOverrides`, restoring the active scheme's values.

## Values Are User Input

Everything passed to `setProperty` goes through `tokenValueOk` (`theme-logic.ts`): catalogue tokens only; colours only
as `#hex`, `rgb()`/`rgba()`, `hsl()`/`hsla()` with numeric arguments or `var(--…)` referencing a catalogue colour token
without a fallback; fonts only as a list of family names. Rejected inputs include `url(`, `expression(`, `image(`,
`attr(`, `env(`, `;`, `{`, `}`, `<`, `>`, `\`, `@`, control characters and values over 200 characters. Unit tests with
malicious values live in `theme-logic.spec.ts`. For built-in schemes this is belt-and-suspenders; for future theme
import it is mandatory.

## Built-in Schemes, Origin and Licence

The schemes are derived from the themes of *files-and-folders* (same author, MIT), which in turn recreate well-known
editor themes. **Only colour values** are carried over; no files from the originals are shipped in the build. Colour
values are not copyrightable works; provenance is listed here as a courtesy.

| Id | Name | Original | Licence of original |
|---|---|---|---|
| `one-dark` | One Dark | JetBrains plugin “One Dark theme” by Mark Skelton (after Atom One Dark) | MIT |
| `one-dark-vivid` | One Dark Vivid | Same, “Vivid” variant | MIT |
| `true-dark` | True Dark | JetBrains theme “True Dark” by Ahmed Elshaer (`ahmed3elshaer/IntelliJ-True-Black-Theme`) | MIT |
| `true-black` | True Black | Same, “True Black” | MIT |
| `true-light` | True Light | Same, “True Light” | MIT |
| `matrix` | Matrix | Original *files-and-folders* scheme inspired by a screenshot of a green VS Code theme | – |
| `amber` | Amber | “Amber” scheme from Marc's editor *editlicious* (amber CRT monitor) | MIT |
| `solarized-light` | Solarized Light | VS Code “Solarized (light)” (`microsoft/vscode`), palette by Ethan Schoonover | MIT |
| `mystico-c64` | Mystico – C64 | VS Code theme “Mystico C64” by chibanti (`chibanti/mystico-c64-vscode-theme`) | MIT |
| `crimson` | Crimson | Original *files-and-folders* scheme (after Nest.js course slides) | – |
| `rainglow-bold` | Bold (Rainglow) | Rainglow “bold” by Dayle Rees (`rainglow/vscode`) | MIT |
| `rainglow-earthsong` | Earthsong (Rainglow) | Rainglow “earthsong” by Dayle Rees | MIT |
| `rainglow-legacy` | Legacy (Rainglow) | Rainglow “legacy” by Dayle Rees | MIT |
| `rainglow-heroku` | Heroku (Rainglow) | Rainglow “heroku” by Dayle Rees | MIT |
| `rainglow-piggy` | Piggy (Rainglow) | Rainglow “piggy” by Dayle Rees | MIT |

Each scheme has a screenshot in `docs/screenshots/schemes/<id>.png` (`node scripts/screenshots.mjs --schemes`).

### How They Are Generated

`scripts/theme-from-fnf.mjs` (tested in `scripts/theme-from-fnf.test.mjs`) works in two stages:

1. `node scripts/theme-from-fnf.mjs <fnf-theme.json>` reads a *files-and-folders* scheme and outputs a **recipe**: the
   palette extracted from its tokens (with `var()` resolved). Mapping: log surface `--bg-app` ← `--color-list-bg` (the
   content surface; `--color-bg` is the outer window frame behind the panels there), `--bg-panel` ← `--color-surface`,
   `--bg-raised` ← `--color-surface-raised`, `--bg-hover` ← `--color-row-hover`, `--border` ← `--color-border`, `--text`
   ← `--color-list-text`, `--text-dim` ← `--color-muted`, `--accent`/`--accent-text` ← `--color-accent*`,
   `--row-selected` ← `--color-cursor-inactive-bg` (neutral so level colours stay legible on top), `--hit-bg` ←
   `--color-search-hit`, red ← `--color-error-text`, vivid red ← `--color-danger`. Level and inline colours do not exist
   there; they are pulled from the icon colours that carry the original palette: warning from yellow (`--color-favorite`),
   debug from cyan (`--color-symlink-text`), trace from muted text, number from orange (`--color-icon-archive`), string
   from green (`--color-icon-executable`), ID from violet (`--color-icon-image`), URL from blue (`--color-icon-code`),
   time from muted text; sources and dashboard series from `--color-usage-1…8`.
2. Recipes are stored in `scripts/theme-recipes.json` and hand-tuned (`palette`, optional `set` for individual tokens,
   `fonts: "mono"`). `node scripts/theme-from-fnf.mjs --all [id] [--verbose]` derives all tokens (tinted surfaces for
   WARN at 12% or 10%, for ERROR at 14% or 8% of the level colour over the log background) and runs a **one-time
   adjustment**: if a foreground fails its pair, it is nudged step by step towards white or black; if the foreground is
   itself the reading colour (`--text`, FATAL text), the background moves instead. Tokens listed in `set` never move (a
   failing pair is an error). Only differences from the base are written. A test guarantees that the generated files
   match the recipes exactly.

### Deviations from the Originals

Hand-tuned in the recipe:

- **FATAL** gets its own saturated surface with white text everywhere instead of the often pastel danger tone that
  turned muddy when darkened: One Dark `#be5046`, Vivid `#c2453c`, True Dark/Black `#c62828`, True Light `#c4002a`,
  Matrix `#c70067` (badge colour from the screenshot), Amber `#b33c0f`, Solarized `#c0281f`, C64 `#883932` (C64 red),
  Crimson `#bb4552`, Rainglow `#ba0e2e`, Piggy `#dd2958`.
- **Solarized Light:** text `#4a5d63` (chrome text of the original) instead of base00 `#657b83`, which only reaches
  4.1:1 on the `#eee8d5` panel.
- **Crimson:** log surface `#1c1c21` instead of the slate-blue list `#565871` from *files-and-folders*: a log is a
  reading surface, and Crimson thrives on red over near-black.
- **Piggy:** yellow warning `#e6db74` (the original yellow `--color-favorite` is a red `#ff453e` and would be
  indistinguishable from ERROR), plus a distinct sequence for sources and chart series so not everything is pink.
- **Matrix, Amber:** monospace for both the UI and the log.

From the one-time contrast adjustment (selection; run with `--verbose` for the full list):

- One Dark/Vivid: muted text `#adb2bb` instead of `#8f96a2` (on the panel), slightly brighter accent (`#6091f3` /
  `#6a98f4` for text on accent and 3:1 on the panel), error text `#e98b93`.
- True Dark: accent `#a07af7`. True Light: accent `#275ccf`, warning `#8f5f18`, green `#007c43`, URL `#007d81`, dark
  text `#1e1e1e` on the current match (white on `#b7791f` yellow is insufficient).
- Solarized Light: muted text `#4c5b5f`, warning `#856400`, green `#667600`, magenta `#c6337a`, cyan `#1b7a73`, darker
  sources and series (for 3:1 on the panel).
- Mystico – C64: muted text `#d2cfe9`, error text `#ffadbc`. Crimson: warning `#b78a2b`.
- Rainglow: ID and FATAL markers, Legacy number `#ff572a`, Piggy accent `#f98eaa` and URL `#ff6788` slightly brighter;
  dark source colours (`--src-8`, etc.) lightened.
- Known weakness: in the Rainglow schemes, `--src-1` and `--src-5` (and chart series 1/5) are identical because the
  original palette duplicates them. The source name is always shown alongside.

## Adding a Token

1. Add it to **both** blocks of `src/styles.css` with sensible values for dark and light; register it in `tokens.ts`.
2. Run `npm run contrast -- --write-base` (`dark.json`, `light.json`).
3. Derive it in `tokensFromPalette` (`scripts/theme-from-fnf.mjs`), then run `node scripts/theme-from-fnf.mjs --all`.
4. Add a pair in `contrast-pairs.json` whenever text or a graphical element sits on it; run `npm run contrast`.
5. Inspect visually: `node scripts/screenshots.mjs` (dark, light, picker, one image per scheme).
6. If the token should be user-configurable as a custom level colour, add it to `COLOR_TOKENS` (`lv-` prefix).

## Adding Another Scheme

Add a recipe to `scripts/theme-recipes.json` (either extracted from a *files-and-folders* theme via
`node scripts/theme-from-fnf.mjs <file>` or written by hand with the same palette structure), run
`node scripts/theme-from-fnf.mjs --all`, add its ID and polarity to `BUILT_IN_DARK` (`theme.models.ts`), import it in
`builtin-themes.ts`, record its origin and licence in the table above, document any deviations, generate its screenshot
with `node scripts/screenshots.mjs --schemes`, and inspect it live with `npm run demo:log`. User-defined schemes
(editor, import, export) are phase 2 of prompt 020 and remain open (`docs/roadmap.md`).
