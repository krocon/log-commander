# Colores y esquemas de color

> [English](../themes.md) · [Deutsch](../de/themes.md) · [Français](../fr/themes.md) · **[Español](themes.md)** · [Polski](../pl/themes.md) · [Русский](../ru/themes.md)

Log Commander incluye **17 esquemas de color**: los esquemas base **oscuro** (`dark`) y **claro** (`light`), además de 15 esquemas inspirados en temas de editores muy conocidos (prompt 020). Se eligen desde una galería con vistas previas en vivo (“◐” en la barra de herramientas, Ver ▸ Esquema de colores…, `Cmd/Ctrl+Alt+T`, Configuración ▸ “Elegir esquema de color …”). Además, los colores de nivel pueden personalizarse en la configuración y se superponen sobre cualquier esquema. Todos los colores son tokens de diseño: los componentes usan exclusivamente `var(--…)`, nunca valores de color fijos en el código.

![Galería de esquemas de color](../screenshots/scheme-picker.png)

## Estructura

```css
/* src/styles.css */
/* @theme dark */
:root { --bg-app: #14171c; … }
/* @end */

/* @theme light */
:root[data-theme='light'] { --bg-app: #fbfbfc; … }
/* @end */

:root { --font-ui: …; --font-mono: …; --radius: 5px; }   /* no cromáticos, compartidos por ambos */
```

- **`src/styles.css` es la fuente de verdad para `dark` y `light`.** `dark` es el valor base en `:root`; `light` lo sobrescribe mediante `data-theme='light'`. Cada token de color aparece en **ambos** bloques como un valor hexadecimal de seis dígitos.
- **Todos los demás esquemas** residen como archivos JSON en `src/app/core/theme/themes/<id>.json` (`{ id, name, dark, tokens }`) y contienen únicamente lo que difiere de la base de su polaridad. Así, un token omitido nunca queda vacío.
- `themes/dark.json` y `themes/light.json` exponen los valores base al frontend (miniaturas de vista previa y comprobaciones de contraste). No se editan a mano: `npm run contrast -- --write-base` los genera a partir de `styles.css`, y `npm run contrast` falla si divergen.
- **Catálogo** `src/app/core/theme/tokens.ts`: cada token con su grupo, nombre visible y tipo (`color`, `font`). Los tokens de color coinciden exactamente con los bloques `@theme` (verificado mediante pruebas). Un esquema puede sobrescribir `--font-ui` y `--font-mono` (Matrix y Amber utilizan fuente monoespaciada en toda la interfaz).
- La tabla GuiExpert Table de la vista de log recibe sus colores mediante `--ge-table-*` en `log-table-view.css`, exclusivamente como `var(--token)` o `transparent` (comprobado en `scripts/theme-from-fnf.test.mjs`). Por ello sigue automáticamente cada esquema; la hoja de estilos propia de la tabla no se incluye.

## Selección y aplicación

El ajuste `themeSelection` = `{ mode: 'system' | 'fixed', theme, light, dark }` (por defecto: seguir al sistema con `light` y `dark`). “Seguir al sistema” utiliza un esquema claro y un esquema oscuro elegibles. El ajuste heredado `theme` (`system`/`dark`/`light`) se migra en `mergeSettings`: `system` → seguir al sistema, `dark`/`light` → fijo.

`ThemeService` (`core/theme/theme.service.ts`) aplica el esquema en pantalla:

- `data-theme` y `color-scheme` en `<html>` según el indicador `dark` del esquema, y `meta theme-color` = `--bg-app`.
- Los tokens del esquema (solo anulaciones y solo tokens del catálogo con valores válidos) en línea mediante `style.setProperty`; todo lo establecido por el esquema anterior y ausente en el nuevo se elimina. `dark` y `light` no establecen nada en línea.
- Los colores de nivel personalizados (`colorOverrides`) se aplican encima, también en la vista previa del selector.
- **Marco de la ventana:** el comando `set_window_chrome(color, dark)` fija el color de fondo (`--bg-app`, solo `#rrggbb`) y la apariencia de la ventana. Para un esquema fijo se fuerza la apariencia; para “Seguir al sistema” se deja en manos del SO (`dark = null`), porque en macOS también controla el `prefers-color-scheme` del WebView —forzarlo impediría seguir al sistema—.
- **Arranque sin parpadeos:** la ventana se inicia oculta (`"visible": false`); la primera llamada a `set_window_chrome` tras cargar la configuración la muestra, y Rust la muestra automáticamente tras como máximo 1 s como respaldo. Por ello, `tauri-plugin-window-state` no restaura la visibilidad.
- **Carga bajo demanda:** los esquemas forman un chunk diferido separado (~33 KB); el paquete inicial solo conoce sus ID y polaridad (`BUILT_IN_DARK` en `theme.models.ts`, verificado frente a los archivos JSON en pruebas). `dark` y `light` no cargan nada adicional.
- Los widgets en canvas (barra de resumen, línea de tiempo y dashboard) leen los colores con `getComputedStyle` y se redibujan mediante un `MutationObserver` sobre `data-theme` y `style` de `<html>`. Cualquier cambio anterior, incluida la vista previa en vivo, modifica uno de ellos.

