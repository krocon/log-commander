# Kolory i motywy kolorystyczne

> [English](../themes.md) · [Deutsch](../de/themes.md) · [Français](../fr/themes.md) · [Español](../es/themes.md) · **[Polski](themes.md)** · [Русский](../ru/themes.md)

Log Commander zawiera **17 motywów kolorystycznych**: bazowe motywy **dark** (ciemny) i **light** (jasny) oraz 15 motywów wzorowanych na znanych motywach edytorów (prompt 020). Wybiera się je z galerii z podglądem na żywo („◐” na pasku narzędzi, Widok ▸ Motyw kolorystyczny…, `Cmd/Ctrl+Alt+T`, Ustawienia ▸ „Wybierz motyw kolorystyczny…”). Kolory poziomów można dodatkowo dostosować w ustawieniach; nakładają się one na każdy motyw. Wszystkie kolory to tokeny projektowe (design tokens) — komponenty używają wyłącznie `var(--…)`, nigdy wpisanych na sztywno wartości kolorów.

![Galeria motywów kolorystycznych](../screenshots/scheme-picker.png)

## Struktura

```css
/* src/styles.css */
/* @theme dark */
:root { --bg-app: #14171c; … }
/* @end */

/* @theme light */
:root[data-theme='light'] { --bg-app: #fbfbfc; … }
/* @end */

:root { --font-ui: …; --font-mono: …; --radius: 5px; }   /* niekolorowe, wspólne dla obu */
```

- **`src/styles.css` jest źródłem prawdy dla motywów dark i light.** Motyw dark stanowi wartość bazową na `:root`; light nadpisuje go poprzez `data-theme='light'`. Każdy token koloru występuje w **obu** blokach jako sześciocyfrowa wartość szesnastkowa.
- **Wszystkie pozostałe motywy** są przechowywane jako pliki JSON w `src/app/core/theme/themes/<id>.json` (`{ id, name, dark, tokens }`) i zawierają wyłącznie wartości różniące się od bazy swojej polaryzacji. Pominięty token nigdy więc nie pozostaje pusty.
- Pliki `themes/dark.json` i `themes/light.json` udostępniają wartości bazowe frontendowi (miniatury podglądu, kontrole kontrastu). Nie edytuje się ich ręcznie: polecenie `npm run contrast -- --write-base` generuje je na podstawie `styles.css`, a `npm run contrast` kończy się błędem, jeśli się rozbiegną.
- **Katalog** `src/app/core/theme/tokens.ts`: każdy token wraz z jego grupą, nazwą wyświetlaną i rodzajem (`color`, `font`). Tokeny kolorów odpowiadają dokładnie blokom `@theme` (wymuszane testami). Motyw może nadpisywać `--font-ui` oraz `--font-mono` (Matrix i Amber używają wszędzie kroju o stałej szerokości).
- Tabela GuiExpert Table widoku logu otrzymuje kolory przez zmienne `--ge-table-*` w `log-table-view.css`, wyłącznie jako `var(--token)` lub `transparent` (testowane w `scripts/theme-from-fnf.test.mjs`). Dzięki temu podąża za każdym motywem; własny arkusz stylów tabeli nie jest dołączany.

## Wybór i zastosowanie

Ustawienie `themeSelection` = `{ mode: 'system' | 'fixed', theme, light, dark }` (domyślnie: zgodnie z systemem z motywami light i dark). Tryb „Zgodnie z systemem” wykorzystuje wybrany motyw jasny oraz motyw ciemny. Starsze ustawienie `theme` (`system`/`dark`/`light`) jest migrowane w `mergeSettings`: `system` → zgodnie z systemem, `dark`/`light` → stały motyw.

`ThemeService` (`core/theme/theme.service.ts`) stosuje motyw na ekranie:

