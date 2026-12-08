# Couleurs et thèmes de couleurs

> [English](../themes.md) · [Deutsch](../de/themes.md) · **[Français](themes.md)** · [Español](../es/themes.md) · [Polski](../pl/themes.md) · [Русский](../ru/themes.md)

Log Commander est livré avec **17 thèmes de couleurs** : les thèmes de base **sombre** (`dark`) et **clair** (`light`),
ainsi que 15 thèmes inspirés de thèmes d'éditeurs bien connus (prompt 020). Ils se choisissent dans une galerie avec
aperçu en direct (« ◐ » dans la barre d'outils, Affichage ▸ Thème de couleurs…, `Cmd/Ctrl+Alt+T`, Paramètres ▸
« Choisir un thème de couleurs… »). Les couleurs de niveau peuvent en outre être personnalisées dans les paramètres ;
elles s'appliquent par-dessus n'importe quel thème. Toutes les couleurs sont des tokens de design — les composants
n'utilisent que `var(--…)`, jamais de valeurs de couleur codées en dur.

![Galerie des thèmes de couleurs](../screenshots/scheme-picker.png)

## Structure

```css
/* src/styles.css */
/* @theme dark */
:root { --bg-app: #14171c; … }
/* @end */

/* @theme light */
:root[data-theme='light'] { --bg-app: #fbfbfc; … }
/* @end */

:root { --font-ui: …; --font-mono: …; --radius: 5px; }   /* hors couleurs, partagés par les deux */
```

- **`src/styles.css` est la source de vérité pour `dark` et `light`.** `dark` correspond aux valeurs de base sur
  `:root` ; `light` les surcharge via `data-theme='light'`. Chaque token de couleur figure dans **les deux** blocs sous
  forme de valeur hexadécimale à six chiffres.
- **Tous les autres thèmes** sont stockés sous forme de fichiers JSON dans `src/app/core/theme/themes/<id>.json`
  (`{ id, name, dark, tokens }`) et ne contiennent que ce qui diffère du thème de base de leur polarité. Un token oublié
  n'est donc jamais vide.
- `themes/dark.json` et `themes/light.json` exposent les valeurs de base au frontend (vignettes d'aperçu, vérifications
  de contraste). Ils ne sont pas modifiés à la main : `npm run contrast -- --write-base` les génère depuis `styles.css`,
  et `npm run contrast` échoue s'ils divergent.
- **Catalogue** `src/app/core/theme/tokens.ts` : chaque token avec son groupe, son nom d'affichage et son type (`color`,
  `font`). Les tokens de couleur correspondent exactement aux blocs `@theme` (vérifié par les tests). Un thème peut
  surcharger `--font-ui` et `--font-mono` (Matrix et Amber utilisent une police à chasse fixe partout).
- La GuiExpert Table de la vue journal reçoit ses couleurs via `--ge-table-*` dans `log-table-view.css`, exclusivement
  sous forme de `var(--token)` ou `transparent` (testé dans `scripts/theme-from-fnf.test.mjs`). Elle suit donc chaque
  thème ; la feuille de style propre à la table n'est pas incluse.

## Sélection et application

Paramètre `themeSelection` = `{ mode: 'system' | 'fixed', theme, light, dark }` (par défaut : suivre le système avec
`light` et `dark`). « Suivre le système » utilise un thème clair et un thème sombre au choix. L'ancien paramètre `theme`
(`system`/`dark`/`light`) est migré dans `mergeSettings` : `system` → suivre le système, `dark`/`light` → fixe.

`ThemeService` (`core/theme/theme.service.ts`) applique le thème à l'écran :

- `data-theme` et `color-scheme` sur `<html>` selon l'indicateur `dark` du thème, `meta theme-color` = `--bg-app`.
- Les tokens du thème (surcharges uniquement, et uniquement des tokens du catalogue dotés de valeurs valides) sont
  appliqués en ligne via `style.setProperty` ; tout ce qui avait été défini par le thème précédent et est absent du
  nouveau est retiré. `dark` et `light` ne définissent rien en ligne.