### Selector

`features/themes/theme-picker.ts`: cuadrícula de tarjetas (`listbox` con `aria-activedescendant`), primero “Seguir al sistema” (miniatura dividida con el esquema claro y el oscuro elegidos y dos selectores debajo), seguida de los esquemas oscuros y después los claros. Permite filtrar por palabras del nombre o por “claro”/“oscuro”, con recuento en vivo (`role="status"`). Las teclas de flecha y pasar el puntero muestran la vista previa del esquema de inmediato; `Enter`/Aceptar lo mantiene y `Esc`/Cancelar/× revierte al anterior. Pulsar la flecha arriba desde la primera fila lleva el foco al campo de filtro; escribir en la cuadrícula filtra directamente. Cuando hay colores de nivel personalizados activos, un aviso explica que se superponen a todos los esquemas. Las miniaturas de vista previa (`theme-thumb.ts`) dibujan un mini log únicamente con los tokens: barra de herramientas, margen, TRACE, INFO con marca de tiempo y número, una línea seleccionada con coincidencia de búsqueda, WARN, ERROR con borde izquierdo, DEBUG, FATAL y la barra de estado. Solo llegan a los estilos de las tarjetas valores `#rrggbb` resueltos como `--thumb-*`.

## Tokens

| Grupo | Tokens | Propósito |
|---|---|---|
| Superficies | `--bg-app`, `--bg-panel`, `--bg-raised`, `--bg-hover`, `--bg-gutter`, `--border` | Ventana, barras, menús, estado hover, números de línea, divisores |
| Texto | `--text`, `--text-dim` | Texto principal y atenuado |
| Acento y estado | `--accent`, `--accent-text`, `--danger`, `--ok` | Foco, elementos activos, botón principal, errores, éxito |
| Selección y coincidencias | `--row-selected`, `--hit-bg`, `--hit-text`, `--hit-current-bg`, `--hit-current-text` | Entrada seleccionada, coincidencias de búsqueda, coincidencia actual |
| Niveles | `--lv-<level>-fg`, `--lv-<level>-bg` para `trace`, `debug`, `info`, `warn`, `error`, `fatal`, `unknown`; más `--lv-info-badge`, `--lv-error-edge` | Color de línea por nivel, marca en el borde izquierdo |
| Tokens en línea | `--tok-time`, `--tok-number`, `--tok-string`, `--tok-id`, `--tok-url` | Resaltado dentro de la línea (`highlight.ts`), JSON/XML en el panel de detalles |
| Divisor | `--splitter-bg`, `--splitter-grip`, `--splitter-hover-bg` | Barra divisoria, tirador central, estado hover/arrastre (`shared/splitter.ts`) |
| Fuentes (fusión) | `--src-1` … `--src-8`, la clase `src-N` establece `--src` | Franja en el margen, fichas, diálogo, árbol y estadísticas (prompt 006) |
| Barra de resumen | `--ruler-bg`, `--ruler-band`, `--ruler-band-edge`, `--ruler-fatal`, `--ruler-error`, `--ruler-warn`, `--ruler-bookmark`, `--ruler-selection` | Barra a la derecha (prompt 007) |
| Notas | `--note` | Lápiz en el margen, rombo en la barra de resumen, icono en el panel de detalles (prompt 015) |
| Línea de tiempo | `--tl-all`, `--tl-gap` (más tokens de la barra de resumen, `--accent`, `--text-dim`) | Franja encima del log (prompt 014) |
| Dashboard | `--chart-1` … `--chart-8`, `--chart-lv-<level>`, `--chart-grid` | Series, series por nivel, líneas de cuadrícula (prompt 012) |
| Tipografía | `--font-ui`, `--font-mono` | Personalizable por esquema (solo nombres de familias tipográficas) |