- Atrybut `data-theme` oraz `color-scheme` na `<html>` zgodnie z flagą `dark` motywu, `meta theme-color` = `--bg-app`.
- Tokeny motywu (tylko nadpisania, tylko tokeny z katalogu o prawidłowych wartościach) nakładane inline przez `style.setProperty`; wszystko ustawione przez poprzedni motyw i nieobecne w nowym jest usuwane. Motywy dark i light nie ustawiają niczego inline.
- Własne kolory poziomów (`colorOverrides`) nakładane są na wierzch, również w podglądzie selektora.
- **Ramka okna:** polecenie `set_window_chrome(color, dark)` ustawia kolor tła (`--bg-app`, wyłącznie `#rrggbb`) oraz wygląd okna. Dla stałego motywu wygląd jest wymuszany; dla „Zgodnie z systemem” pozostaje w gestii systemu OS (`dark = null`), ponieważ na macOS decyduje on również o `prefers-color-scheme` w WebView — jego wymuszenie zablokowałoby podążanie za systemem.
- **Start bez mignięcia:** okno uruchamia się jako ukryte (`"visible": false`); pierwsze wywołanie `set_window_chrome` po wczytaniu ustawień pokazuje je, a Rust ujawnia je automatycznie po maksymalnie 1 s jako zabezpieczenie. Z tego powodu `tauri-plugin-window-state` nie przywraca widoczności.
- **Ładowanie na żądanie:** motywy tworzą osobny, leniwie ładowany chunk (~33 KB); pakiet początkowy zna jedynie ich ID i polaryzację (`BUILT_IN_DARK` w `theme.models.ts`, weryfikowane testami względem plików JSON). Motywy dark i light nie doczytują nic dodatkowego.
- Widżety Canvas (pasek przeglądu, oś czasu, pulpit) odczytują kolory przez `getComputedStyle` i przerysowują się za pomocą `MutationObserver` obserwującego `data-theme` oraz `style` elementu `<html>`. Każda z powyższych zmian, w tym podgląd na żywo, modyfikuje jeden z nich.

### Selektor motywów

`features/themes/theme-picker.ts`: siatka kart (`listbox` z `aria-activedescendant`), na początku „Zgodnie z systemem” (dzielona miniatura wybranych motywów jasnego i ciemnego z dwoma selektorami pod spodem), następnie motywy ciemne, a po nich jasne. Filtrowanie po słowach w nazwie lub po „jasny”/„ciemny” (oraz „light”/„dark”), z licznikiem na żywo (`role="status"`). Strzałki i najechanie kursorem natychmiast pokazują podgląd motywu, `Enter`/OK zatwierdza wybór, `Esc`/Anuluj/× cofa. Naciśnięcie strzałki w górę z pierwszego wiersza przenosi fokus do pola filtra; pisanie w siatce filtruje bezpośrednio. Gdy aktywne są własne kolory poziomów, komunikat wyjaśnia, że nakładają się one na każdy motyw. Miniatury podglądu (`theme-thumb.ts`) rysują mini-log wyłącznie z tokenów: pasek narzędzi, margines, TRACE, INFO ze znacznikiem czasu i liczbą, zaznaczony wiersz z trafieniem wyszukiwania, WARN, ERROR z lewą krawędzią, DEBUG, FATAL oraz pasek stanu. Do stylów kart jako `--thumb-*` trafiają wyłącznie rozwiązane wartości `#rrggbb`.

## Tokeny

