<p align="center"><img src="src-tauri/icons/128x128@2x.png" width="128" alt=""></p>

<h1 align="center">Log Commander</h1>

<p align="center"><b>Un lecteur de journaux en direct, rapide et coloré pour macOS, Windows et Linux.</b><br>
Comme <code>tail -f</code> avec une interface graphique : des millions de lignes, des filtres instantanés, sans attente.</p>

> [English](README.md) · [Deutsch](README-de.md) · **[Français](README-fr.md)** · [Español](README-es.md) · [Polski](README-pl.md) · [Русский](README-ru.md)

![Log Commander, thème sombre](docs/screenshots/dark.png)

## Fonctionnalités

- **Suivi en direct (live tail)** – les nouvelles lignes apparaissent immédiatement. Détecte la troncature (`> app.log`),
  la rotation (`app.log` → `app.log.1`) et un fichier qui disparaît puis réapparaît. Ne bloque jamais le processus
  d'écriture.
- **Fichiers volumineux** – le backend Rust conserve un index, pas le texte. Pour 500 Mo et 5 millions de lignes :
  premières lignes après 25 ms, indexation complète en environ 2 secondes, 78 Mo d'index ([mesures](#performances)).
- **Niveaux et couleurs** – TRACE, DEBUG, INFO, WARN, ERROR, FATAL, avec des pastilles qui comptent en direct. Un clic
  active ou désactive un niveau, Alt-clic n'affiche que ce niveau, un double-clic affiche ce niveau et les plus graves.
  Préréglages `WARN+` et `ERROR+`.
- **Traces de pile groupées** – les lignes de continuation héritent du niveau de leur entrée, et le filtrage comme la
  sélection traitent l'entrée comme une unité.
- **Formats** – détectés dès les premières lignes : Log4j/Logback/Spring Boot, `logging` Python, Serilog, syslog,
  journaux d'erreurs nginx/Apache, JSON Lines (y compris les niveaux numériques Pino/Bunyan), journaux d'accès
  Common/Combined, W3C/IIS, NLog, Java GC (unified logging), FIX, logfmt. Vous pouvez ajouter votre propre expression
  régulière avec `(?P<level>...)`.
- **Champs** – chaque ligne est découpée en champs tels que l'heure, le thread, le niveau, le logger et le message,
  sans définir de format. Les clés JSON et logfmt ainsi que les balises FIX deviennent des champs ; un format inconnu
  est déduit automatiquement (délimiteurs ou horodatage, niveau, `[thread]`, `logger:`), sinon la ligne reste un simple
  message. L'infobulle du profil indique dans quelle mesure le format correspond (« Log4j · 97 % ») ; les profils
  personnalisés acceptent des modèles (expressions régulières à groupes nommés) avec aperçu en direct.
- **Colonnes** – un format reconnu s'affiche sous forme de tableau avec en-tête : une colonne par champ, les traces de
  pile s'étendant sur toute la largeur. Faites glisser le bord d'une colonne pour la redimensionner (un double-clic
  l'ajuste aux lignes visibles à l'écran) et faites glisser son titre pour la déplacer ; un clic droit sur l'en-tête ou
  `Shift+F10` ouvre un menu permettant d'afficher, masquer, déplacer, redimensionner ou réinitialiser les colonnes. La
  disposition est mémorisée par format. `T` ou le bouton de la barre d'outils ramène aux lignes brutes. Aucun tri :
  la vue reste dans l'ordre du fichier.
- **Champs extraits du message** – les mesures présentes dans le texte comme `cpu=72.3% mem=1.2GB took 340ms`
  deviennent des colonnes à part entière, sans modifier le fichier. À l'ouverture, l'application examine jusqu'à 2 000
  entrées réparties dans le fichier et propose ce qu'elle trouve dans la barre d'état (« 3 champs détectés », une fois
  par format, jamais sous forme de boîte de dialogue) ; les identifiants, les heures et les constantes sont écartés. La
  boîte de dialogue « ƒ Champs » liste les suggestions avec exemples et proportion (nom et type modifiables), les règles
  du format (modifier, supprimer) et permet de créer une règle depuis du texte sélectionné : clic droit « Colonne à
  partir de la sélection … » ou saisie de la valeur, avec aperçu des correspondances dans les lignes chargées. Types
  pris en charge : texte, nombre, pourcentage, durée et taille ; les unités sont converties, si bien que `took > 500 ms`
  dans l'arbre de filtres trouve aussi `1.2s`. Les règles sont des expressions régulières à un seul groupe, enregistrées
  par format dans les paramètres et immédiatement actives pour tout fichier de ce format. Jusqu'à 32 règles par format.
- **Panneau de détails** – l'entrée complète de la ligne sélectionnée sous le journal : ligne d'en-tête et trace de
  pile, sans coupure au bord de l'écran et indépendamment de ce que le filtre masque. Le JSON ou le XML intégré est
  indenté et coloré par son propre analyseur lexical, afin que les identifiants 64 bits restent exacts et que les
  fragments fonctionnent. Double-cliquez sur une ligne (ou appuyez sur `D`, ou `Entrée` avec une sélection) pour
  l'ouvrir, cliquez sur d'autres lignes ou naviguez avec `↑`/`↓` (par entrées complètes, `Shift` étend la sélection) ;
  faire glisser la souris sur une ligne sélectionne du texte à la place. Faites glisser ou utilisez les flèches sur la
  barre de séparation au-dessus pour ajuster sa hauteur.