Cada celda de una línea lleva la clase `lv-<LEVEL>` (`table-logic.ts`), a partir de la cual `log-table-view.css` aplica el primer plano y el fondo. FATAL es el único nivel con relleno sólido; ERROR y WARN emplean un fondo tintado y ERROR añade una barra en el borde izquierdo. Las pestañas de filtro (prompt 013), el encabezado y el menú de columnas (009), el panel de detalles (004) y la barra lateral (005) reutilizan los tokens existentes.

## Contraste (WCAG AA)

Todos los pares comprobados residen en **un único** archivo: `src/app/core/theme/contrast-pairs.json`, cada uno como `[primer plano, fondo, umbral]` —32 pares de texto a 4,5:1 y 83 pares gráficos a 3:1 (WCAG 1.4.11)—. Añadidos en el prompt 020: `--accent` sobre `--bg-panel` y `--lv-error-edge` sobre `--lv-error-bg` (ambos 3:1).

- `npm run contrast` (`scripts/check-contrast.mjs`, primer paso de `npm run check`) verifica `dark` y `light` desde `styles.css` y **todos** los esquemas de `themes/`, completados a partir de su base. La salida indica el esquema, el par y la relación (`matrix: --text-dim on --bg-panel = 3.80 (below 4.5)`). También comprueba que `dark`/`light` coincidan con `styles.css`, que solo se usen tokens del catálogo y que los colores sean únicamente `#rrggbb` o `var(--token)`. `--dir <carpeta>` comprueba otro directorio (probado con el esquema deliberadamente erróneo en `scripts/fixtures/bad-scheme/`).
- Exactamente la misma comprobación se ejecuta con Vitest (`builtin-themes.spec.ts`) mediante `checkContrast` en `theme-logic.ts`, que también reutilizarán un futuro editor e importador.
- Qué cubren los pares: todos los pares de nivel, texto sobre superficies y selección, coincidencias de búsqueda, tokens en línea en el log y en el panel de detalles, `--accent-text` sobre `--accent`, `--danger` sobre `--bg-panel`, texto del eje de la línea de tiempo; como elementos gráficos: tirador del divisor, puntos de nivel en estadísticas, colores de fuentes sobre margen, selección, panel y menús, todas las marcas de la barra de resumen sobre superficie y banda, barras de la línea de tiempo y rayado de huecos, notas y series del dashboard. Las líneas de cuadrícula (`--chart-grid`) son decorativas y no se comprueban.
- Cada vez que se introduzca un nuevo par primer plano/fondo, añádelo a `contrast-pairs.json`. Un token sin par no se verifica.
- El color nunca es el único medio para transmitir información: los niveles aparecen como palabras en la línea, las fuentes llevan nombre, los estados usan texto o iconos y las series del dashboard tienen leyenda.
- Los esquemas cumplen WCAG AA **sin ajustes en tiempo de ejecución**. Donde un color de un tema original resultaba demasiado débil, se ajustó una sola vez durante la generación (véase más abajo).

## Colores de nivel personalizados

En la configuración se pueden sobrescribir los tokens de `COLOR_TOKENS` (`settings.models.ts`): texto, fondo, insignia y borde de los niveles de log. Se guardan en `colorOverrides` (nombre del token sin `--` → color) y `ThemeService` los aplica encima del esquema activo.

- Solo tokens con el prefijo `lv-` y colores puros (`#hex`, `rgb()`, `hsl()`); cualquier otra cosa se rechaza ya en `mergeSettings`.
- Las anulaciones se aplican a **todos** los esquemas y no pasan comprobación de contraste: reflejan la elección explícita del usuario. El selector muestra un aviso siempre que hay anulaciones activas.
- “Restablecer colores” limpia `colorOverrides` y restaura los valores del esquema activo.

## Los valores son entrada del usuario