| Grupa | Tokeny | Przeznaczenie |
|---|---|---|
| Powierzchnie | `--bg-app`, `--bg-panel`, `--bg-raised`, `--bg-hover`, `--bg-gutter`, `--border` | Okno, paski, menu, stan najechania, numery wierszy, separatory |
| Tekst | `--text`, `--text-dim` | Tekst podstawowy i przygaszony |
| Akcent i status | `--accent`, `--accent-text`, `--danger`, `--ok` | Fokus, aktywne elementy, przycisk główny, błędy, sukces |
| Zaznaczenie i trafienia | `--row-selected`, `--hit-bg`, `--hit-text`, `--hit-current-bg`, `--hit-current-text` | Zaznaczony wpis, trafienia wyszukiwania, bieżące trafienie |
| Poziomy | `--lv-<level>-fg`, `--lv-<level>-bg` dla `trace`, `debug`, `info`, `warn`, `error`, `fatal`, `unknown`; dodatkowo `--lv-info-badge`, `--lv-error-edge` | Kolor wiersza dla każdego poziomu, znacznik lewej krawędzi |
| Tokeny śródliniowe | `--tok-time`, `--tok-number`, `--tok-string`, `--tok-id`, `--tok-url` | Podświetlanie w wierszu (`highlight.ts`), JSON/XML w panelu szczegółów |
| Splitter | `--splitter-bg`, `--splitter-grip`, `--splitter-hover-bg` | Belka podziału, środkowy uchwyt, stan najechania/przeciągania (`shared/splitter.ts`) |
| Źródła (łączenie) | `--src-1` … `--src-8`, klasa `src-N` ustawia `--src` | Pasek na marginesie, plakietki, okno dialogowe, drzewo i statystyki (prompt 006) |
| Pasek przeglądu | `--ruler-bg`, `--ruler-band`, `--ruler-band-edge`, `--ruler-fatal`, `--ruler-error`, `--ruler-warn`, `--ruler-bookmark`, `--ruler-selection` | Pasek po prawej stronie (prompt 007) |
| Notatki | `--note` | Ołówek na marginesie, romb na pasku przeglądu, ikona w panelu szczegółów (prompt 015) |
| Oś czasu | `--tl-all`, `--tl-gap` (plus tokeny paska przeglądu, `--accent`, `--text-dim`) | Pasek nad logiem (prompt 014) |
| Pulpit | `--chart-1` … `--chart-8`, `--chart-lv-<level>`, `--chart-grid` | Serie danych, serie poziomów, linie siatki (prompt 012) |
| Typografia | `--font-ui`, `--font-mono` | Możliwość dostosowania per motyw (wyłącznie nazwy rodzin czcionek) |

Każda komórka wiersza ma klasę `lv-<LEVEL>` (`table-logic.ts`), na podstawie której `log-table-view.css` ustawia kolor tekstu i tła. FATAL to jedyny poziom z pełnym wypełnieniem; ERROR i WARN używają przyciemnionego/zabarwionego tła, a ERROR dodatkowo ma pasek przy lewej krawędzi. Karty filtrów (prompt 013), nagłówek i menu kolumn (009), panel szczegółów (004) oraz panel boczny (005) korzystają z istniejących tokenów.

## Kontrast (WCAG AA)

Wszystkie sprawdzane pary znajdują się w **jednym** pliku: `src/app/core/theme/contrast-pairs.json`, każda jako `[foreground, background, threshold]` — 32 pary tekstowe o progu 4,5:1 oraz 83 pary graficzne o progu 3:1 (WCAG 1.4.11). Dodane w prompcie 020: `--accent` na `--bg-panel` oraz `--lv-error-edge` na `--lv-error-bg` (obie 3:1).

- Polecenie `npm run contrast` (`scripts/check-contrast.mjs`, pierwszy krok `npm run check`) weryfikuje dark i light z `styles.css` oraz **każdy** motyw w `themes/`, uzupełniony o jego bazę. Wynik podaje motyw, parę i współczynnik (`matrix: --text-dim on --bg-panel = 3.80 (below 4.5)`). Sprawdza również, czy dark/light odpowiadają `styles.css`, czy używane są wyłącznie tokeny z katalogu oraz czy kolory mają wyłącznie postać `#rrggbb` lub `var(--token)`. Flaga `--dir <folder>` pozwala sprawdzić inny katalog (testowane na celowo błędnym motywie w `scripts/fixtures/bad-scheme/`).
- Dokładnie ta sama kontrola działa w Vitest (`builtin-themes.spec.ts`) przez `checkContrast` w `theme-logic.ts`, z czego skorzysta też przyszły edytor i import motywów.
- Co obejmują pary: wszystkie pary poziomów, tekst na powierzchniach i na zaznaczeniu, trafienia wyszukiwania, tokeny śródliniowe w logu i w panelu szczegółów, `--accent-text` na `--accent`, `--danger` na `--bg-panel`, tekst osi czasu; jako elementy graficzne: uchwyt splittera, kropki poziomów w statystykach, kolory źródeł względem marginesu, zaznaczenia, panelu i menu, wszystkie znaczniki paska przeglądu względem powierzchni i pasma, słupki osi czasu i kreskowanie przestojów, notatki oraz serie wykresów na pulpicie. Linie siatki (`--chart-grid`) są dekoracyjne i nie podlegają testom.
- Przy wprowadzaniu każdej nowej pary pierwszego planu i tła należy dodać ją do `contrast-pairs.json`. Token bez pary nie jest sprawdzany.
- Kolor nigdy nie jest jedynym nośnikiem informacji: poziomy występują jako słowa w wierszu, źródła mają nazwy, stany używają tekstu lub ikon, a serie pulpitu mają legendę.
- Motywy spełniają wymogi WCAG AA **bez korekty w czasie działania**. Tam, gdzie kolor z oryginalnego motywu był zbyt słaby, został jednorazowo skorygowany na etapie generowania (patrz niżej).