- Les couleurs de niveau personnalisées (`colorOverrides`) s'appliquent par-dessus, y compris dans l'aperçu du
  sélecteur.
- **Cadre de fenêtre :** la commande `set_window_chrome(color, dark)` définit l'arrière-plan (`--bg-app`, `#rrggbb`
  uniquement) et l'apparence de la fenêtre. Pour un thème fixe, l'apparence est forcée ; pour « Suivre le système »,
  elle reste pilotée par l'OS (`dark = null`), car sur macOS elle régit aussi `prefers-color-scheme` de la WebView — la
  forcer empêcherait de suivre le système.
- **Démarrage sans flash :** la fenêtre démarre masquée (`"visible": false`) ; le premier appel à `set_window_chrome`
  après le chargement des paramètres l'affiche, et Rust l'affiche automatiquement au bout d'au plus 1 s en secours.
  `tauri-plugin-window-state` ne restaure donc pas la visibilité.
- **Chargement à la demande :** les thèmes forment un chunk paresseux séparé (~33 ko) ; le bundle initial ne connaît que
  leurs identifiants et leur polarité (`BUILT_IN_DARK` dans `theme.models.ts`, vérifié contre les fichiers JSON par les
  tests). `dark` et `light` ne chargent rien de supplémentaire.
- Les widgets Canvas (règle d'aperçu, chronologie, tableau de bord) lisent les couleurs via `getComputedStyle` et se
  redessinent grâce à un `MutationObserver` sur `data-theme` et `style` de `<html>`. Chaque changement ci-dessus, y
  compris l'aperçu en direct, modifie l'un des deux.

### Sélecteur

`features/themes/theme-picker.ts` : grille de cartes (`listbox` avec `aria-activedescendant`), « Suivre le système » en
premier (vignette partagée des thèmes clair et sombre choisis avec deux sélecteurs dessous), suivi des thèmes sombres
puis des thèmes clairs. Filtrage par mots du nom ou par « light »/« dark », avec compteur en direct (`role="status"`).
Les flèches et le survol à la souris prévisualisent immédiatement un thème, `Entrée`/OK le conserve,
`Échap`/Annuler/× revient en arrière. Appuyer sur Haut depuis la première ligne déplace le focus dans le champ de
filtre ; taper dans la grille filtre directement. Lorsque des couleurs de niveau personnalisées sont actives, un bandeau
précise qu'elles s'appliquent par-dessus chaque thème. Les vignettes d'aperçu (`theme-thumb.ts`) dessinent un mini
journal uniquement à partir des tokens : barre d'outils, marge, TRACE, INFO avec horodatage et nombre, une ligne
sélectionnée avec une correspondance de recherche, WARN, ERROR avec bordure gauche, DEBUG, FATAL et barre d'état. Seules
des valeurs `#rrggbb` résolues arrivent dans les styles des cartes sous forme de `--thumb-*`.

## Tokens

| Groupe | Tokens | Rôle |
|---|---|---|
| Surfaces | `--bg-app`, `--bg-panel`, `--bg-raised`, `--bg-hover`, `--bg-gutter`, `--border` | Fenêtre, barres, menus, survol, numéros de lignes, séparateurs |
| Texte | `--text`, `--text-dim` | Texte principal et texte atténué |
| Accent et état | `--accent`, `--accent-text`, `--danger`, `--ok` | Focus, éléments actifs, bouton principal, erreurs, succès |
| Sélection et correspondances | `--row-selected`, `--hit-bg`, `--hit-text`, `--hit-current-bg`, `--hit-current-text` | Entrée sélectionnée, résultats de recherche, résultat courant |
| Niveaux | `--lv-<level>-fg`, `--lv-<level>-bg` pour `trace`, `debug`, `info`, `warn`, `error`, `fatal`, `unknown` ; plus `--lv-info-badge`, `--lv-error-edge` | Couleur de ligne par niveau, marqueur de bord gauche |
| Tokens en ligne | `--tok-time`, `--tok-number`, `--tok-string`, `--tok-id`, `--tok-url` | Surlignage en ligne (`highlight.ts`), JSON/XML dans le panneau de détails |
| Séparateur | `--splitter-bg`, `--splitter-grip`, `--splitter-hover-bg` | Barre de séparation, poignée centrale, état survol/glissement (`shared/splitter.ts`) |
| Sources (fusion) | `--src-1` … `--src-8`, la classe `src-N` définit `--src` | Bande de marge, pastilles, boîte de dialogue, arborescence et statistiques (prompt 006) |
| Règle d'aperçu | `--ruler-bg`, `--ruler-band`, `--ruler-band-edge`, `--ruler-fatal`, `--ruler-error`, `--ruler-warn`, `--ruler-bookmark`, `--ruler-selection` | Barre de droite (prompt 007) |
| Notes | `--note` | Crayon dans la marge, losange sur la règle, icône dans le panneau de détails (prompt 015) |
| Chronologie | `--tl-all`, `--tl-gap` (plus les tokens de la règle, `--accent`, `--text-dim`) | Bande au-dessus du journal (prompt 014) |
| Tableau de bord | `--chart-1` … `--chart-8`, `--chart-lv-<level>`, `--chart-grid` | Séries, séries par niveau, lignes de grille (prompt 012) |
| Typographie | `--font-ui`, `--font-mono` | Personnalisables par thème (noms de familles de polices uniquement) |

Chaque cellule d'une ligne porte la classe `lv-<LEVEL>` (`table-logic.ts`), à partir de laquelle `log-table-view.css`
définit la couleur de premier plan et l'arrière-plan. FATAL est le seul niveau à fond plein ; ERROR et WARN utilisent un
fond teinté et ERROR ajoute une barre sur le bord gauche. Les onglets de filtre (prompt 013), l'en-tête et le menu des
colonnes (009), le panneau de détails (004) et la barre latérale (005) réutilisent tous les tokens existants.

## Contraste (WCAG AA)

Toutes les paires vérifiées résident dans **un seul** fichier : `src/app/core/theme/contrast-pairs.json`, chacune sous
la forme `[premier-plan, arrière-plan, seuil]` — 32 paires de texte à 4,5:1 et 83 paires graphiques à 3:1
(WCAG 1.4.11). Ajoutées dans le prompt 020 : `--accent` sur `--bg-panel` et `--lv-error-edge` sur `--lv-error-bg`
(toutes deux à 3:1).

- `npm run contrast` (`scripts/check-contrast.mjs`, première étape de `npm run check`) vérifie `dark` et `light` depuis
  `styles.css` ainsi que **chaque** thème dans `themes/`, complété depuis son thème de base. La sortie indique le thème,
  la paire et le ratio (`matrix: --text-dim on --bg-panel = 3.80 (below 4.5)`). Le script vérifie également que `dark`
  et `light` correspondent à `styles.css`, que seuls des tokens du catalogue sont utilisés et que les couleurs sont
  uniquement au format `#rrggbb` ou `var(--token)`. `--dir <dossier>` vérifie un autre répertoire (testé avec le thème
  volontairement défaillant dans `scripts/fixtures/bad-scheme/`).
- La même vérification s'exécute exactement sous Vitest (`builtin-themes.spec.ts`) via `checkContrast` dans
  `theme-logic.ts`, qu'un futur éditeur et l'import réutiliseront aussi.
- Ce que couvrent les paires : toutes les paires de niveaux, texte sur surfaces et sélection, correspondances de
  recherche, tokens en ligne dans le journal et le panneau de détails, `--accent-text` sur `--accent`, `--danger` sur
  `--bg-panel`, texte de l'axe de chronologie ; en tant qu'éléments graphiques : poignée du séparateur, pastilles de
  niveau dans les statistiques, couleurs des sources sur la marge, la sélection, le panneau et les menus, tous les
  marqueurs de la règle d'aperçu sur le fond et le bandeau, barres et hachures d'interruption de la chronologie, notes
  et séries du tableau de bord. Les lignes de grille (`--chart-grid`) sont décoratives et ne sont pas testées.
- Dès qu'une nouvelle paire premier-plan/arrière-plan est introduite, ajoutez-la à `contrast-pairs.json`. Un token sans
  paire n'est pas contrôlé.
- La couleur n'est jamais le seul moyen de transmettre une information : les niveaux apparaissent en toutes lettres dans
  la ligne, les sources portent des noms, les états utilisent du texte ou des icônes, et les séries du tableau de bord
  disposent d'une légende.
- Les thèmes satisfont WCAG AA **sans ajustement à l'exécution**. Partout où une couleur d'un thème d'origine était trop
  faible, elle a été ajustée une seule fois lors de la génération (voir ci-dessous).

## Couleurs de niveau personnalisées

Dans les paramètres, les tokens de `COLOR_TOKENS` (`settings.models.ts`) peuvent être surchargés : texte, arrière-plan,
badge et bordure pour les niveaux de journal. Enregistrés dans `colorOverrides` (nom de token sans `--` → couleur), ils
sont appliqués par `ThemeService` par-dessus le thème actif.

- Seuls les tokens préfixés par `lv-` et les couleurs pures (`#hex`, `rgb()`, `hsl()`) sont admis ; tout le reste est
  rejeté dès `mergeSettings`.
- Les surcharges s'appliquent à **tous** les thèmes et ne font pas l'objet d'une vérification de contraste — elles
  reflètent le choix explicite de l'utilisateur. Le sélecteur affiche un avertissement dès que des surcharges sont
  actives.
- « Réinitialiser les couleurs » vide `colorOverrides`, rétablissant les valeurs du thème actif.

## Les valeurs sont des entrées utilisateur

Tout ce qui est transmis à `setProperty` passe par `tokenValueOk` (`theme-logic.ts`) : uniquement des tokens du
catalogue ; couleurs uniquement en `#hex`, `rgb()`/`rgba()`, `hsl()`/`hsla()` avec arguments numériques ou `var(--…)`
référençant un token de couleur du catalogue sans valeur de repli ; polices uniquement sous forme de liste de noms de
familles. Sont rejetés notamment `url(`, `expression(`, `image(`, `attr(`, `env(`, `;`, `{`, `}`, `<`, `>`, `\`, `@`,
les caractères de contrôle et les valeurs dépassant 200 caractères. Des tests unitaires avec des valeurs malveillantes
se trouvent dans `theme-logic.spec.ts`. Pour les thèmes intégrés, c'est une double sécurité ; pour un futur import de
thèmes, c'est indispensable.

## Thèmes intégrés, origine et licence

Les thèmes sont dérivés des thèmes de *files-and-folders* (même auteur, MIT), qui reproduisent eux-mêmes des thèmes
d'éditeurs reconnus. **Seules les valeurs de couleur** sont reprises ; aucun fichier des originaux n'est distribué dans
le build. Les valeurs de couleur ne constituent pas des œuvres protégées par le droit d'auteur ; la provenance est
indiquée ici par courtoisie.

| Id | Nom | Original | Licence de l'original |
|---|---|---|---|
| `one-dark` | One Dark | Plugin JetBrains « One Dark theme » de Mark Skelton (d'après Atom One Dark) | MIT |
| `one-dark-vivid` | One Dark Vivid | Idem, variante « Vivid » | MIT |
| `true-dark` | True Dark | Thème JetBrains « True Dark » d'Ahmed Elshaer (`ahmed3elshaer/IntelliJ-True-Black-Theme`) | MIT |
| `true-black` | True Black | Idem, « True Black » | MIT |
| `true-light` | True Light | Idem, « True Light » | MIT |
| `matrix` | Matrix | Thème original *files-and-folders* inspiré d'une capture d'écran d'un thème VS Code vert | – |
| `amber` | Amber | Thème « Amber » de l'éditeur *editlicious* de Marc (moniteur CRT ambre) | MIT |
| `solarized-light` | Solarized Light | VS Code « Solarized (light) » (`microsoft/vscode`), palette d'Ethan Schoonover | MIT |
| `mystico-c64` | Mystico – C64 | Thème VS Code « Mystico C64 » de chibanti (`chibanti/mystico-c64-vscode-theme`) | MIT |
| `crimson` | Crimson | Thème original *files-and-folders* (d'après des diapositives de cours Nest.js) | – |
| `rainglow-bold` | Bold (Rainglow) | Rainglow « bold » de Dayle Rees (`rainglow/vscode`) | MIT |
| `rainglow-earthsong` | Earthsong (Rainglow) | Rainglow « earthsong » de Dayle Rees | MIT |
| `rainglow-legacy` | Legacy (Rainglow) | Rainglow « legacy » de Dayle Rees | MIT |
| `rainglow-heroku` | Heroku (Rainglow) | Rainglow « heroku » de Dayle Rees | MIT |
| `rainglow-piggy` | Piggy (Rainglow) | Rainglow « piggy » de Dayle Rees | MIT |

Chaque thème dispose d'une capture d'écran dans `docs/screenshots/schemes/<id>.png`
(`node scripts/screenshots.mjs --schemes`).

### Génération

`scripts/theme-from-fnf.mjs` (testé dans `scripts/theme-from-fnf.test.mjs`) fonctionne en deux étapes :

1. `node scripts/theme-from-fnf.mjs <fnf-theme.json>` lit un thème *files-and-folders* et produit une **recette** : la
   palette extraite de ses tokens (avec résolution des `var()`). Correspondance : surface du journal `--bg-app` ←
   `--color-list-bg` (la surface de contenu ; `--color-bg` y correspond au cadre externe de la fenêtre derrière les
   panneaux), `--bg-panel` ← `--color-surface`, `--bg-raised` ← `--color-surface-raised`, `--bg-hover` ←
   `--color-row-hover`, `--border` ← `--color-border`, `--text` ← `--color-list-text`, `--text-dim` ← `--color-muted`,
   `--accent`/`--accent-text` ← `--color-accent*`, `--row-selected` ← `--color-cursor-inactive-bg` (neutre afin que les
   couleurs de niveau restent lisibles par-dessus), `--hit-bg` ← `--color-search-hit`, rouge ← `--color-error-text`,
   rouge vif ← `--color-danger`. Les couleurs de niveau et de tokens en ligne n'y existent pas ; elles sont puisées dans
   les couleurs d'icônes qui portent la palette d'origine : avertissement depuis le jaune (`--color-favorite`), debug
   depuis le cyan (`--color-symlink-text`), trace depuis le texte atténué, nombre depuis l'orange
   (`--color-icon-archive`), chaîne depuis le vert (`--color-icon-executable`), identifiant depuis le violet
   (`--color-icon-image`), URL depuis le bleu (`--color-icon-code`), heure depuis le texte atténué ; sources et séries
   du tableau de bord depuis `--color-usage-1…8`.
2. Les recettes sont conservées dans `scripts/theme-recipes.json` et affinées manuellement (`palette`, `set` optionnel
   pour des tokens individuels, `fonts: "mono"`). `node scripts/theme-from-fnf.mjs --all [id] [--verbose]` dérive tous
   les tokens (surfaces teintées pour WARN à 12 % ou 10 %, pour ERROR à 14 % ou 8 % de la couleur du niveau sur le fond
   du journal) et exécute un **ajustement unique** : si une couleur de premier plan échoue sur sa paire, elle est
   décalée pas à pas vers le blanc ou le noir ; si le premier plan est lui-même la couleur de lecture (`--text`, texte
   FATAL), c'est l'arrière-plan qui se déplace. Les tokens listés dans `set` ne bougent jamais (une paire en échec
   provoque une erreur). Seules les différences par rapport au thème de base sont écrites. Un test garantit que les
   fichiers générés correspondent exactement aux recettes.

### Écarts par rapport aux originaux

Affinés manuellement dans la recette :

- **FATAL** reçoit partout sa propre surface saturée avec texte blanc, plutôt que le ton danger souvent pastel qui
  devenait terne une fois assombri : One Dark `#be5046`, Vivid `#c2453c`, True Dark/Black `#c62828`, True Light
  `#c4002a`, Matrix `#c70067` (couleur de badge issue de la capture d'écran), Amber `#b33c0f`, Solarized `#c0281f`,
  C64 `#883932` (rouge C64), Crimson `#bb4552`, Rainglow `#ba0e2e`, Piggy `#dd2958`.
- **Solarized Light :** texte `#4a5d63` (texte d'interface de l'original) au lieu de base00 `#657b83`, qui n'atteint
  que 4,1:1 sur le panneau `#eee8d5`.
- **Crimson :** surface de journal `#1c1c21` au lieu de la liste bleu ardoise `#565871` de *files-and-folders* : un
  journal est une surface de lecture, et Crimson brille par son rouge sur quasi-noir.
- **Piggy :** avertissement jaune `#e6db74` (le jaune d'origine `--color-favorite` est un rouge `#ff453e` qui serait
  indiscernable d'ERROR), plus une séquence distincte pour les sources et séries de graphiques afin que tout ne soit pas
  rose.
- **Matrix, Amber :** police à chasse fixe aussi bien pour l'interface que pour le journal.

Issus de l'ajustement unique de contraste (sélection ; exécutez avec `--verbose` pour la liste complète) :

- One Dark/Vivid : texte atténué `#adb2bb` au lieu de `#8f96a2` (sur le panneau), accent légèrement éclairci (`#6091f3`
  / `#6a98f4` pour le texte sur accent et 3:1 sur le panneau), texte d'erreur `#e98b93`.
- True Dark : accent `#a07af7`. True Light : accent `#275ccf`, avertissement `#8f5f18`, vert `#007c43`, URL `#007d81`,
  texte sombre `#1e1e1e` sur la correspondance courante (blanc sur jaune `#b7791f` est insuffisant).
- Solarized Light : texte atténué `#4c5b5f`, avertissement `#856400`, vert `#667600`, magenta `#c6337a`, cyan `#1b7a73`,
  sources et séries plus foncées (pour 3:1 sur le panneau).
- Mystico – C64 : texte atténué `#d2cfe9`, texte d'erreur `#ffadbc`. Crimson : avertissement `#b78a2b`.
- Rainglow : marqueurs ID et FATAL, nombre Legacy `#ff572a`, accent Piggy `#f98eaa` et URL `#ff6788` légèrement
  éclaircis ; couleurs de source sombres (`--src-8`, etc.) éclaircies.
- Faiblesse connue : dans les thèmes Rainglow, `--src-1` et `--src-5` (ainsi que les séries 1/5 de graphiques) sont
  identiques parce que la palette d'origine les duplique. Le nom de la source est toujours affiché à côté.

## Ajouter un token

1. Ajoutez-le dans **les deux** blocs de `src/styles.css` avec des valeurs pertinentes pour `dark` et `light` ;
   déclarez-le dans `tokens.ts`.
2. Exécutez `npm run contrast -- --write-base` (`dark.json`, `light.json`).
3. Dérivez-le dans `tokensFromPalette` (`scripts/theme-from-fnf.mjs`), puis exécutez
   `node scripts/theme-from-fnf.mjs --all`.
4. Ajoutez une paire dans `contrast-pairs.json` dès qu'un texte ou un élément graphique repose dessus ; exécutez
   `npm run contrast`.
5. Vérifiez visuellement : `node scripts/screenshots.mjs` (`dark`, `light`, sélecteur, une image par thème).
6. Si le token doit pouvoir être personnalisé comme couleur de niveau par l'utilisateur, ajoutez-le à `COLOR_TOKENS`
   (préfixe `lv-`).

## Ajouter un autre thème

Ajoutez une recette dans `scripts/theme-recipes.json` (extraite d'un thème *files-and-folders* via
`node scripts/theme-from-fnf.mjs <file>` ou rédigée à la main avec la même structure de palette), exécutez
`node scripts/theme-from-fnf.mjs --all`, ajoutez son identifiant et sa polarité à `BUILT_IN_DARK` (`theme.models.ts`),
importez-le dans `builtin-themes.ts`, consignez son origine et sa licence dans le tableau ci-dessus, documentez tout
écart, générez sa capture d'écran avec `node scripts/screenshots.mjs --schemes`, et vérifiez-le en direct avec
`npm run demo:log`. Les thèmes définis par l'utilisateur (éditeur, import, export) constituent la phase 2 du prompt 020
et restent ouverts (`docs/roadmap.md`).