Todo lo que se pasa a `setProperty` atraviesa `tokenValueOk` (`theme-logic.ts`): solo tokens del catálogo; colores únicamente como `#hex`, `rgb()`/`rgba()`, `hsl()`/`hsla()` con argumentos numéricos o `var(--…)` referenciando un token de color del catálogo sin valor de respaldo; fuentes únicamente como una lista de nombres de familia. Se rechazan entradas que contengan `url(`, `expression(`, `image(`, `attr(`, `env(`, `;`, `{`, `}`, `<`, `>`, `\`, `@`, caracteres de control o valores de más de 200 caracteres. Las pruebas unitarias con valores maliciosos viven en `theme-logic.spec.ts`. Para los esquemas integrados es una doble garantía; para una futura importación de temas resulta imprescindible.

## Esquemas integrados, origen y licencia

Los esquemas derivan de los temas de *files-and-folders* (mismo autor, MIT), que a su vez recrean temas de editores bien conocidos. **Solo se trasladan valores de color**; no se incluye ningún archivo de los originales en la compilación. Los valores de color no son obras sujetas a derechos de autor; su procedencia se detalla aquí por cortesía.

| ID | Nombre | Original | Licencia del original |
|---|---|---|---|
| `one-dark` | One Dark | Plugin de JetBrains “One Dark theme” de Mark Skelton (basado en Atom One Dark) | MIT |
| `one-dark-vivid` | One Dark Vivid | El mismo, variante “Vivid” | MIT |
| `true-dark` | True Dark | Tema de JetBrains “True Dark” de Ahmed Elshaer (`ahmed3elshaer/IntelliJ-True-Black-Theme`) | MIT |
| `true-black` | True Black | El mismo, “True Black” | MIT |
| `true-light` | True Light | El mismo, “True Light” | MIT |
| `matrix` | Matrix | Esquema original de *files-and-folders* inspirado en una captura de un tema verde de VS Code | – |
| `amber` | Amber | Esquema “Amber” del editor *editlicious* de Marc (monitor CRT ámbar) | MIT |
| `solarized-light` | Solarized Light | “Solarized (light)” de VS Code (`microsoft/vscode`), paleta de Ethan Schoonover | MIT |
| `mystico-c64` | Mystico – C64 | Tema de VS Code “Mystico C64” de chibanti (`chibanti/mystico-c64-vscode-theme`) | MIT |
| `crimson` | Crimson | Esquema original de *files-and-folders* (inspirado en diapositivas de un curso de Nest.js) | – |
| `rainglow-bold` | Bold (Rainglow) | Rainglow “bold” de Dayle Rees (`rainglow/vscode`) | MIT |
| `rainglow-earthsong` | Earthsong (Rainglow) | Rainglow “earthsong” de Dayle Rees | MIT |
| `rainglow-legacy` | Legacy (Rainglow) | Rainglow “legacy” de Dayle Rees | MIT |
| `rainglow-heroku` | Heroku (Rainglow) | Rainglow “heroku” de Dayle Rees | MIT |
| `rainglow-piggy` | Piggy (Rainglow) | Rainglow “piggy” de Dayle Rees | MIT |

Cada esquema tiene una captura en `docs/screenshots/schemes/<id>.png` (`node scripts/screenshots.mjs --schemes`).

### Cómo se generan

`scripts/theme-from-fnf.mjs` (probado en `scripts/theme-from-fnf.test.mjs`) funciona en dos fases:

1. `node scripts/theme-from-fnf.mjs <fnf-theme.json>` lee un esquema de *files-and-folders* y genera una **receta**: la paleta extraída de sus tokens (con `var()` resuelto). Correspondencia: superficie del log `--bg-app` ← `--color-list-bg` (la superficie de contenido; `--color-bg` es allí el marco exterior detrás de los paneles), `--bg-panel` ← `--color-surface`, `--bg-raised` ← `--color-surface-raised`, `--bg-hover` ← `--color-row-hover`, `--border` ← `--color-border`, `--text` ← `--color-list-text`, `--text-dim` ← `--color-muted`, `--accent`/`--accent-text` ← `--color-accent*`, `--row-selected` ← `--color-cursor-inactive-bg` (neutro para que los colores de nivel sigan siendo legibles encima), `--hit-bg` ← `--color-search-hit`, rojo ← `--color-error-text`, rojo vivo ← `--color-danger`. Allí no existen colores de nivel ni en línea; se obtienen de los colores de iconos que conservan la paleta original: advertencia del amarillo (`--color-favorite`), debug del cian (`--color-symlink-text`), trace del texto atenuado, número del naranja (`--color-icon-archive`), cadena del verde (`--color-icon-executable`), ID del violeta (`--color-icon-image`), URL del azul (`--color-icon-code`), hora del texto atenuado; fuentes y series del dashboard desde `--color-usage-1…8`.
2. Las recetas se almacenan en `scripts/theme-recipes.json` y se afinan manualmente (`palette`, `set` opcional para tokens individuales, `fonts: "mono"`). `node scripts/theme-from-fnf.mjs --all [id] [--verbose]` deriva todos los tokens (superficies tintadas para WARN al 12 % o 10 % y para ERROR al 14 % o 8 % del color de nivel sobre el fondo del log) y ejecuta un **ajuste único**: si un primer plano no cumple su par, se desplaza paso a paso hacia el blanco o el negro; si el primer plano es el propio color de lectura (`--text`, texto FATAL), se mueve en su lugar el fondo. Los tokens incluidos en `set` nunca se mueven (un par que falle produce un error). Solo se escriben las diferencias respecto a la base. Una prueba garantiza que los archivos generados coincidan exactamente con las recetas.

### Desviaciones respecto a los originales

Afinadas a mano en la receta:

- **FATAL** recibe su propia superficie saturada con texto blanco en todos los casos en lugar del tono de peligro a menudo pastel que quedaba apagado al oscurecerlo: One Dark `#be5046`, Vivid `#c2453c`, True Dark/Black `#c62828`, True Light `#c4002a`, Matrix `#c70067` (color de insignia de la captura), Amber `#b33c0f`, Solarized `#c0281f`, C64 `#883932` (rojo C64), Crimson `#bb4552`, Rainglow `#ba0e2e`, Piggy `#dd2958`.
- **Solarized Light:** texto `#4a5d63` (texto de interfaz del original) en lugar de base00 `#657b83`, que solo alcanza 4,1:1 sobre el panel `#eee8d5`.
- **Crimson:** superficie del log `#1c1c21` en lugar de la lista gris pizarra `#565871` de *files-and-folders*: un log es una superficie de lectura, y Crimson destaca con rojo sobre casi negro.
- **Piggy:** amarillo de advertencia `#e6db74` (el amarillo original `--color-favorite` es un rojo `#ff453e` y resultaría indistinguible de ERROR), además de una secuencia diferenciada para fuentes y series de gráficos para que no sea todo rosa.
- **Matrix, Amber:** fuente monoespaciada tanto en la interfaz como en el log.