## Własne kolory poziomów

W ustawieniach można nadpisać tokeny z `COLOR_TOKENS` (`settings.models.ts`): tekst, tło, plakietkę oraz krawędź dla poziomów logów. Są zapisywane w `colorOverrides` (nazwa tokenu bez `--` → kolor) i nakładane przez `ThemeService` na wierzch aktywnego motywu.

- Dozwolone są wyłącznie tokeny z prefiksem `lv-` oraz czyste kolory (`#hex`, `rgb()`, `hsl()`); wszystko inne jest odrzucane już w `mergeSettings`.
- Nadpisania działają dla **każdego** motywu i nie podlegają kontroli kontrastu — odzwierciedlają świadomy wybór użytkownika. Gdy nadpisania są aktywne, selektor motywów wyświetla stosowny komunikat.
- Przycisk „Resetuj kolory” czyści `colorOverrides`, przywracając wartości bieżącego motywu.

## Wartości to dane wejściowe użytkownika

Wszystko przekazywane do `setProperty` przechodzi przez `tokenValueOk` (`theme-logic.ts`): wyłącznie tokeny z katalogu; kolory wyłącznie jako `#hex`, `rgb()`/`rgba()`, `hsl()`/`hsla()` z argumentami liczbowymi lub `var(--…)` wskazujące na token koloru z katalogu bez wartości zapasowej; czcionki wyłącznie jako lista nazw rodzin. Odrzucane są m.in. `url(`, `expression(`, `image(`, `attr(`, `env(`, `;`, `{`, `}`, `<`, `>`, `\`, `@`, znaki sterujące oraz wartości dłuższe niż 200 znaków. Testy jednostkowe ze złośliwymi wartościami znajdują się w `theme-logic.spec.ts`. Dla motywów wbudowanych to podwójne zabezpieczenie; dla przyszłego importu motywów jest niezbędne.

## Wbudowane motywy, pochodzenie i licencja

Motywy pochodzą z projektu *files-and-folders* (ten sam autor, MIT), który z kolei odwzorowuje znane motywy edytorów. Przenoszone są **wyłącznie wartości kolorów**; żadne pliki z oryginałów nie są dołączane do kompilacji. Wartości kolorów nie stanowią utworów chronionych prawem autorskim; pochodzenie podano poniżej przez grzeczność.

| Id | Nazwa | Oryginał | Licencja oryginału |
|---|---|---|---|
| `one-dark` | One Dark | Wtyczka JetBrains „One Dark theme” autorstwa Marka Skeltona (na bazie Atom One Dark) | MIT |
| `one-dark-vivid` | One Dark Vivid | Ta sama, wariant „Vivid” | MIT |
| `true-dark` | True Dark | Motyw JetBrains „True Dark” autorstwa Ahmeda Elshaera (`ahmed3elshaer/IntelliJ-True-Black-Theme`) | MIT |
| `true-black` | True Black | Ten sam, „True Black” | MIT |
| `true-light` | True Light | Ten sam, „True Light” | MIT |
| `matrix` | Matrix | Oryginalny motyw *files-and-folders* inspirowany zrzutem ekranu zielonego motywu VS Code | – |
| `amber` | Amber | Motyw „Amber” z edytora *editlicious* Marca (bursztynowy monitor CRT) | MIT |
| `solarized-light` | Solarized Light | VS Code „Solarized (light)” (`microsoft/vscode`), paleta Ethana Schoonovera | MIT |
| `mystico-c64` | Mystico – C64 | Motyw VS Code „Mystico C64” autorstwa chibanti (`chibanti/mystico-c64-vscode-theme`) | MIT |
| `crimson` | Crimson | Oryginalny motyw *files-and-folders* (na wzór slajdów kursu Nest.js) | – |
| `rainglow-bold` | Bold (Rainglow) | Rainglow „bold” autorstwa Dayle'a Reesa (`rainglow/vscode`) | MIT |
| `rainglow-earthsong` | Earthsong (Rainglow) | Rainglow „earthsong” autorstwa Dayle'a Reesa | MIT |
| `rainglow-legacy` | Legacy (Rainglow) | Rainglow „legacy” autorstwa Dayle'a Reesa | MIT |
| `rainglow-heroku` | Heroku (Rainglow) | Rainglow „heroku” autorstwa Dayle'a Reesa | MIT |
| `rainglow-piggy` | Piggy (Rainglow) | Rainglow „piggy” autorstwa Dayle'a Reesa | MIT |

Każdy motyw ma zrzut ekranu w `docs/screenshots/schemes/<id>.png` (`node scripts/screenshots.mjs --schemes`).

### Jak są generowane

Skrypt `scripts/theme-from-fnf.mjs` (testowany w `scripts/theme-from-fnf.test.mjs`) działa dwuetapowo:

1. `node scripts/theme-from-fnf.mjs <fnf-theme.json>` odczytuje motyw z *files-and-folders* i zwraca **przepis (recipe)**: paletę wyodrębnioną z jego tokenów (z rozwiązanymi `var()`). Mapowanie: powierzchnia logu `--bg-app` ← `--color-list-bg` (powierzchnia treści; `--color-bg` jest tam zewnętrzną ramą okna za panelami), `--bg-panel` ← `--color-surface`, `--bg-raised` ← `--color-surface-raised`, `--bg-hover` ← `--color-row-hover`, `--border` ← `--color-border`, `--text` ← `--color-list-text`, `--text-dim` ← `--color-muted`, `--accent`/`--accent-text` ← `--color-accent*`, `--row-selected` ← `--color-cursor-inactive-bg` (neutralne, aby kolory poziomów pozostały czytelne na wierzchu), `--hit-bg` ← `--color-search-hit`, czerwień ← `--color-error-text`, żywa czerwień ← `--color-danger`. Kolory poziomów i tokenów śródliniowych tam nie istnieją; są pobierane z kolorów ikon przenoszących oryginalną paletę: ostrzeżenie z żółci (`--color-favorite`), debug z cyjanu (`--color-symlink-text`), trace z przygaszonego tekstu, liczba z pomarańczu (`--color-icon-archive`), napis z zieleni (`--color-icon-executable`), ID z fioletu (`--color-icon-image`), URL z błękitu (`--color-icon-code`), czas z przygaszonego tekstu; źródła i serie pulpitu z `--color-usage-1…8`.
2. Przepisy zapisane są w `scripts/theme-recipes.json` i dostrajane ręcznie (`palette`, opcjonalne `set` dla pojedynczych tokenów, `fonts: "mono"`). Polecenie `node scripts/theme-from-fnf.mjs --all [id] [--verbose]` wylicza wszystkie tokeny (zabarwione powierzchnie dla WARN na 12% lub 10%, dla ERROR na 14% lub 8% koloru poziomu na tle logu) i przeprowadza **jednorazową korektę**: jeśli pierwszy plan nie spełnia progu swojej pary, jest stopniowo przesuwany w stronę bieli lub czerni; jeśli pierwszy plan sam jest kolorem tekstu bazowego (`--text`, tekst FATAL), przesuwa się tło. Tokeny wymienione w `set` nigdy nie są przesuwane (niespełniona para oznacza błąd). Zapisywane są wyłącznie różnice względem bazy. Test gwarantuje, że wygenerowane pliki dokładnie odpowiadają przepisom.

### Odstępstwa od oryginałów

Dostrojone ręcznie w przepisie:

- **FATAL** otrzymuje wszędzie własną nasyconą powierzchnię z białym tekstem zamiast często pastelowego tonu zagrożenia, który po przyciemnieniu stawał się mętny: One Dark `#be5046`, Vivid `#c2453c`, True Dark/Black `#c62828`, True Light `#c4002a`, Matrix `#c70067` (kolor plakietki ze zrzutu ekranu), Amber `#b33c0f`, Solarized `#c0281f`, C64 `#883932` (czerwień C64), Crimson `#bb4552`, Rainglow `#ba0e2e`, Piggy `#dd2958`.
- **Solarized Light:** tekst `#4a5d63` (kolor tekstu ramki z oryginału) zamiast base00 `#657b83`, które na panelu `#eee8d5` osiąga jedynie 4,1:1.
- **Crimson:** powierzchnia logu `#1c1c21` zamiast łupkowo-niebieskiej listy `#565871` z *files-and-folders*: log to powierzchnia do czytania, a Crimson opiera się na czerwieni na tle bliskim czerni.
- **Piggy:** żółte ostrzeżenie `#e6db74` (oryginalna żółć `--color-favorite` to czerwień `#ff453e`, która byłaby nieodróżnialna od ERROR) oraz wyraźnie rozdzielona sekwencja kolorów dla źródeł i serii wykresów, aby nie wszystko było różowe.
- **Matrix, Amber:** krój o stałej szerokości zarówno dla interfejsu, jak i dla logu.