- **Barre latérale** – à gauche du journal, une arborescence affichant les fichiers ouverts (état, nouvelles erreurs,
  figé), le filtre actif de chaque fichier (supprimez un élément avec `×`) et les filtres enregistrés sous un nom (un
  clic en applique un à l'onglet actif). En dessous figure un tableau statistique indiquant le nombre de lignes par
  niveau pour l'ensemble du fichier et pour la vue courante ; cliquez sur un niveau pour n'afficher que celui-ci,
  Alt-clic pour l'activer ou le désactiver. La largeur ainsi que la séparation entre l'arborescence et les statistiques
  sont ajustables à la souris ; `Cmd/Ctrl+B` ou la barre d'outils l'affiche et la masque, et sous 900 px de largeur de
  fenêtre elle s'escamote automatiquement.
- **Fusion de fichiers** – plusieurs journaux (de 2 à 16) dans un seul onglet, leurs entrées triées par horodatage pour
  se lire comme le journal d'un unique processus. Chaque ligne affiche son fichier sous forme de nom court et d'une bande
  colorée dans la marge ; des pastilles dans la barre d'outils (et des nœuds dans la barre latérale) filtrent par
  fichier. Les nouvelles lignes continuent d'arriver en direct, retenues jusqu'à 1 s pour laisser les autres fichiers
  rattraper leur retard ; une entrée arrivant plus tard est ajoutée à la fin et comptabilisée (« N en retard · Retrier »).
  Ouvrez la fusion via `Cmd/Ctrl+Shift+M`, le bouton de la barre d'onglets ou le menu : cochez des onglets ouverts ou
  choisissez des fichiers, le profil de chaque fichier est suggéré et modifiable, et la boîte de dialogue affiche sa
  première et sa dernière horodate.
- **Règle d'aperçu** – une bande étroite à droite du journal indique où se trouvent les erreurs (rouge), les entrées
  FATAL et les avertissements dans la vue courante, la zone visible sous forme de bandeau, les signets comme drapeaux et
  la ligne sélectionnée comme triangle. FATAL et ERROR partagent la voie de gauche, les avertissements disposent de la
  voie de droite ; plus une barre est longue, plus la densité de ce niveau y est élevée (l'infobulle donne la part), de
  sorte qu'un journal chargé ne devient pas un bloc uni et qu'une seule erreur parmi des millions de lignes reste une
  petite marque de 3 px. Cliquez sur une marque pour aller à l'entrée suivante à partir de cet endroit, ou n'importe où
  ailleurs pour vous y rendre ; la sélection reste inchangée. La flèche en bas ramène à la fin et active le suivi.
  `E`/`W` sautent à l'erreur ou à l'avertissement suivant, `M` place un signet sur l'entrée sélectionnée (drapeau dans
  la marge, conservé jusqu'au redémarrage du fichier), `N` passe au signet suivant. Désactivable dans les paramètres.
- **Chronologie** – une bande de 56 px au-dessus du journal affiche les entrées de tout le fichier au fil du *temps*,
  empilées par niveau (le reste en gris, WARN, ERROR et FATAL au-dessus), faisant ressortir pics, rafales d'erreurs et
  interruptions. Une interruption (aucune entrée pendant dix fois l'espacement habituel) est hachurée et son infobulle
  indique « aucune entrée 10:04–10:51 » ; le bandeau repère la portion affichée dans le journal. Cliquez pour sauter à
  cet instant (la sélection reste, le suivi s'arrête), faites glisser pour marquer une plage et l'utiliser « Comme
  filtre » (condition temporelle dans l'arbre de filtres de l'onglet) ou « Zoomer » ; la molette zoome, « Fichier
  entier » revient à la vue globale. Au clavier : les flèches déplacent un curseur (`Shift` : marque une plage),
  `Entrée` y saute, `+`/`-` zooment. L'axe va du 1er au 99e percentile, élargi, pour qu'un horodatage aberrant de 1970
  n'écrase pas la courbe ; les entrées hors plage sont comptées au bord. Les comptages proviennent d'un résumé cumulatif
  par blocs de 256 lignes et sont approximatifs (≈). Elle montre toutes les lignes du fichier, même dans un onglet
  filtré. Les fichiers sans horodatage affichent une note sur une ligne à la place. `Z`, la barre d'outils (« Temps »)
  ou les paramètres permettent de la masquer.
- **Du filtre au journal complet** – `G` (ou « Dans le journal complet » dans la barre d'outils et le panneau de
  détails) affiche la ligne sélectionnée d'une vue filtrée dans l'ensemble du journal, en conservant la recherche comme
  surlignage ; `G` à nouveau (ou « Retour au filtre ») rétablit le filtre sur la même ligne. Modifier le filtre
  manuellement oublie le chemin de retour.
- **Arbre de filtres** – conditions dans la barre latérale, imbriquées dans des groupes reliés par ET ou OU (l'opérateur
  apparaît entre les lignes) : texte ou expression régulière, niveaux, champ de l'en-tête (`=`, contient, regex, `>`,
  `<`, entre ; les nombres sont comparés numériquement), plage horaire, section entre un marqueur de début et un marqueur
  de fin, numéros de lignes. Chaque condition peut être inversée (NON), désactivée par sa case à cocher, déplacée avec
  `Alt+↑/↓` ou par glisser-déposer. Les conditions portent sur l'entrée entière : un identifiant de requête dans l'en-tête
  et « Timeout » dans sa trace de pile correspondent ensemble. Raccourcis rapides : sélectionnez du texte dans une ligne
  et appuyez sur `I` (`Shift+I` l'exclut) ou clic droit « Filtrer sur … », en vue colonnes « Filtrer par Thread = … »,
  « Section à partir d'ici »/« jusqu'ici » (`>`/`<`) pour la sélection. Les erreurs (expression régulière invalide,
  horaire inconnu) s'affichent directement sur la condition concernée. Les pastilles de niveau et la recherche restent
  appliquées en ET au-dessus ; les filtres enregistrés conservent l'arbre complet. Jusqu'à 64 conditions.
- **Onglets de filtre (exploration progressive)** – un filtre ouvert dans son propre onglet affiche le résultat de son
  onglet parent et permet de filtrer davantage, étape par étape : « app.log › ERROR › OrderService › 4711 ». Chaque étape
  reste ouverte dans un onglet juste à droite de son parent, ce qui permet de revenir en arrière et de travailler en
  parallèle ; modifier un filtre parent met à jour en direct tous les onglets enfants. Ouvrez-en un via « ⧉ Comme
  onglet » dans la barre d'outils, `Cmd/Ctrl+Shift+T`, « ⧉ Onglet » (ou `T`) sur un filtre de l'arborescence, clic droit
  « Filtrer dans un nouvel onglet … » sur une ligne ou une cellule, ou une barre du tableau de bord sans axe temporel.
  Fermer un onglet laisse ses onglets enfants tels quels. Tous les onglets d'un même fichier partagent un seul index, un
  seul suivi en direct et l'état figé ; les signets appartiennent au fichier. L'arborescence affiche les onglets sous
  leur fichier et le titre d'onglet présente toute la chaîne. Jusqu'à 8 onglets par fichier.
- **Tableau de bord** – graphiques temporels alimentés par SQL : erreurs par minute, taux d'erreur, mesure telle que
  `took` par minute (moyenne et maximum), entrées par fichier lors d'une fusion. `Cmd/Ctrl+Shift+D` ou « ▥ Tableau de
  bord » le superpose à l'onglet tandis que le journal continue de tourner en dessous. À la première ouverture, une
  petite base SQLite est construite en arrière-plan à partir de l'index, à raison d'une ligne par entrée (les traces de
  pile comptent pour une) avec `line`, `ts`, `level`, `source` ainsi que les valeurs numériques du format et des champs
  extraits, jamais le texte du message ; elle suit le live tail toutes les 5 s tant qu'elle est affichée et disparaît
  avec l'onglet. Les panneaux partent de modèles et exposent leur requête SQL modifiable : courbes, aires, barres,
  barres empilées, camembert, tableau, valeur unique, disposés en grille. `bucket(ts, '1m')` regroupe par minute
  (`'30s'`, `'1h'`, `'1d'` …). Cliquez sur un point ou une barre (ou sélectionnez-le avec `←`/`→` puis `Entrée`) pour
  sauter à la première ligne de cette minute, sur une ligne de tableau comportant une colonne `line` pour aller à cette
  ligne, ou sur une barre sans axe temporel (`GROUP BY logger`) pour ouvrir un onglet de filtre correspondant. Les
  requêtes sont strictement en lecture seule : une seule instruction, pas d'`ATTACH`, pas de `PRAGMA`, pas d'extensions,
  10 000 lignes et 10 s au maximum. Les tableaux de bord sont enregistrés par format.
- **Export** – la sélection, la vue courante ou le fichier complet en texte, CSV ou JSON Lines (`Cmd/Ctrl+Shift+E`,
  « ⤓ Exporter » ou Fichier → Exporter…) : choisissez la portée, le format et (pour CSV/JSON Lines) les colonnes, puis
  l'emplacement de sauvegarde. Le backend écrit directement dans le fichier en arrière-plan, ce qui gère aisément des
  gigaoctets (500 Mo en texte en environ une demi-seconde) ; la progression et « Annuler » figurent dans la barre d'état,
  et un export annulé ne laisse rien derrière lui. La fin est figée au démarrage afin qu'un fichier en croissance ne
  prolonge pas l'export indéfiniment. Le CSV entoure chaque champ de guillemets et place une apostrophe `'` devant les
  cellules qu'un tableur interpréterait comme une formule (`=`, `+`, `-`, `@`) ; le journal ouvert lui-même est refusé
  comme destination.
- **Notes** – `Shift+M` (ou clic droit « Note … ») attache une courte note à une entrée : un crayon dans la marge, un
  losange sur la règle d'aperçu, le texte dans le panneau de détails. Comme les signets, elles appartiennent au fichier.
- **Espace de travail** – « ❖ Enregistrer … » dans la barre d'onglets ou Fichier → Enregistrer l'espace de travail…
  écrit un fichier `.lcw` (JSON) : fichiers et fusions ouverts, chaque onglet avec son filtre, son arbre et sa chaîne de
  filtres, mode tableau de bord, position et sélection, signets et notes, mode colonnes et dispositions, panneau de
  détails, barre latérale, chronologie et règle d'aperçu. Ouvrez-le depuis l'écran de démarrage, Fichier → Ouvrir un
  espace de travail…, les fichiers récents (marqués ❖) ou comme n'importe quel fichier. Les chemins sont conservés à la
  fois en absolu et en relatif par rapport au `.lcw`, si bien qu'un dossier contenant l'espace de travail et ses journaux
  peut être déplacé ou partagé ; les fichiers manquants peuvent être localisés ou ignorés. Les signets et notes sont
  ancrés par numéro de ligne, décalage en octets et empreinte de la ligne, ce qui permet de les retrouver même après
  l'insertion de lignes en amont ; ceux qui ne sont pas retrouvés sont listés et conservés. Un espace de travail reçu
  d'un tiers est vérifié champ par champ et n'exécute jamais rien ; les tableaux de bord n'en font pas partie.
- **Récepteur syslog** – « Source … » dans la barre d'onglets, l'écran de démarrage, Fichier → Ouvrir une source… ou
  `Cmd/Ctrl+Shift+L` : recevez des messages syslog en UDP (RFC 3164 et 5424) et TCP (RFC 6587 : comptage d'octets et
  délimitation par fin de ligne ; sans TLS) et consultez-les comme un fichier, avec toutes ses fonctionnalités (filtres,
  recherche, gel, colonnes, chronologie, tableau de bord, export, fusion chronologique avec un fichier journal). Chaque
  message devient une ligne : heure de réception, expéditeur, message tel que reçu ; il est échappé pour rester une
  unique ligne non ambiguë (`\\` pour un antislash, `\n`, `\r`, `\xNN` pour les caractères de contrôle et octets
  invalides, `\u{XXXX}` pour les contrôles C1, marques bidirectionnelles et séparateurs de ligne/paragraphe) ; les
  messages de plus de 64 ko sont tronqués et signalés. La priorité détermine le niveau. L'onglet affiche « ⇣ Syslog
  :5514 », la barre d'état l'état et les compteurs (reçus, ignorés, tronqués, refusés), le chemin du spool dans son
  infobulle, « Conserver le spool » et « Enregistrer sous … ». Le gel fige la vue pendant que la réception se poursuit.
  Les sources sont mémorisées (sans secrets) et sauvegardées dans les espaces de travail. Voir
  [sécurité](#recevoir-syslog-en-toute-sécurité) ci-dessous.
- **Fichiers distants via SSH/SFTP** – « Distant … » dans la barre d'onglets, l'écran de démarrage, « Ouvrir une
  source » → Fichier distant, Fichier → Ouvrir un fichier distant… ou `Cmd/Ctrl+Shift+H` : suivez un fichier journal sur
  un serveur Linux en direct sans le télécharger manuellement. Hôte (les hôtes de `~/.ssh/config` sont proposés, avec
  reprise de leur utilisateur et port), utilisateur, port, authentification (agent SSH, fichier de clé avec phrase de
  passe, mot de passe), chemin avec explorateur de dossiers, point de départ (« les 50 derniers Mo » par défaut ou le
  fichier complet) et fréquence de vérification (500 ms). Le fichier est interrogé en SFTP vers un spool comme syslog,
  de sorte que toutes les fonctions fichier s'appliquent (filtres, recherche, gel, colonnes, chronologie, tableau de
  bord, export, fusion chronologique avec des fichiers locaux). La rotation (l'ancien fichier est lu jusqu'à sa fin) et
  la troncature côté serveur sont reconnues ; une connexion interrompue est retentée après 1, 2, 4 … 60 s et reprend là
  où elle s'était arrêtée sans perdre les lignes. Plusieurs fichiers d'un même serveur partagent une seule connexion.
  L'onglet affiche « ⇅ host:/var/log/app.log », la barre d'état la connexion, les lignes, les octets et la latence. Voir
  [Connexions SSH et clés d'hôte](#connexions-ssh-et-clés-dhôte).
- **Journaux d'événements Windows** (uniquement sous Windows ; invisible sur macOS et Linux) – « Ouvrir une source » →
  Événements Windows : Application, Système, Sécurité ou tout autre canal (liste de l'ordinateur avec filtre) de ce poste
  ou d'une autre machine, en direct plutôt qu'avec la lente Observateur d'événements. D'abord les événements d'une
  période (24 heures par défaut, de 1 h à tout), puis un abonnement pour les nouveaux ; après une coupure, la lecture
  reprend au signet sans trou ni doublon (un journal effacé entre-temps est compté comme un écart). Chaque événement
  devient une ligne JSON (`timestamp`, `level`, `provider`, `eventId`, `message`, `channel`, `computer`, `task`, `user`,
  `recordId`, et éventuellement tout le `xml` pour le panneau de détails), si bien que filtres, recherche, colonnes,
  chronologie, tableau de bord et export fonctionnent comme pour n'importe quel journal JSON. Niveaux : Critique →
  FATAL, Erreur et échec d'audit → ERROR, Avertissement → WARN, Information et succès d'audit → INFO, Détaillé → DEBUG.
  Les colonnes commencent par heure, niveau, fournisseur, ID d'événement et message ; le clic droit « Même ID
  d'événement » filtre sur l'identifiant. Plusieurs canaux ouvrent plusieurs onglets, fusionnables par horodatage.
  « Sécurité » nécessite les droits administrateur ou le groupe *Lecteurs du journal des événements* (*Event Log
  Readers*) ; l'application ne demande jamais d'élévation de privilèges et l'indique à la place. Un autre ordinateur est
  lu avec l'identité Windows connectée ou avec utilisateur et mot de passe (mot de passe limité à cette connexion, ou
  stocké dans le Gestionnaire d'informations d'identification Windows si la case est cochée ; jamais dans les paramètres,
  espaces de travail ou journaux ; un espace de travail ne se connecte jamais tout seul). La lecture à distance requiert
  la règle de pare-feu « Gestion à distance du journal des événements » sur la machine cible.
- **Journaux issus de bases de données** – « Ouvrir une source » → Base de données : un `SELECT` sur PostgreSQL,
  MySQL/MariaDB, SQL Server ou un fichier SQLite, en direct. « Choisir une table » génère la requête pour une table,
  « Aperçu » affiche les 20 premières lignes telles qu'elles arriveront. Les lignes sont lues dans l'ordre d'une *colonne
  clé* (un identifiant ou un horodatage), par lots allant jusqu'à 10 000 lignes, en partant des N dernières lignes (1 000
  par défaut) ou de toutes ; puis toutes les 2 s (de 0,5 s à 1 h) arrivent les nouvelles (`key >= last`). Les lignes
  ayant la même clé (horodatages identiques) ne sont ni perdues ni dupliquées : celles déjà affichées sont mémorisées.
  Chaque ligne devient une ligne JSON – la colonne de temps en `timestamp`, la colonne de niveau en `level`, puis les
  autres colonnes – de sorte que colonnes, filtres, chronologie, tableau de bord et export fonctionnent comme pour tout
  journal JSON ; les dates sont en ISO 8601, les nombres en nombres, les données binaires en « (binaire, N octets) ».
  L'onglet s'appelle `db:schema.table`, la barre d'état indique les lignes et la dernière requête avec sa durée. Après
  une coupure de connexion, elle se reconnecte (1 … 60 s) et reprend à la dernière clé ; un échec d'authentification
  arrête les tentatives. Voir [Lire des bases de données en toute sécurité](#lire-des-bases-de-données-en-toute-sécurité).
- **Contrôle par IA (MCP)** – un assistant IA (Claude Code, Claude Desktop, Cursor …) peut lire et piloter l'application
  en cours d'exécution via le Model Context Protocol : il voit vos onglets, vos filtres et votre sélection, et s'appuie
  sur les moteurs de l'application au lieu de lire des fichiers entiers – comptages par niveau, chronologie avec
  interruptions, `find_level`, recherche, arbre de filtres et SQL sur les en-têtes d'entrées. Il affiche ses résultats
  dans la fenêtre (un onglet de filtre « app.log › … », une note, un signet, la ligne mise en vue) et peut attendre de
  nouvelles lignes (« préviens-moi dès que OutOfMemory apparaît »). Il sait ce qu'il peut faire grâce aux instructions,
  aux descriptions d'outils et à un outil `help` couvrant concepts, syntaxe de filtres, SQL, recettes et limites.
  Désactivé par défaut (aucun port ouvert tant qu'il est inactif) ; l'ouverture de fichiers et l'export demandent votre
  accord dans une boîte de dialogue ; les onglets peuvent être masqués à l'IA ; les secrets connus sont masqués.
  Paramètres → Contrôle par IA affiche la ligne prête à l'emploi pour `claude mcp add`. Voir
  [Contrôle par IA](#contrôle-par-ia-mcp) et [docs/fr/mcp.md](docs/fr/mcp.md).
- **Partage** – clic droit « Copier en Markdown » ou « Copier en Jira » : fichier, lignes, plage horaire et filtre en
  en-tête, lignes sélectionnées en bloc de code, notes sous forme de liste, jusqu'à 64 ko (au-delà, utilisez l'export).
- **Recherche** – filtrage ou surlignage, expressions régulières, sensibilité à la casse, navigation entre
  correspondances.
- **Suivi** – reste à la fin tant que vous y êtes ; faites défiler vers le haut et le suivi se met en pause en comptant
  les nouvelles lignes.
- **Gel (Freeze)** – fige un onglet pour lire tranquillement : lignes, compteurs et position restent stables tandis que
  filtres et recherche continuent de fonctionner. La reprise lit tout ce qui a été écrit entre-temps.
- **Confort** – onglets dotés d'un point rouge signalant les nouvelles erreurs en arrière-plan, glisser-déposer, ligne de
  commande, fichiers récents, copie d'entrées complètes, couleurs de niveaux réglables.
- **Thèmes de couleurs** – 17 thèmes dans une galerie avec aperçus (« ◐ » dans la barre d'outils, Affichage → Thème de
  couleurs… ou `Cmd/Ctrl+Alt+T`) : sombre et clair plus One Dark, One Dark Vivid, True Dark, True Black, True Light,
  Matrix, Amber, Solarized Light, Mystico – C64, Crimson et cinq thèmes Rainglow. Les flèches donnent un aperçu immédiat,
  `Entrée` valide, `Échap` revient en arrière ; « Suivre le système » associe un thème clair et un thème sombre de votre
  choix. Chaque thème respecte WCAG AA et le cadre de la fenêtre s'y adapte. Voir [docs/fr/themes.md](docs/fr/themes.md).
- **Encodages** – UTF-8, UTF-16 par BOM, détection Latin-1 ; les octets invalides ne bloquent jamais la lecture. Les
  séquences de couleur ANSI dans les journaux sont retirées.
- **Localisation complète en 6 langues** – anglais, allemand, français, espagnol, polonais et russe (avec détection
  automatique de la langue du système) dans toute l'interface, les menus natifs, la documentation et le site web.

| | |
|---|---|
| ![Recherche](docs/screenshots/search.png) | ![Thème clair](docs/screenshots/light.png) |
| ![Panneau de détails](docs/screenshots/detail.png) | ![Barre latérale](docs/screenshots/sidebar.png) |
| ![Fichiers fusionnés](docs/screenshots/merge.png) | ![Dialogue de fusion](docs/screenshots/merge-dialog.png) |
| ![Arbre de filtres](docs/screenshots/filter-tree.png) | ![Fenêtre étroite](docs/screenshots/narrow.png) |
| ![Dialogue des champs](docs/screenshots/fields.png) | ![Colonnes extraites](docs/screenshots/extracted.png) |
| ![Tableau de bord](docs/screenshots/dashboard.png) | ![Tableau de bord avec SQL et schéma](docs/screenshots/dashboard-sql.png) |
| ![Règle d'aperçu sur un journal chargé](docs/screenshots/ruler-dense.png) | ![Même vue en thème clair](docs/screenshots/ruler-dense-light.png) |
| ![Onglets de filtre : une chaîne de filtres](docs/screenshots/drilldown.png) | ![Sélecteur de thème de couleurs](docs/screenshots/scheme-picker.png) |
| ![Thème One Dark](docs/screenshots/schemes/one-dark.png) | ![Thème Solarized Light](docs/screenshots/schemes/solarized-light.png) |
| ![Thème Matrix](docs/screenshots/schemes/matrix.png) | ![Thème Mystico – C64](docs/screenshots/schemes/mystico-c64.png) |
| ![Réception syslog](docs/screenshots/syslog.png) | ![Ouverture d'une source syslog](docs/screenshots/source-dialog.png) |
| ![Chronologie avec interruption et plage sélectionnée](docs/screenshots/timeline.png) | ![Chronologie en thème clair](docs/screenshots/timeline-light.png) |
| ![Fichier distant via SFTP](docs/screenshots/remote.png) | ![Dialogue distant : explorateur et clé d'hôte](docs/screenshots/remote-dialog.png) |
| ![Événements Windows (données simulées, capture sur macOS)](docs/screenshots/winevent.png) | ![Dialogue Événements Windows (données simulées, capture sur macOS)](docs/screenshots/winevent-dialog.png) |
| ![Table de base de données en journal (données simulées)](docs/screenshots/database.png) | ![Dialogue base de données avec table et aperçu (données simulées)](docs/screenshots/database-dialog.png) |
| ![Raccourcis clavier : rechercher, enregistrer, réinitialiser](docs/screenshots/shortcuts.png) | ![Contrôle par IA dans les paramètres](docs/screenshots/mcp-settings.png) |
| ![Badge IA avec l'historique des appels](docs/screenshots/mcp-badge.png) | |

## Recevoir syslog en toute sécurité

Un récepteur syslog accepte des données provenant du réseau. Log Commander le garde restreint et transparent :

- **Uniquement cet ordinateur par défaut :** `127.0.0.1`, port 5514. Écouter sur toutes les interfaces (`0.0.0.0`, `::`)
  ou sur une autre adresse exige de cocher explicitement une option dans la boîte de dialogue, qui avertit alors que
  d'autres machines peuvent atteindre le port. Sans filtre d'expéditeur, tout ce qui arrive est accepté ; le filtre
  optionnel accepte des adresses et des réseaux (`10.0.0.0/8`, `fd00::/8`). Un espace de travail ne démarre jamais une
  source écoutant au-delà de cet ordinateur.
- **Le port 514** exige des privilèges administrateur ou root ; la boîte de dialogue le signale, et un port déjà occupé
  est indiqué avec son numéro. Dirigez plutôt l'émetteur (ou un relais local comme rsyslog) vers 5514.
- **Pare-feu :** écouter sur `127.0.0.1` ne déclenche aucune demande. La première fois que l'application écoute sur une
  autre adresse, macOS demande « Autoriser les connexions réseau entrantes ? » (pour une compilation de développement
  non signée, à chaque recompilation) et le pare-feu Windows Defender demande les types de réseaux. Refuser laisse le
  port joignable uniquement depuis cet ordinateur.
- **Le filtre d'expéditeur n'est pas une authentification** en UDP : les adresses sources peuvent être usurpées.
- **Borné :** au plus 64 ko par message, 64 connexions TCP (8 par expéditeur ; les connexions inactives se ferment après
  120 s, un message inachevé au bout de 30 s ferme sa connexion, à la limite la plus ancienne inactive cède sa place), 8
  sources simultanées, 32 Mo en attente d'écriture disque ; si le disque ne suit pas, les messages sont abandonnés et
  comptabilisés plutôt que de saturer la mémoire. Le spool (un fichier dans le dossier de cache de l'application) est
  limité à 2 Go par source (paramétrable), découpé en fichiers de 256 Mo ; au-delà, le fichier le plus ancien est
  supprimé et la vue repart à zéro. Fermer l'onglet arrête l'écoute et supprime le spool, sauf si « Conserver le spool »
  est coché (il est alors déplacé vers `spool/kept/` dans le dossier de cache ; les paramètres affichent leur taille et
  permettent de les supprimer). Les dossiers et fichiers de spool ne sont lisibles que par votre utilisateur (Unix).
- **Rien n'est renvoyé** (ni réponse, ni amplification), aucun nom d'hôte n'est résolu et le texte des messages n'est
  jamais interprété comme du balisage.

Mesuré avec `cargo test --release --test syslog_integration -- --ignored --nocapture measure_` : 50 000 et 100 000
messages par seconde en UDP sans perte, un seul émetteur poussant 120 000 messages par seconde sans perte, environ
0,1 s de la réception à l'index.

## Lire des bases de données en toute sécurité

Une source base de données exécute du SQL écrit par vous – ou issu d'un espace de travail envoyé par un tiers – sur un
serveur contenant des données réelles.

**Utilisez un compte de base de données en lecture seule.** Créez pour Log Commander un utilisateur dédié disposant
uniquement de `SELECT` sur la table de journaux et rien d'autre : pas de superutilisateur, pas de privilège `FILE`
(MySQL), hors de `pg_write_server_files`/`pg_read_server_files` (PostgreSQL), pas de rôle `sysadmin` (SQL Server). Les
vérifications ci-dessous constituent une seconde ligne de défense, pas un substitut : les tests d'intégration montrent
qu'une *transaction* en lecture seule n'empêche **pas** `SELECT … INTO OUTFILE` (MySQL, MariaDB) ni `lo_export`
(PostgreSQL) pour un compte qui possède ces droits – seuls les droits du compte les bloquent.

- **Un seul SELECT :** la requête doit être un unique `SELECT` (ou `WITH … SELECT`). Les mots-clés qui écrivent ou
  agissent sur le serveur (`INSERT`, `UPDATE`, `DELETE`, `MERGE`, `INTO`, `OUTFILE`, `DUMPFILE`, `FOR UPDATE`, `DROP`,
  `EXEC`, `OPENROWSET`, `ATTACH`, `PRAGMA`, …), une liste de fonctions à effets de bord (`LOAD_FILE`, `GET_LOCK`,
  `lo_export`, `pg_read_file`, `pg_terminate_backend`, `dblink_exec`, verrous consultatifs, `set_config`, `xp_cmdshell`,
  …) ainsi qu'une seconde instruction sont refusés, y compris cachés derrière des commentaires, des guillemets ou des
  particularités de dialecte (MySQL `--1`, `x#`, noms non-ASCII). L'application encapsule la requête en sous-requête et
  ajoute la condition sur la clé, le tri et la limite de lot (donc pas de `ORDER BY`/`LIMIT`).
- **Lecture seule côté serveur :** PostgreSQL dans une session en lecture seule et `BEGIN READ ONLY` par requête,
  MySQL/MariaDB dans une session en lecture seule et `START TRANSACTION READ ONLY`, SQL Server (sans session lecture
  seule pour une base normale) dans une transaction systématiquement annulée par rollback, SQLite ouvert en lecture seule
  avec un authorizer n'autorisant que la lecture. Les écritures en table échouent même via une fonction dans la requête.
- **Ce qui subsiste avec un compte privilégié :** les fonctions absentes de la liste (extensions, code `CLR`, fonctions
  utilisateur à effets de bord, procédures étendues derrière des synonymes), les fichiers du serveur, les autres
  sessions, les verrous. D'où la recommandation de compte ci-dessus.
- **Limites :** 30 s par requête (côté serveur autant que possible et dans l'application ; une requête annulée ferme la
  connexion – SQL Server l'a interrompue en moins de 0,2 s lors des tests), au plus 10 000 lignes ou 32 Mo par lot, 200
  colonnes ; les textes dépassant 32 000 caractères et les lignes de plus de 256 ko sont tronqués et signalés. Les
  pilotes chargent une ligne complète en mémoire avant que l'application ne la tronque.
- **TLS** est activé et le certificat vérifié par défaut (certificats du système plus un fichier CA optionnel).
  Désactiver la vérification ou TLS affiche un avertissement dans la boîte de dialogue ainsi que dans la confirmation
  d'un espace de travail.
- **Mots de passe** : demandés dans la boîte de dialogue et conservés en mémoire uniquement tant que la source tourne.
  « Mémoriser dans le trousseau » les enregistre dans le trousseau du système – uniquement si la case est cochée,
  uniquement après une connexion réussie, et liés au mode TLS : un mot de passe enregistré avec vérification de
  certificat n'est jamais envoyé sur une connexion sans vérification. Jamais écrits dans les paramètres, un espace de
  travail, un journal ou un message d'erreur. Une connexion refusée n'est pas retentée.
- **Espaces de travail** : conservent la connexion et la requête, jamais de mot de passe ni de fichier CA. Leur ouverture
  ne déclenche jamais de connexion automatique : la base de données apparaît décochée dans la boîte de confirmation
  **avec sa requête**, et le mot de passe est demandé dans le dialogue.
- **Les valeurs sont des données externes :** échappées comme le syslog reçu (une ligne par enregistrement, caractères
  de contrôle, marques bidirectionnelles et séparateurs de ligne en `\uXXXX`), affichées en texte brut, jamais en
  balisage.

## Connexions SSH et clés d'hôte

Les fichiers distants (SSH/SFTP) manipulent des identifiants et des serveurs tiers. Log Commander reste strict sur ce
point :

- **Clés d'hôte :** vérifiées dans `~/.ssh/known_hosts` (lecture seule, jamais modifié) et dans la liste propre à
  l'application (`known_hosts` dans son dossier de configuration, lisible uniquement par votre utilisateur). Une clé
  **inconnue** est affichée avec son type et son empreinte SHA256 (à comparer, par ex. avec
  `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` sur le serveur) ; seul « Faire confiance et se connecter »
  enregistre exactement cette clé. Une clé **modifiée** (ou d'un autre type que celle enregistrée) coupe la connexion –
  il n'existe aucun bouton « se connecter quand même ». Vérifiez le serveur et supprimez manuellement l'ancienne ligne.
  Une clé marquée `@revoked`, une ligne `@cert-authority` pour l'hôte (les certificats d'hôte ne sont pas pris en
  charge), une entrée illisible ou un fichier `known_hosts` illisible coupent également la connexion en en donnant la
  raison. L'application lit `known_hosts` comme OpenSSH (tout espacement, listes d'hôtes, motifs `*`/`?`/`!`,
  `[host]:port`, hôtes hachés, noms d'hôtes insensibles à la casse). La clé d'hôte est contrôlée avant toute demande de
  mot de passe, puis de nouveau à chaque reconnexion.
- **Authentification :** d'abord l'agent SSH (`SSH_AUTH_SOCK` ; sous Windows l'agent OpenSSH, puis Pageant), un fichier
  de clé (avec demande de phrase de passe le cas échéant) ou un mot de passe. Les mots de passe et phrases de passe sont
  demandés dans le dialogue et conservés en mémoire uniquement pendant la durée de la connexion (pour se reconnecter).
  « Mémoriser dans le trousseau » les place dans le trousseau du système (Trousseau macOS, Gestionnaire d'informations
  d'identification Windows, Secret Service sous Linux) – uniquement si la case est cochée et seulement après une
  connexion réussie ; « Oublier les identifiants enregistrés » les supprime. Ils ne sont jamais écrits dans les
  paramètres, un espace de travail, un journal ou un message d'erreur. Une authentification refusée n'est pas retentée
  automatiquement (pas de verrouillage de compte). Avec l'agent, les clés des `IdentityFile` de l'hôte sont proposées en
  premier, au maximum six. (La bibliothèque SSH garde sa propre copie du mot de passe pendant l'authentification, qui
  n'est pas effacée ; les copies de l'application le sont.)
- **Uniquement SFTP :** l'application demande le sous-système SFTP et rien d'autre – pas de shell, pas de commandes, pas
  de redirection de ports, pas de transfert d'agent – et refuse tout canal qu'un serveur tenterait d'ouvrir vers elle.
- **`~/.ssh/config` :** `Host` (avec `*`, `?`, `!`), `HostName`, `User`, `Port`, `IdentityFile` et `Include` sont lus ;
  les blocs `Match` sont ignorés, `ProxyCommand`, `ProxyJump`, `LocalCommand` et `KnownHostsCommand` ne sont jamais
  exécutés (un hôte configuré avec un proxy est signalé comme non pris en charge).
- **Espaces de travail et connexions enregistrées** conservent hôte, utilisateur, port, chemin, mode d'authentification
  et point de départ – jamais de secret (un espace de travail ne garde même pas le fichier de clé). Ouvrir un espace de
  travail ne se connecte jamais tout seul : un fichier distant apparaît décoché dans la confirmation, et la clé d'hôte
  ou le mot de passe nécessaire est demandé dans le dialogue.
- **Le contenu distant est une donnée externe :** chaque ligne est décodée (UTF-8, UTF-16, Latin-1), les couleurs ANSI
  sont retirées et les caractères de contrôle, marques bidirectionnelles et séparateurs de ligne sont échappés (`\xNN`,
  `\u{XXXX}`) avant d'atteindre le spool ; les lignes dépassant 1 Mo sont tronquées et signalées.

## Contrôle par IA (MCP)

Paramètres → Contrôle par IA (MCP) → « Une IA … peut lire et contrôler Log Commander », puis connectez votre application
IA avec la ligne indiquée dans les paramètres, par exemple pour Claude Code :

```bash
claude mcp add --scope user log-commander -- "/Applications/Log Commander.app/Contents/MacOS/log-commander-mcp"
```

Posez ensuite des questions telles que « Que s'est-il passé dans app.log au cours des 30 dernières minutes ? », « Ouvre
un onglet avec toutes les requêtes plus lentes que 500 ms sans les health checks » ou « Surveille le journal et
préviens-moi dès que OutOfMemory apparaît ». 31 outils répartis en trois niveaux : lecture (aucun effet visible),
modification de la vue (onglets de filtre, notes commençant par `KI: `, signets – visibles et annulables par vous), et
propositions (ouvrir des fichiers, exporter, ajouter un champ) qui attendent votre validation dans une boîte de
dialogue. Il n'existe aucun outil pour les sources, les mots de passe, les paramètres, le presse-papiers ou des fichiers
arbitraires. Ce que l'IA lit est transmis à son fournisseur : masquez les onglets sensibles (barre d'état → IA), les
secrets connus sont masqués. Détails, liste complète des outils et modèle de sécurité :
[docs/fr/mcp.md](docs/fr/mcp.md).

## Installation

Les paquets pour chaque plateforme sont construits par le [workflow de publication](.github/workflows/release.yml).
L'application macOS est signée avec un Apple Developer ID et notarisée par Apple. Les installeurs Windows ne sont pas
encore signés : SmartScreen → Informations complémentaires → Exécuter quand même.

**Mises à jour :** Aide → Rechercher des mises à jour… interroge GitHub pour connaître la dernière version et affiche,
si une version plus récente existe, un lien vers sa page dans la barre d'état. Rien n'est téléchargé ni installé.
L'application ne vérifie pas automatiquement, sauf si vous activez « Rechercher une nouvelle version au démarrage » dans
les paramètres (désactivé par défaut, puis au maximum une fois par jour). La requête est envoyée à `api.github.com` et
ne transmet rien d'autre que la version de l'application.

## Utilisation

```bash
log-commander /var/log/app.log /var/log/other.log
```

Chaque raccourci ci-dessous correspond à une action dotée d'un identifiant stable et peut être modifié dans
l'application : **Aide → Raccourcis clavier…**, `Cmd/Ctrl+Shift+K`, ou `?` pour un aperçu (rechercher, enregistrer,
supprimer, réinitialiser ; vos propres raccourcis sont sauvegardés dans les paramètres et apparaissent aussi dans le menu
natif). Le tableau présente les valeurs par défaut et est généré à partir des fichiers de raccourcis
(`src/app/core/actions/keymaps/*.json`) par `node scripts/keymap-table.mjs` ; `npm run check` échoue s'il n'est plus à
jour. Les touches simples n'agissent que dans le journal, pas dans les champs de texte, les boîtes de dialogue ou les
composants ci-dessous.

| Touche | Action |
|---|---|
| `Cmd/Ctrl+O` | Ouvrir un fichier |
| `Cmd/Ctrl+Shift+O` | Saisir ou coller un chemin à ouvrir (`~` fonctionne) |
| `Cmd/Ctrl+Shift+L` | Ouvrir une source : recevoir syslog en UDP/TCP, requête sur base de données (type « Base de données ») |
| `Cmd/Ctrl+Shift+H` | Ouvrir un fichier distant via SSH/SFTP |
| `Cmd/Ctrl+Shift+M` | Fusionner des fichiers dans un même onglet, triés par horodatage |
| `Cmd/Ctrl+Shift+E` | Exporter la sélection, la vue ou le fichier |
| – | Ouvrir un espace de travail (`.lcw`) |
| – | Enregistrer l'espace de travail : fichiers, onglets de filtre, signets, notes, disposition |
| `Cmd/Ctrl+,` | Paramètres |
| `Cmd/Ctrl+W` | Fermer l'onglet |
| `Ctrl+Tab` | Onglet suivant |
| `Ctrl+Shift+Tab` | Onglet précédent |
| `Cmd/Ctrl+Shift+T` | Ouvrir le résultat de l'onglet dans un nouvel onglet de filtre pour affiner (`T` sur un filtre dans l'arbre) |
| `Cmd/Ctrl+B` | Afficher ou masquer la barre latérale |
| `Cmd/Ctrl+Shift+D` | Tableau de bord de l'onglet, ou retour au journal |
| `T` | Basculer entre colonnes et lignes brutes |
| `D` | Panneau de détails affichant l'entrée complète (aussi par double-clic sur une ligne) ; les flèches y font défiler le panneau |
| `Z` | Afficher ou masquer la chronologie au-dessus du journal |
| `Shift+F10`, `ContextMenu` | Menu des colonnes (afficher, masquer, déplacer, redimensionner, réinitialiser) |
| `Cmd/Ctrl+Alt+T` | Sélecteur de thème de couleurs (les flèches prévisualisent, `Entrée` valide, `Échap` annule) |
| `End`, `F` | Aller à la fin et suivre |
| `Space` | Mettre en pause ou reprendre le suivi |
| `P` | Geler : interrompre ou reprendre la lecture du fichier de cet onglet |
| `Home` | Aller à la première ligne |
| `PageUp` | Une page vers le haut |
| `PageDown` | Une page vers le bas |
| `↑` | Avec une sélection : entrée précédente (une trace de pile compte pour une), amenée à l'écran ; sans : une ligne vers le haut |
| `↓` | Avec une sélection : entrée suivante ; sans : une ligne vers le bas |
| `E` | Erreur suivante (ERROR, FATAL) dans la vue ; la sélection reste inchangée |
| `Shift+E` | Erreur précédente |
| `W` | Avertissement suivant ou plus grave |
| `Shift+W` | Avertissement précédent ou plus grave |
| `N` | Signet suivant |
| `Shift+N` | Signet précédent |
| `Cmd/Ctrl+C` | Copier les lignes sélectionnées (le texte surligné se copie directement) |
| `Esc` | Annuler le texte surligné dans le journal, puis la sélection |
| `Shift+↑` | Étendre la sélection d'une entrée vers le haut (ou la réduire) |
| `Shift+↓` | Étendre la sélection d'une entrée vers le bas (ou la réduire) |
| `Enter` | Ouvrir le panneau de détails pour la sélection (reste ouvert s'il l'est déjà) |
| `M` | Poser ou retirer un signet sur l'entrée sélectionnée |
| `Shift+M` | Ajouter, modifier ou supprimer une note sur l'entrée sélectionnée |
| `G` | Afficher la ligne sélectionnée dans le journal complet (filtre et arbre de filtres levés et mémorisés), à nouveau : retour au filtre |
| `I` | Filtrer sur le texte surligné (arbre de filtres) ; également par clic droit sur une ligne |
| `Shift+I` | Exclure le texte surligné |
| `>` | Section à partir de l'entrée sélectionnée (arbre de filtres) |
| `<` | Section jusqu'à l'entrée sélectionnée |
| `Cmd/Ctrl+F` | Rechercher |
| `Enter` | Dans le champ de recherche : correspondance suivante |
| `Shift+Enter` | Dans le champ de recherche : correspondance précédente |
| `Esc` | Dans le champ de recherche : vider le champ |
| `Cmd/Ctrl+Shift+K` | Raccourcis clavier : consulter, enregistrer, supprimer, réinitialiser (aussi Aide → Raccourcis clavier…) |
| `?` | Aperçu des raccourcis clavier |
| – | Vérifier sur GitHub si une version plus récente existe (pas de touche par défaut ; aussi Aide → Rechercher des mises à jour…) |
| – | Afficher l'historique du contrôle par IA (pas de touche par défaut) |
| – | Déconnecter l'IA (pas de touche par défaut) |
| – | Masquer l'onglet au premier plan à l'IA, ou le réafficher (pas de touche par défaut) |

Les touches propres à chaque composant sont fixes et lui restent attachées :

| Touche | Où | Action |
|---|---|---|
| `←`, `→`, `Shift+←/→`, `Home`, `End`, `Enter`, `+`, `-`, `Esc` | Chronologie | Déplacer le curseur, marquer une plage, sauter à cet instant, zoomer, effacer la plage |
| `↑`, `↓`, `Home`, `End` (`Shift` : pas plus grands), double-clic | Barres entre les panneaux | Hauteur du panneau de détails, largeur de la barre latérale (valeur par défaut) |
| `↑`, `↓`, `←`, `→`, `Home`, `End`, `Enter`, `Space`, `Delete` | Arborescence | Se déplacer, déplier/replier les nœuds ; activer ; `Entrée` sur « Filtre actif » l'enregistre ; supprimer un filtre |
| `A`, `Shift+A`, `T`, `N`, `Alt+↑`, `Alt+↓` | Arborescence | Ajouter une condition ou un groupe, ouvrir un filtre dans un nouvel onglet, inverser (NON), déplacer parmi les éléments frères |
| `←`, `→`, `Home`, `End`, `Enter` | Graphique du tableau de bord | Choisir un point (valeurs dans la légende), sauter à sa première ligne |
| `Cmd/Ctrl+Enter` | SQL d'un panneau, note | Exécuter la requête, enregistrer la note |
| `↑`, `↓`, `Enter`, `Esc` | Menus, boîtes de dialogue | Choisir, confirmer, fermer |
| Clic, `Shift`+clic | Journal | Sélectionner une entrée ou une plage (un panneau de détails ouvert suit) |
| Clic | Règle d'aperçu | Aller à l'entrée marquée suivante à partir de cet endroit, un signet, la sélection ou cette position |

## Développement

Nécessite Node ≥ 22, Rust stable et les [prérequis Tauri](https://tauri.app/start/prerequisites/).

```bash
npm install
```

```bash
npm run tauri:dev
```

(`cargo tauri dev` fonctionne également une fois `cargo install tauri-cli` exécuté.) `npm run check` exécute tout sauf le
test de bout en bout ; `npm run e2e` lance la véritable application avec un vrai fichier journal. Détails :
[CLAUDE.md](CLAUDE.md).

Essayez avec des données en direct :

```bash
npm run demo:log     # écrit /tmp/app.log, arrêter avec Ctrl+C
npm run demo:app     # dans un second terminal : l'application avec ce fichier
npm run demo:clean   # supprime les fichiers ensuite (macOS, Linux)
```

Pour d'autres données, utilisez `npm run gen-log -- /tmp/app.log` avec `--rate N`, `--format spring|python|json|nginx`,
`--rotate-every N`, `--truncate-every N`, `--lines N`, `--stack 0..1`. Des fichiers d'exemple se trouvent dans
[`samples/`](samples/).

## Performances

Mesuré sur un Mac Apple Silicon, build release, avec
`cargo test --release --test tail_integration -- --ignored --nocapture measure_` (500 Mo, 5,1 millions de lignes) :

| | |
|---|---|
| Premières lignes | 25 ms |
| Indexation complète | 2,2 s |
| Index en RAM | 78 Mo |
| Filtre de niveau sur toutes les lignes | 15 ms |
| Recherche plein texte sur toutes les lignes | 0,7 s |
| Arbre de filtres avec 1 / 5 / 20 conditions texte | 0,8 / 0,8 / 1,0 s |
| `get_lines`, 200 lignes à une position aléatoire | 43 µs |
| `get_overview` (800 px, 1 000 signets) | 0,3 ms |
| `find_level`, aucun FATAL dans 5,1 millions de lignes | 0,13 ms |
| `get_timeline` (1 000 tranches) / `position_at_time` | 0,6 ms / 0,13 ms |
| `get_lines`, 5 000 lignes avec 0 / 4 / 16 champs extraits (`extract_integration`) | 7,8 / 11,8 / 12,8 ms |
| Base de données du tableau de bord : construction / taille (nombres uniquement) / erreurs par minute (`report_integration`) | 12,8 s / 226 Mo / 1,0 s |
| Lecture et filtrage avec 1 / 4 / 8 onglets de filtre ouverts (`views_integration`) | 2,2 / 3,6 / 4,6 s |
| Export de toutes les lignes en texte / CSV avec 5 colonnes (`export_integration`) | 0,55 / 9,8 s |

À 10 000 lignes par seconde, la boucle d'événements de l'interface n'a jamais été bloquée plus de 8 ms (build debug,
`npm run e2e`).

## Licence

[MIT](LICENSE) © Marc Kronberg