Procedentes del ajuste único de contraste (selección; ejecuta con `--verbose` para ver la lista completa):

- One Dark/Vivid: texto atenuado `#adb2bb` en lugar de `#8f96a2` (sobre el panel), acento ligeramente más claro (`#6091f3` / `#6a98f4` para texto sobre acento y 3:1 sobre el panel), texto de error `#e98b93`.
- True Dark: acento `#a07af7`. True Light: acento `#275ccf`, advertencia `#8f5f18`, verde `#007c43`, URL `#007d81`, texto oscuro `#1e1e1e` sobre la coincidencia actual (blanco sobre amarillo `#b7791f` es insuficiente).
- Solarized Light: texto atenuado `#4c5b5f`, advertencia `#856400`, verde `#667600`, magenta `#c6337a`, cian `#1b7a73`, fuentes y series más oscuras (para 3:1 sobre el panel).
- Mystico – C64: texto atenuado `#d2cfe9`, texto de error `#ffadbc`. Crimson: advertencia `#b78a2b`.
- Rainglow: marcadores ID y FATAL, número de Legacy `#ff572a`, acento `#f98eaa` y URL `#ff6788` de Piggy ligeramente más luminosos; colores oscuros de fuentes (`--src-8`, etc.) aclarados.
- Punto débil conocido: en los esquemas Rainglow, `--src-1` y `--src-5` (y las series de gráficos 1/5) son idénticos porque la paleta original los duplica. El nombre de la fuente siempre se muestra al lado.

## Añadir un token

1. Añádelo a **ambos** bloques de `src/styles.css` con valores adecuados para oscuro y claro; regístralo en `tokens.ts`.
2. Ejecuta `npm run contrast -- --write-base` (`dark.json`, `light.json`).
3. Derívalo en `tokensFromPalette` (`scripts/theme-from-fnf.mjs`) y ejecuta `node scripts/theme-from-fnf.mjs --all`.
4. Añade un par en `contrast-pairs.json` siempre que haya texto o un elemento gráfico sobre él; ejecuta `npm run contrast`.
5. Revísalo visualmente: `node scripts/screenshots.mjs` (oscuro, claro, selector y una imagen por esquema).
6. Si el token debe ser personalizable por el usuario como color de nivel, añádelo a `COLOR_TOKENS` (prefijo `lv-`).

## Añadir otro esquema

Añade una receta en `scripts/theme-recipes.json` (extraída de un tema de *files-and-folders* mediante `node scripts/theme-from-fnf.mjs <archivo>` o escrita a mano con la misma estructura de paleta), ejecuta `node scripts/theme-from-fnf.mjs --all`, añade su ID y polaridad a `BUILT_IN_DARK` (`theme.models.ts`), impórtalo en `builtin-themes.ts`, registra su origen y licencia en la tabla anterior, documenta cualquier desviación, genera su captura con `node scripts/screenshots.mjs --schemes` y revísalo en vivo con `npm run demo:log`. Los esquemas definidos por el usuario (editor, importación, exportación) corresponden a la fase 2 del prompt 020 y siguen abiertos (`docs/roadmap.md`).