Z jednorazowej korekty kontrastu (wybrane przykłady; uruchom z `--verbose`, aby zobaczyć pełną listę):

- One Dark/Vivid: przygaszony tekst `#adb2bb` zamiast `#8f96a2` (na panelu), nieznacznie jaśniejszy akcent (`#6091f3` / `#6a98f4` dla tekstu na akcencie oraz 3:1 na panelu), tekst błędu `#e98b93`.
- True Dark: akcent `#a07af7`. True Light: akcent `#275ccf`, ostrzeżenie `#8f5f18`, zieleń `#007c43`, URL `#007d81`, ciemny tekst `#1e1e1e` na bieżącym trafieniu (biel na żółtym `#b7791f` jest niewystarczająca).
- Solarized Light: przygaszony tekst `#4c5b5f`, ostrzeżenie `#856400`, zieleń `#667600`, magenta `#c6337a`, cyjan `#1b7a73`, ciemniejsze kolory źródeł i serii (dla 3:1 na panelu).
- Mystico – C64: przygaszony tekst `#d2cfe9`, tekst błędu `#ffadbc`. Crimson: ostrzeżenie `#b78a2b`.
- Rainglow: znaczniki ID i FATAL, liczba w Legacy `#ff572a`, akcent w Piggy `#f98eaa` i URL `#ff6788` lekko rozjaśnione; ciemne kolory źródeł (`--src-8` itd.) rozjaśnione.
- Znana słabość: w motywach Rainglow `--src-1` i `--src-5` (oraz serie wykresów 1/5) są identyczne, ponieważ oryginalna paleta je dubluje. Nazwa źródła jest jednak zawsze wyświetlana obok.

## Dodawanie tokenu

1. Dodaj go w **obu** blokach pliku `src/styles.css` z sensownymi wartościami dla dark i light; zarejestruj go w `tokens.ts`.
2. Uruchom `npm run contrast -- --write-base` (`dark.json`, `light.json`).
3. Wylicz go w `tokensFromPalette` (`scripts/theme-from-fnf.mjs`), a następnie uruchom `node scripts/theme-from-fnf.mjs --all`.
4. Dodaj parę w `contrast-pairs.json` wszędzie tam, gdzie na danym kolorze znajduje się tekst lub element graficzny; uruchom `npm run contrast`.
5. Sprawdź wizualnie: `node scripts/screenshots.mjs` (dark, light, selektor, po jednym obrazie na motyw).
6. Jeśli token ma być konfigurowalny przez użytkownika jako własny kolor poziomu, dodaj go do `COLOR_TOKENS` (prefiks `lv-`).

## Dodawanie kolejnego motywu

Dodaj przepis do `scripts/theme-recipes.json` (wyodrębniony z motywu *files-and-folders* przez `node scripts/theme-from-fnf.mjs <file>` lub napisany ręcznie z tą samą strukturą palety), uruchom `node scripts/theme-from-fnf.mjs --all`, dodaj jego ID i polaryzację do `BUILT_IN_DARK` (`theme.models.ts`), zaimportuj go w `builtin-themes.ts`, dopisz pochodzenie i licencję w powyższej tabeli, udokumentuj wszelkie odstępstwa, wygeneruj zrzut ekranu poleceniem `node scripts/screenshots.mjs --schemes` i sprawdź na żywo z `npm run demo:log`. Motywy definiowane przez użytkownika (edytor, import, eksport) stanowią fazę 2 promptu 020 i pozostają otwarte (`docs/roadmap.md`).
