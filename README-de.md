<p align="center"><img src="src-tauri/icons/128x128@2x.png" width="128" alt=""></p>

<h1 align="center">Log Commander</h1>

<p align="center"><b>Ein schneller, farbiger Live-Log-Viewer für macOS, Windows und Linux.</b><br>
Wie <code>tail -f</code> mit Oberfläche: Millionen Zeilen, sofortige Filter, kein Warten.</p>

> [English](README.md) · **[Deutsch](README-de.md)** · [Français](README-fr.md) · [Español](README-es.md) · [Polski](README-pl.md) · [Русский](README-ru.md)

![Log Commander, dunkles Farbschema](docs/screenshots/dark.png)

## Funktionen

- **Live-Tail** – neue Zeilen erscheinen sofort. Erkennt Leeren/Truncation (`> app.log`), Rotation (`app.log` → `app.log.1`)
  und Dateien, die verschwinden und wiederkommen. Blockiert den schreibenden Prozess nie.
- **Riesige Dateien** – das Rust-Backend hält einen Index, nicht den Text. 500 MB und 5 Millionen Zeilen: erste Zeilen
  nach 25 ms, vollständig indexiert in rund 2 Sekunden, 78 MB Index ([Messwerte](#leistung)).
- **Level und Farben** – TRACE, DEBUG, INFO, WARN, ERROR, FATAL, mit Chips, die live mitzählen. Klick schaltet um,
  Alt-Klick zeigt nur dieses Level, Doppelklick zeigt dieses Level und schwerer. Presets `WARN+` und `ERROR+`.
- **Stacktraces bleiben zusammen** – Fortsetzungszeilen erben das Level ihres Eintrags, und Filtern wie Auswählen
  behandeln den Eintrag als Einheit.
- **Formate** – aus den ersten Zeilen erkannt: Log4j/Logback/Spring Boot, Python `logging`, Serilog, Syslog,
  nginx-/Apache-Fehlerlogs, JSON Lines (einschließlich numerischer Pino-/Bunyan-Level), Common/Combined-Access-Logs,
  W3C/IIS, NLog, Java GC (Unified Logging), FIX, logfmt. Eigene Regex mit `(?P<level>...)` ergänzbar.
- **Felder** – jede Zeile wird in Felder wie Zeit, Thread, Level, Logger und Nachricht zerlegt, ohne ein Format
  definieren zu müssen. JSON- und logfmt-Schlüssel sowie FIX-Tags werden zu Feldern; ein unbekanntes Format wird
  abgeleitet (Trenner oder Zeitstempel, Level, `[thread]`, `logger:`), andernfalls bleibt die Zeile eine Nachricht. Der
  Profil-Tooltip zeigt, wie gut das Format passt („Log4j · 97 %“); eigene Profile nehmen Layouts (Regexes mit benannten
  Gruppen) samt Live-Vorschau entgegen.
- **Spalten** – ein erkanntes Format erscheint als Tabelle mit Kopfzeile: eine Spalte je Feld, Stacktraces laufen über
  die volle Breite. Ziehen am Spaltenrand ändert die Breite (Doppelklick passt an die sichtbaren Zeilen an), Ziehen am
  Titel verschiebt die Spalte; Rechtsklick auf die Kopfzeile oder `Shift+F10` öffnet ein Menü zum Ein- und Ausblenden,
  Verschieben, Anpassen oder Zurücksetzen von Spalten. Das Layout wird je Format gemerkt. `T` oder der Schalter in der
  Toolbar geht zurück zu den Rohzeilen. Kein Sortieren: die Ansicht bleibt in Dateireihenfolge.
- **Felder aus der Nachricht** – Messwerte im Text wie `cpu=72.3% mem=1.2GB took 340ms` werden zu eigenen Spalten, die
  Datei bleibt wie sie ist. Beim Öffnen untersucht die App bis zu 2000 über die Datei verteilte Einträge und bietet
  Gefundenes in der Statusleiste an („3 Felder erkannt“, einmal je Format, nie als Dialog); IDs, Zeiten und Konstanten
  bleiben außen vor. Der Dialog „ƒ Felder“ listet die Vorschläge mit Beispielen und Anteil (Name und Typ änderbar), die
  Regeln des Formats (bearbeiten, löschen) und baut eine Regel aus markiertem Text: Rechtsklick „Spalte aus Auswahl …“
  oder den Wert eintippen, die Vorschau zeigt die Treffer in den geladenen Zeilen. Typen Text, Zahl, Prozent, Dauer und
  Größe; Einheiten werden umgerechnet, sodass `took > 500 ms` im Filterbaum auch `1.2s` findet. Regeln sind Regexes mit
  einer Gruppe, je Format in den Einstellungen gespeichert und sofort für jede Datei dieses Formats wirksam. Höchstens
  32 je Format.
- **Detail-Panel** – der ganze Eintrag der gewählten Zeile unter dem Log: Kopfzeile und Stacktrace, ohne Schnitt am
  Bildschirmrand und ungeachtet dessen, was der Filter ausblendet. Eingebettetes JSON oder XML wird von einem eigenen
  Tokenizer eingerückt und gefärbt, sodass 64-Bit-IDs exakt bleiben und auch Fragmente funktionieren. Doppelklick auf
  eine Zeile (oder `D`, oder `Enter` mit Auswahl) öffnet es; Klick auf andere Zeilen oder Blättern mit `↑`/`↓` (ganze
  Einträge, `Shift` erweitert) führt durch das Log; Ziehen über eine Zeile markiert stattdessen Text. Ziehen oder
  Pfeiltasten auf der Leiste darüber ändern die Höhe.
- **Seitenleiste** – links neben dem Log ein Baum mit den offenen Dateien (Zustand, neue Fehler, eingefroren), dem
  aktiven Filter jeder Datei (Teile mit `×` entfernen) und unter einem Namen gespeicherten Filtern (Klick wendet einen
  auf den aktiven Tab an). Darunter eine Statistiktabelle mit Zeilen je Level für die ganze Datei und für die aktuelle
  Ansicht; Klick auf ein Level zeigt nur dieses, Alt-Klick schaltet es ein oder aus. Breite und Aufteilung zwischen Baum
  und Statistik sind ziehbar; `Cmd/Ctrl+B` oder die Toolbar blendet sie ein und aus, unter 900 px Fensterbreite weicht
  sie von selbst zurück.
- **Dateien zusammenführen** – mehrere Logs (2 bis 16) in einem Tab, ihre Einträge nach Zeitstempel sortiert, sodass sie
  sich wie das Log eines Prozesses lesen. Jede Zeile zeigt ihre Datei als Kurznamen und Farbstreifen im Zeilenrand;
  Chips in der Toolbar (und Knoten in der Seitenleiste) filtern nach Datei. Neue Zeilen laufen weiter live ein, bis zu
  1 s zurückgehalten, damit die Dateien aufholen können; ein Eintrag, der später eintrifft, wird ans Ende gehängt und
  gezählt („N verspätet · Neu sortieren“). Öffnen mit `Cmd/Ctrl+Shift+M`, dem Button in der Tab-Leiste oder dem Menü:
  offene Tabs anhaken oder Dateien wählen, das Profil jeder Datei wird vorgeschlagen und ist änderbar, der Dialog zeigt
  jeweils erste und letzte Zeit.
- **Overview Ruler** – eine schmale Leiste rechts neben dem Log zeigt, wo Fehler (rot), FATAL-Einträge und Warnungen in
  der aktuellen Ansicht liegen, den sichtbaren Teil als Band, Lesezeichen als Fähnchen und die gewählte Zeile als
  Dreieck. FATAL und ERROR teilen sich die linke Spur, Warnungen haben die rechte; je länger ein Balken, desto dichter
  das Level an dieser Stelle (der Tooltip nennt den Anteil), sodass ein dichtes Log keine einfarbige Fläche wird und ein
  einzelner Fehler unter Millionen Zeilen noch als kurze 3-px-Marke zu sehen ist. Klick auf eine Marke geht zum nächsten
  Eintrag ab dieser Stelle, jeder andere Klick direkt dorthin; die Auswahl bleibt. Der Pfeil am Fuß springt ans Ende und
  folgt. `E`/`W` springen zum nächsten Fehler bzw. zur nächsten Warnung, `M` setzt ein Lesezeichen auf den gewählten
  Eintrag (Fähnchen im Zeilenrand, bleibt bis die Datei neu beginnt), `N` geht zum nächsten Lesezeichen. In den
  Einstellungen abschaltbar.
- **Zeitstrahl** – ein 56 px hoher Streifen über dem Log zeigt die Einträge der ganzen Datei über die *Zeit*, gestapelt
  nach Level (der Rest grau, darüber WARN, ERROR und FATAL), sodass Spitzen, Fehlerhäufungen und Ausfälle hervorstechen.
  Ein Ausfall (keine Einträge für das Zehnfache des üblichen Abstands) ist schraffiert, sein Tooltip lautet „keine
  Einträge 10:04–10:51“; das Band markiert, was das Log gerade zeigt. Klick springt zu dieser Zeit (Auswahl bleibt,
  Folgen stoppt), Ziehen markiert ein Zeitfenster für „Als Filter“ (eine Zeitbedingung im Filterbaum des Tabs) oder
  „Hineinzoomen“; das Mausrad zoomt, „Ganze Datei“ geht zurück. Per Tastatur: Pfeiltasten bewegen einen Cursor (`Shift`:
  Fenster markieren), `Enter` springt, `+`/`-` zoomen. Die Achse läuft vom 1. bis zum 99. Perzentil, erweitert, damit ein
  verirrter 1970-Zeitstempel sie nicht zusammendrückt; Einträge außerhalb werden am Rand gezählt. Die Zahlen stammen aus
  einer laufenden Zusammenfassung je 256 Zeilen und sind angenähert (≈). Er zeigt alle Zeilen der Datei, auch in einem
  gefilterten Tab. Dateien ohne Zeitstempel bekommen stattdessen einen einzeiligen Hinweis. `Z`, die Toolbar („Zeit“)
  oder die Einstellungen schalten ihn aus.
- **Vom Filter ins Gesamtlog** – `G` (oder „Im Gesamtlog“ in Toolbar und Detail-Panel) zeigt die gewählte Zeile einer
  gefilterten Ansicht im gesamten Log, die Suche bleibt als Hervorhebung bestehen; nochmaliges `G` (oder „Zurück zum
  Filter“) stellt den Filter an derselben Zeile wieder her. Eine Änderung am Filter von Hand vergisst den Rückweg.
- **Filterbaum** – Bedingungen in der Seitenleiste, verschachtelt in Gruppen mit UND oder ODER (das Bindewort steht
  zwischen den Zeilen): Text oder Regex, Level, ein Feld des Kopfs (`=`, enthält, Regex, `>`, `<`, zwischen; Zahlen
  vergleichen als Zahlen), eine Zeitspanne, ein Abschnitt zwischen Start- und Endmarke, Zeilennummern. Jede Bedingung
  lässt sich negieren, per Häkchen abschalten sowie mit `Alt+↑/↓` oder durch Ziehen verschieben. Bedingungen gelten für
  den ganzen Eintrag: eine Request-ID im Kopf und „Timeout“ in seinem Stacktrace treffen gemeinsam zu. Die schnellen
  Wege: Text in einer Zeile markieren und `I` drücken (`Shift+I` schließt aus) oder Rechtsklick „Filtern auf …“, in der
  Spaltenansicht „Filtern nach Thread = …“, „Abschnitt ab hier“/„bis hier“ (`>`/`<`) für die Auswahl. Fehler (defekte
  Regex, unbekannte Zeit) erscheinen an ihrer Bedingung. Level-Chips und Suche bleiben als UND darüber; gespeicherte
  Filter bewahren den Baum. Höchstens 64 Bedingungen.
- **Filter-Tabs (Drill-down)** – ein als eigener Tab geöffneter Filter zeigt das Ergebnis seines Tabs und filtert
  Schritt für Schritt weiter: „app.log › ERROR › OrderService › 4711“. Jeder Schritt bleibt als Tab rechts neben seinem
  Eltern-Tab offen, sodass man zurückgehen und daneben weiterarbeiten kann; ändert sich ein Filter weiter oben,
  aktualisieren sich alle Tabs darunter live. Öffnen mit „⧉ Als Tab“ in der Toolbar, `Cmd/Ctrl+Shift+T`, „⧉ Tab“ (oder
  `T`) an einem Filter im Seitenleistenbaum, Rechtsklick „In neuem Tab filtern …“ auf einer Zeile oder Zelle oder über
  einen Balken des Dashboards ohne Zeitachse. Beim Schließen eines Tabs bleiben die Tabs darunter bestehen. Alle Tabs
  einer Datei teilen sich einen Index, einen Tail und den Freeze; Lesezeichen gehören zur Datei. Der Baum zeigt die Tabs
  unter ihrer Datei, der Tab-Titel die ganze Kette. Höchstens 8 Tabs je Datei.
- **Dashboard** – Diagramme über die Zeit aus SQL: Fehler je Minute, Fehlerrate, ein Messwert wie `took` je Minute
  (Mittelwert und Maximum), Einträge je Datei eines Merges. `Cmd/Ctrl+Shift+D` oder „▥ Dashboard“ legt es über den Tab,
  das Log läuft darunter weiter. Beim ersten Nutzen entsteht im Hintergrund eine kleine SQLite-Datenbank aus dem Index,
  eine Zeile je Eintrag (Stacktraces zählen einmal) mit `line`, `ts`, `level`, `source` sowie den Zahlen des Formats und
  der extrahierten Felder, nie mit der Nachricht; solange es sichtbar ist, folgt es alle 5 s dem Tail und endet mit dem
  Tab. Panels starten aus Vorlagen und zeigen ihr SQL zum Ändern: Linie, Fläche, Säulen, gestapelte Säulen, Kreis,
  Tabelle, Einzelwert in einem Raster. `bucket(ts, '1m')` gruppiert minutenweise (`'30s'`, `'1h'`, `'1d'` …). Klick auf
  einen Punkt oder Balken (oder Auswahl mit `←`/`→` und `Enter`) springt zur ersten Zeile dieser Minute, eine
  Tabellenzeile mit einer `line`-Spalte zu dieser Zeile, ein Balken ohne Zeitachse (`GROUP BY logger`) in einen
  Filter-Tab darauf. Abfragen lesen nur: eine Anweisung, kein `ATTACH`, kein `PRAGMA`, keine Erweiterungen, höchstens
  10 000 Zeilen und 10 s. Dashboards werden je Format gespeichert.
- **Export** – Auswahl, Ansicht oder ganze Datei als Text, CSV oder JSON Lines (`Cmd/Ctrl+Shift+E`, „⤓ Export“ oder
  Datei → Exportieren…): Umfang, Format und (für CSV/JSON Lines) Spalten wählen, dann den Speicherort. Das Backend
  schreibt im Hintergrund direkt in die Datei, sodass Gigabyte problemlos laufen (500 MB als Text in rund einer halben
  Sekunde); Fortschritt und „Abbrechen“ stehen in der Statusleiste, ein abgebrochener Export hinterlässt nichts. Das
  Ende steht beim Start fest, sodass eine wachsende Datei ihn nicht endlos weiterlaufen lässt. CSV setzt jedes Feld in
  Anführungszeichen und stellt ein `'` vor Zellen, die eine Tabellenkalkulation als Formel ausführen würde (`=`, `+`,
  `-`, `@`); das offene Log selbst wird als Ziel abgewiesen.
- **Notizen** – `Shift+M` (oder Rechtsklick „Notiz …“) heftet eine kurze Notiz an einen Eintrag: ein Stift im
  Zeilenrand, eine Raute im Overview Ruler, der Text im Detail-Panel. Wie Lesezeichen gehören sie zur Datei.
- **Arbeitsstand** – „❖ Speichern …“ in der Tab-Leiste oder Datei → Arbeitsstand speichern… schreibt eine `.lcw`-Datei
  (JSON): offene Dateien und Merges, jeden Tab mit Filter, Filterbaum und Kette, Dashboard-Modus, Position und Auswahl,
  Lesezeichen und Notizen, Spaltenmodus und Layouts, Detail-Panel, Seitenleiste, Zeitstrahl und Overview Ruler. Öffnen
  über die Startseite, Datei → Arbeitsstand öffnen…, die zuletzt geöffneten Dateien (markiert mit ❖) oder wie jede
  Datei. Pfade werden absolut und relativ zur `.lcw` gespeichert, sodass ein Ordner mit Arbeitsstand und Logs verschoben
  oder geteilt werden kann; fehlende Dateien lassen sich suchen oder überspringen. Lesezeichen und Notizen sind über
  Zeile, Byte-Offset und einen Hash der Zeile verankert, sodass sie wiedergefunden werden, wenn davor Zeilen eingefügt
  wurden; nicht Wiedergefundenes wird aufgelistet und bewahrt. Ein Arbeitsstand von jemand anderem wird Feld für Feld
  geprüft und führt nie etwas aus; Dashboards gehören nicht dazu.
- **Syslog-Empfänger** – „Quelle …“ in der Tab-Leiste, auf der Startseite, Datei → Quelle öffnen… oder
  `Cmd/Ctrl+Shift+L`: Syslog über UDP (RFC 3164 und 5424) und TCP (RFC 6587: Octet-Counting und Zeilenumbruch; kein TLS)
  empfangen und wie eine Datei beobachten, mit allem, was eine Datei hat (Filter, Suche, Freeze, Spalten, Zeitstrahl,
  Dashboard, Export, zeitliches Zusammenführen mit einer Logdatei). Jede Meldung wird eine Zeile: Empfangszeit,
  Absender, die empfangene Meldung; sie wird so escaped, dass sie eine eindeutige Zeile bleibt (`\\` für Backslash,
  `\n`, `\r`, `\xNN` für Steuerzeichen und defekte Bytes, `\u{XXXX}` für C1-Steuerzeichen, Bidi-Zeichen sowie Zeilen-
  und Absatztrenner); Meldungen über 64 KB werden gekürzt und markiert. Die Priorität liefert das Level. Der Tab zeigt
  „⇣ Syslog :5514“, die Statusleiste Zustand und Zähler (empfangen, verworfen, gekürzt, abgewiesen), den Spool-Pfad im
  Tooltip, „Spool behalten“ und „Speichern unter …“. Freeze hält die Ansicht an, während der Empfang weiterläuft.
  Quellen werden gemerkt (ohne Geheimnisse) und im Arbeitsstand gespeichert. Siehe [Sicherheit](#syslog-sicher-empfangen)
  weiter unten.
- **Remote-Dateien über SSH/SFTP** – „Remote …“ in der Tab-Leiste, auf der Startseite, „Quelle öffnen“ → Remote-Datei,
  Datei → Remote-Datei öffnen… oder `Cmd/Ctrl+Shift+H`: eine Logdatei auf einem Linux-Server live verfolgen, ohne sie
  von Hand herunterzuladen. Host (Hosts aus `~/.ssh/config` werden angeboten, Benutzer und Port übernommen), Benutzer,
  Port, Anmeldung (SSH-Agent, Schlüsseldatei mit Passphrase, Passwort), Pfad mit Ordner-Browser, Start („die letzten
  50 MB“ als Vorgabe oder die ganze Datei) und Prüfintervall (500 ms). Die Datei wird über SFTP wie Syslog in einen
  Spool gepollt, sodass alles funktioniert, was eine Datei hat (Filter, Suche, Freeze, Spalten, Zeitstrahl, Dashboard,
  Export, zeitliches Zusammenführen mit lokalen Dateien). Rotation (die alte Datei wird zuerst bis zum Ende gelesen) und
  Truncation auf dem Server werden erkannt; eine abgebrochene Verbindung wird nach 1, 2, 4 … 60 s erneut versucht und
  setzt fort, wo sie unterbrochen wurde, die Zeilen bleiben erhalten. Mehrere Dateien desselben Servers teilen sich eine
  Verbindung. Der Tab zeigt „⇅ host:/var/log/app.log“, die Statusleiste Verbindung, Zeilen, Bytes und Latenz. Siehe
  [SSH-Anmeldungen und Host-Schlüssel](#ssh-anmeldungen-und-host-schlüssel).
- **Windows-Ereignisprotokolle** (nur unter Windows; unter macOS und Linux unsichtbar) – „Quelle öffnen“ →
  Windows-Ereignisse: Application, System, Security oder jeder andere Kanal (Liste des Rechners mit Filter) dieses
  Rechners oder eines anderen, live statt der langsamen Ereignisanzeige. Zuerst die Ereignisse eines Zeitraums (Vorgabe
  24 Stunden, 1 h … alles), dann ein Abonnement für neue; nach einer Verbindungsunterbrechung geht es am Bookmark ohne
  Lücke und Doppel weiter (ein inzwischen geleertes Protokoll wird als Lücke gezählt). Jedes Ereignis wird eine
  JSON-Zeile (`timestamp`, `level`, `provider`, `eventId`, `message`, `channel`, `computer`, `task`, `user`,
  `recordId`, optional das gesamte `xml` für das Detail-Panel), sodass Filter, Suche, Spalten, Zeitstrahl, Dashboard und
  Export wie bei jedem JSON-Log arbeiten. Level: Critical → FATAL, Error und Überwachungsfehler → ERROR, Warning → WARN,
  Information und Überwachungserfolg → INFO, Verbose → DEBUG. Die Spalten starten mit Zeit, Level, Anbieter, Event-ID
  und Nachricht; Rechtsklick „Gleiche Event-ID“ filtert auf die ID. Mehrere Kanäle öffnen mehrere Tabs, optional nach
  Zeit zusammengeführt. „Security“ braucht Administratorrechte oder die Gruppe *Ereignisprotokollleser* (*Event Log
  Readers*); die App fordert nie eine Rechteerhöhung an, sondern meldet dies. Ein anderer Rechner wird mit der
  angemeldeten Windows-Identität oder mit Benutzer und Passwort gelesen (Passwort nur für diese Verbindung oder mit
  Häkchen in der Windows-Anmeldeinformationsverwaltung; nie in Einstellungen, Arbeitsständen oder Logs; ein Arbeitsstand
  verbindet nie von selbst). Für das Lesen über das Netz muss auf dem Zielrechner die Firewall-Regel
  „Remoteereignisprotokollverwaltung“ freigegeben sein.
- **Logs aus Datenbanken** – „Quelle öffnen“ → Datenbank: ein `SELECT` auf PostgreSQL, MySQL/MariaDB, SQL Server oder
  eine SQLite-Datei, live. „Tabelle wählen“ erstellt die Abfrage für eine Tabelle, „Vorschau“ zeigt die ersten 20 Zeilen
  so, wie sie ankommen werden. Die Zeilen kommen geordnet nach einer *Schlüsselspalte* (ID oder Zeit) in Stapeln bis zu
  10 000, beginnend mit den letzten N Zeilen (Vorgabe 1000) oder allen; danach alle 2 s (0,5 s … 1 h) die neuen
  (`key >= last`). Zeilen mit gleichem Schlüssel (gleiche Zeiten) gehen weder verloren noch erscheinen sie doppelt: die
  bereits gezeigten werden gemerkt. Jede Zeile wird eine JSON-Zeile – die Zeitspalte als `timestamp`, die Level-Spalte
  als `level`, dann die übrigen Spalten – sodass Spalten, Filter, Zeitstrahl, Dashboard und Export wie bei jedem
  JSON-Log arbeiten; Zeiten in ISO 8601, Zahlen als Zahlen, Binärdaten als „(binär, N Byte)“. Der Tab heißt
  `db:schema.table`, die Statusleiste zeigt Zeilen sowie die letzte Abfrage samt Dauer. Nach einer unterbrochenen
  Verbindung verbindet die App erneut (1 … 60 s) und macht ab dem letzten Schlüssel weiter; eine abgelehnte Anmeldung
  stoppt. Siehe [Datenbanken sicher lesen](#datenbanken-sicher-lesen).
- **KI-Steuerung (MCP)** – ein KI-Assistent (Claude Code, Claude Desktop, Cursor …) kann die laufende App über das Model
  Context Protocol lesen und steuern: Er sieht offene Tabs, Filter und Auswahl und nutzt die Engines der App statt ganze
  Dateien einzulesen – Level-Zähler, Zeitstrahl mit Ausfällen, `find_level`, Suche, Filterbaum und SQL über die
  Eintragsköpfe. Ergebnisse zeigt er im Fenster (einen Filter-Tab „app.log › …“, eine Notiz, ein Lesezeichen, die in den
  sichtbaren Bereich gescrollte Zeile) und kann auf neue Zeilen warten („Sag mir Bescheid, wenn OutOfMemory auftaucht“).
  Was er kann, erfährt er über die Anweisungen, die Tool-Beschreibungen und ein `help`-Tool mit Konzepten, Filtersyntax,
  SQL, Rezepten und Grenzen. Standardmäßig aus (kein Port, solange aus); Dateien öffnen und exportieren fragen in einem
  Dialog nach; Tabs lassen sich vor der KI verbergen; bekannte Geheimnisse werden maskiert. Einstellungen →
  KI-Steuerung zeigt die eine Zeile für `claude mcp add`. Siehe [KI-Steuerung](#ki-steuerung-mcp) und
  [docs/de/mcp.md](docs/de/mcp.md).
- **Teilen** – Rechtsklick „Als Markdown kopieren“ oder „Als Jira kopieren“: Datei, Zeilen, Zeitspanne und Filter als
  Kopf, die gewählten Zeilen als Codeblock, die Notizen als Liste, bis 64 KB (für mehr gibt es den Export).
- **Suche** – filtern oder hervorheben, reguläre Ausdrücke, Groß-/Kleinschreibung, zwischen Treffern springen.
- **Folgen** – bleibt am Ende, solange man dort ist; beim Hochscrollen pausiert es und zählt neue Zeilen mit.
- **Freeze** – hält einen Tab zum Lesen in Ruhe fest: Zeilen, Zähler und Position bleiben stehen, während Filter und
  Suche weiterarbeiten. Fortsetzen liest alles zwischendurch Geschriebene nach.
- **Komfort** – Tabs mit rotem Punkt für neue Fehler im Hintergrund, Drag & Drop, Kommandozeile, zuletzt geöffnete
  Dateien, ganze Einträge kopieren, anpassbare Level-Farben.
- **Farbschemata** – 17 Schemata in einer Galerie mit Vorschaubildern („◐“ in der Toolbar, Ansicht → Farbschema… oder
  `Cmd/Ctrl+Alt+T`): dunkel und hell plus One Dark, One Dark Vivid, True Dark, True Black, True Light, Matrix, Amber,
  Solarized Light, Mystico – C64, Crimson und fünf Rainglow-Themes. Pfeiltasten zeigen ein Schema sofort, `Enter` behält
  es, `Esc` kehrt zurück; „System folgen“ nimmt je ein helles und ein dunkles Schema nach Wahl. Jedes Schema erfüllt
  WCAG AA, der Fensterrahmen folgt ihm. Siehe [docs/de/themes.md](docs/de/themes.md).
- **Encodings** – UTF-8, UTF-16 per BOM, Latin-1-Erkennung; ungültige Bytes halten die App nie auf. ANSI-Farben in Logs
  werden entfernt.
- **Vollständige Lokalisierung in 6 Sprachen** – Englisch, Deutsch, Französisch, Spanisch, Polnisch und Russisch (plus
  automatische Erkennung der Systemsprache) in Oberfläche, nativen Menüs, Dokumentation und Website.

| | |
|---|---|
| ![Suche](docs/screenshots/search.png) | ![Helles Farbschema](docs/screenshots/light.png) |
| ![Detail-Panel](docs/screenshots/detail.png) | ![Seitenleiste](docs/screenshots/sidebar.png) |
| ![Zusammengeführte Dateien](docs/screenshots/merge.png) | ![Dialog „Dateien zusammenführen“](docs/screenshots/merge-dialog.png) |
| ![Filterbaum](docs/screenshots/filter-tree.png) | ![Schmales Fenster](docs/screenshots/narrow.png) |
| ![Dialog „Felder“](docs/screenshots/fields.png) | ![Extrahierte Spalten](docs/screenshots/extracted.png) |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Dashboard mit SQL und Schema](docs/screenshots/dashboard-sql.png) |
| ![Overview Ruler bei einem dichten Log](docs/screenshots/ruler-dense.png) | ![Dasselbe im hellen Farbschema](docs/screenshots/ruler-dense-light.png) |
| ![Filter-Tabs: eine Filterkette](docs/screenshots/drilldown.png) | ![Farbschema-Auswahl](docs/screenshots/scheme-picker.png) |
| ![Farbschema One Dark](docs/screenshots/schemes/one-dark.png) | ![Farbschema Solarized Light](docs/screenshots/schemes/solarized-light.png) |
| ![Farbschema Matrix](docs/screenshots/schemes/matrix.png) | ![Farbschema Mystico – C64](docs/screenshots/schemes/mystico-c64.png) |
| ![Empfangenes Syslog](docs/screenshots/syslog.png) | ![Syslog-Quelle öffnen](docs/screenshots/source-dialog.png) |
| ![Zeitstrahl mit Ausfall und markiertem Zeitfenster](docs/screenshots/timeline.png) | ![Zeitstrahl im hellen Farbschema](docs/screenshots/timeline-light.png) |
| ![Remote-Datei über SFTP](docs/screenshots/remote.png) | ![Remote-Dialog: Ordner-Browser und Host-Schlüssel](docs/screenshots/remote-dialog.png) |
| ![Windows-Ereignisse (Mock, aufgenommen unter macOS)](docs/screenshots/winevent.png) | ![Dialog „Windows-Ereignisse“ (Mock, aufgenommen unter macOS)](docs/screenshots/winevent-dialog.png) |
| ![Datenbanktabelle als Log (Mock-Daten)](docs/screenshots/database.png) | ![Datenbank-Dialog mit Tabelle und Vorschau (Mock-Daten)](docs/screenshots/database-dialog.png) |
| ![Tastenkürzel: suchen, aufnehmen, zurücksetzen](docs/screenshots/shortcuts.png) | ![KI-Steuerung in den Einstellungen](docs/screenshots/mcp-settings.png) |
| ![KI-Badge mit Aufrufverlauf](docs/screenshots/mcp-badge.png) | |

## Syslog sicher empfangen

Ein Syslog-Empfänger nimmt Daten aus dem Netz an. Log Commander hält das schmal und sichtbar:

- **Standardmäßig nur dieser Rechner:** `127.0.0.1`, Port 5514. Lauschen auf allen Schnittstellen (`0.0.0.0`, `::`) oder
  einer anderen Adresse verlangt ein ausdrückliches Häkchen im Dialog, der darauf hinweist, dass dann auch andere
  Rechner den Port erreichen. Ohne Absender-Filter wird alles angenommen, was eintrifft; der optionale Filter nimmt
  Adressen und Netze entgegen (`10.0.0.0/8`, `fd00::/8`). Ein Arbeitsstand startet nie eine Quelle, die über diesen
  Rechner hinaus lauscht.
- **Port 514** braucht Administrator- bzw. Root-Rechte; der Dialog weist darauf hin, und ein belegter Port wird mit
  seiner Nummer gemeldet. Stattdessen lässt sich der Sender (oder ein lokaler Weiterleiter wie rsyslog) auf 5514
  richten.
- **Firewall:** Lauschen auf `127.0.0.1` löst keine Rückfrage aus. Beim ersten Lauschen auf einer anderen Adresse fragt
  macOS „Eingehende Netzwerkverbindungen akzeptieren?“ (bei unsignierten Entwicklungs-Builds nach jedem Neubau erneut)
  und die Windows Defender Firewall nach den Netzwerktypen. Bei Ablehnung bleibt der Port nur von diesem Rechner aus
  erreichbar.
- **Der Absender-Filter ist keine Authentifizierung** für UDP: Absenderadressen lassen sich fälschen.
- **Begrenzt:** höchstens 64 KB je Meldung, 64 TCP-Verbindungen (8 je Absender; ruhige schließen nach 120 s, eine nach
  30 s nicht abgeschlossene Meldung beendet ihre Verbindung, am Limit macht die am längsten ruhige Platz), 8 Quellen
  zugleich, 32 MB in der Warteschlange vor der Platte; kommt die Platte nicht nach, werden Meldungen verworfen und
  gezählt, statt den Speicher zu füllen. Der Spool (eine Datei im Cache-Ordner der App) umfasst höchstens 2 GB je Quelle
  (Einstellungen), aufgeteilt in Dateien zu 256 MB; darüber wird die älteste Datei gelöscht und die Ansicht beginnt neu.
  Schließen des Tabs stoppt den Empfänger und löscht den Spool, außer „Spool behalten“ ist angehakt (dann wandert er
  nach `spool/kept/` im Cache-Ordner; die Einstellungen zeigen deren Größe und löschen sie). Spool-Ordner und -Dateien
  sind nur für den eigenen Benutzer lesbar (Unix).
- **Nichts wird zurückgesendet** (keine Antworten, keine Verstärkung), es werden keine Hostnamen aufgelöst, und der Text
  von Meldungen wird nie als Markup interpretiert.

Gemessen mit `cargo test --release --test syslog_integration -- --ignored --nocapture measure_`: 50 000 und 100 000
Meldungen pro Sekunde über UDP ohne Verlust, ein einzelner Sender mit 120 000 pro Sekunde ohne Verlust, rund 0,1 s vom
Empfang bis in den Index.

## Datenbanken sicher lesen

Eine Datenbank-Quelle führt eigenes SQL aus – oder das aus einem fremden Arbeitsstand – auf einem Server mit echten
Daten.

**Ein reines Lesekonto verwenden.** Log Commander sollte einen eigenen Datenbankbenutzer mit `SELECT` auf die
Log-Tabelle und sonst nichts erhalten: kein Superuser, kein `FILE`-Recht (MySQL), nicht in
`pg_write_server_files`/`pg_read_server_files` (PostgreSQL), kein `sysadmin` (SQL Server). Die folgenden Prüfungen sind
eine zweite Schutzschicht, kein Ersatz: Die Integrationstests zeigen, dass eine Nur-Lesen-*Transaktion* `SELECT … INTO
OUTFILE` (MySQL, MariaDB) oder `lo_export` (PostgreSQL) bei einem Konto mit diesen Rechten **nicht** stoppt – das
verhindern nur die Rechte des Kontos.

- **Ein einzelnes SELECT:** die Abfrage muss ein einzelnes `SELECT` (oder `WITH … SELECT`) sein. Schlüsselwörter, die
  schreiben oder auf dem Server wirken (`INSERT`, `UPDATE`, `DELETE`, `MERGE`, `INTO`, `OUTFILE`, `DUMPFILE`,
  `FOR UPDATE`, `DROP`, `EXEC`, `OPENROWSET`, `ATTACH`, `PRAGMA`, …), eine Liste von Funktionen mit Nebeneffekten
  (`LOAD_FILE`, `GET_LOCK`, `lo_export`, `pg_read_file`, `pg_terminate_backend`, `dblink_exec`, Advisory Locks,
  `set_config`, `xp_cmdshell`, …) sowie eine zweite Anweisung werden abgewiesen – auch versteckt hinter Kommentaren,
  Anführungszeichen oder Dialekt-Eigenheiten (MySQL `--1`, `x#`, Nicht-ASCII-Namen). Die App umhüllt die Abfrage als
  Unterabfrage und ergänzt Schlüsselbedingung, Sortierung und Stapelgrenze (daher kein `ORDER BY`/`LIMIT`).
- **Nur lesend auf dem Server:** PostgreSQL in einer Read-only-Sitzung und `BEGIN READ ONLY` je Abfrage, MySQL/MariaDB
  in einer Read-only-Sitzung und `START TRANSACTION READ ONLY`, SQL Server (keine Read-only-Sitzung für normale
  Datenbanken) in einer Transaktion, die stets zurückgerollt wird, SQLite nur lesend geöffnet mit einem Authorizer, der
  ausschließlich Lesen zulässt. Schreibvorgänge in Tabellen scheitern selbst über eine Funktion in der Abfrage.
- **Was bei einem privilegierten Konto bleibt:** Funktionen, die nicht auf der Liste stehen (Erweiterungen, `CLR`-Code,
  benutzerdefinierte Funktionen mit Nebeneffekten, Extended Procedures hinter Synonymen), Serverdateien, andere
  Sitzungen, Sperren. Daher die Empfehlung zum eigenen Lesekonto oben.
- **Grenzen:** 30 s je Abfrage (serverseitig wo möglich sowie in der App; eine abgebrochene Abfrage schließt die
  Verbindung – SQL Server brach sie im Test binnen 0,2 s ab), höchstens 10 000 Zeilen oder 32 MB je Stapel, 200 Spalten;
  Texte über 32 000 Zeichen und Zeilen über 256 KB werden gekürzt und markiert. Die Treiber lesen eine ganze Zeile in
  den Speicher, bevor die App sie kürzt.
- **TLS** ist standardmäßig eingeschaltet und prüft das Zertifikat (Systemzertifikate plus optionale CA-Datei). Das
  Abschalten der Prüfung oder von TLS zeigt eine Warnung im Dialog und in der Bestätigung beim Öffnen eines
  Arbeitsstands.
- **Passwörter** werden im Dialog abgefragt und bleiben nur im Speicher, solange die Quelle läuft. „Im Schlüsselbund
  merken“ legt sie im Schlüsselbund des Systems ab – nur wenn angehakt, erst nach erfolgreicher Anmeldung und gebunden
  an den TLS-Modus: ein mit Zertifikatsprüfung gespeichertes Passwort wird nie über eine Verbindung ohne diese gesendet.
  Sie landen nie in Einstellungen, Arbeitsständen, Logs oder Fehlermeldungen. Eine abgelehnte Anmeldung wird nicht
  erneut versucht.
- **Arbeitsstände** speichern Verbindung und Abfrage, nie ein Passwort und keine CA-Datei. Das Öffnen verbindet nie von
  selbst: Die Datenbank steht in der Bestätigung **samt ihrer Abfrage** ohne Häkchen, und ein Passwort wird im Dialog
  abgefragt.
- **Werte sind fremde Daten:** wie empfangenes Syslog escaped (eine Zeile je Datensatz, Steuerzeichen, Bidi-Zeichen und
  Zeilentrenner als `\uXXXX`), als Text dargestellt, nie als Markup.

## SSH-Anmeldungen und Host-Schlüssel

Remote-Dateien (SSH/SFTP) berühren Zugangsdaten und fremde Server. Log Commander bleibt dabei streng:

- **Host-Schlüssel:** geprüft gegen `~/.ssh/known_hosts` (nur gelesen, nie beschrieben) und die eigene Liste der App
  (`known_hosts` im Konfigurationsordner der App, nur für den eigenen Benutzer lesbar). Ein **unbekannter** Schlüssel
  wird mit Typ und SHA256-Fingerabdruck angezeigt (vergleichen, z. B. mit
  `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` auf dem Server); erst „Vertrauen und verbinden“ trägt genau diesen
  Schlüssel ein. Ein **geänderter** Schlüssel (oder ein Schlüssel anderen Typs als eingetragen) beendet die Verbindung –
  es gibt kein „trotzdem verbinden“. Den Server prüfen und die alte Zeile von Hand entfernen. Ein mit `@revoked`
  markierter Schlüssel, eine `@cert-authority`-Zeile für den Host (Host-Zertifikate werden nicht unterstützt), ein
  unlesbarer Eintrag oder eine nicht lesbare `known_hosts`-Datei beenden die Verbindung ebenfalls samt Begründung. Die
  App liest `known_hosts` wie OpenSSH (beliebige Leerzeichen, Host-Listen, Muster mit `*`/`?`/`!`, `[host]:port`,
  gehashte Hosts, Hostnamen unabhängig von Groß-/Kleinschreibung). Der Host-Schlüssel wird geprüft, bevor ein Passwort
  abgefragt wird, und erneut bei jedem Wiederverbinden.
- **Anmeldungen:** zuerst der SSH-Agent (`SSH_AUTH_SOCK`; unter Windows der OpenSSH-Agent, dann Pageant), eine
  Schlüsseldatei (bei Bedarf mit Abfrage der Passphrase) oder ein Passwort. Passwörter und Passphrasen werden im Dialog
  abgefragt und bleiben nur im Speicher, solange die Verbindung besteht (fürs Wiederverbinden). „Im Schlüsselbund
  merken“ speichert sie im System-Schlüsselbund (macOS-Schlüsselbund, Windows-Anmeldeinformationsverwaltung, Secret
  Service unter Linux) – nur wenn angehakt und erst nach erfolgreicher Anmeldung; „Gespeichertes vergessen“ entfernt
  sie. Sie werden nie in Einstellungen, Arbeitsstände, Logs oder Fehlermeldungen geschrieben. Eine abgelehnte Anmeldung
  wird nicht selbstständig wiederholt (keine gesperrten Konten). Beim Agent werden zuerst die Schlüssel der
  `IdentityFile`-Einträge des Hosts angeboten, höchstens sechs. (Die SSH-Bibliothek hält während der Anmeldung eine
  eigene Kopie eines Passworts, die nicht überschrieben wird; die Kopien der App werden gelöscht.)
- **Nur SFTP:** die App fordert das SFTP-Subsystem an und sonst nichts – keine Shell, keine Befehle, kein
  Port-Forwarding, kein Agent-Forwarding – und lehnt jeden Kanal ab, den ein Server in Gegenrichtung zu öffnen versucht.
- **`~/.ssh/config`:** `Host` (mit `*`, `?`, `!`), `HostName`, `User`, `Port`, `IdentityFile` und `Include` werden
  gelesen; `Match`-Blöcke werden übersprungen, `ProxyCommand`, `ProxyJump`, `LocalCommand` und `KnownHostsCommand` nie
  ausgeführt (ein Host mit Proxy wird als nicht unterstützt gemeldet).
- **Arbeitsstände und gespeicherte Verbindungen** halten Host, Benutzer, Port, Pfad, Anmeldeart und Start fest – nie ein
  Geheimnis (ein Arbeitsstand nicht einmal die Schlüsseldatei). Das Öffnen eines Arbeitsstands verbindet nie von selbst:
  eine Remote-Datei steht ohne Häkchen in der Bestätigung, und ein benötigter Host-Schlüssel oder ein Passwort wird im
  Dialog abgefragt.
- **Entfernte Inhalte sind fremde Daten:** jede Zeile wird dekodiert (UTF-8, UTF-16, Latin-1), ANSI-Farben werden
  entfernt und Steuerzeichen, Bidi-Zeichen sowie Zeilentrenner escaped (`\xNN`, `\u{XXXX}`), bevor sie den Spool
  erreicht; Zeilen über 1 MB werden gekürzt und markiert.

## KI-Steuerung (MCP)

Einstellungen → KI-Steuerung (MCP) → „Eine KI … darf Log Commander lesen und steuern“, dann die KI-App mit der in den
Einstellungen gezeigten Zeile verbinden, z. B. für Claude Code:

```bash
claude mcp add --scope user log-commander -- "/Applications/Log Commander.app/Contents/MacOS/log-commander-mcp"
```

Danach lassen sich Fragen stellen wie „Was ist in app.log in den letzten 30 Minuten schiefgelaufen?“, „Öffne einen Tab
mit allen Requests langsamer als 500 ms ohne Health-Checks“ oder „Beobachte das Log und sag mir Bescheid, wenn
OutOfMemory auftaucht“. 31 Tools in drei Stufen: Lesen (keine sichtbare Wirkung), Ansicht ändern (Filter-Tabs, Notizen
mit dem Präfix `KI: `, Lesezeichen – sichtbar und selbst rückgängig machbar) und Vorschläge (Dateien öffnen, exportieren,
ein neues Feld), die in einem Dialog auf Bestätigung warten. Es gibt kein Tool für Quellen, Passwörter, Einstellungen,
die Zwischenablage oder beliebige Dateien. Was die KI liest, geht an ihren Anbieter: sensible Tabs verbergen
(Statusleiste → KI), bekannte Geheimnisse werden maskiert. Einzelheiten, alle Tools und das Sicherheitsmodell:
[docs/de/mcp.md](docs/de/mcp.md).

## Installation

Pakete für jede Plattform baut der [Release-Workflow](.github/workflows/release.yml). Die macOS-App ist mit einer Apple
Developer ID signiert und von Apple notarisiert. Die Windows-Installer sind noch nicht signiert: SmartScreen → Weitere
Informationen → Trotzdem ausführen.

**Updates:** Hilfe → Nach Updates suchen… fragt GitHub nach dem neuesten Release und zeigt bei einer neueren Version
einen Link zur Release-Seite in der Statusleiste. Es wird nichts heruntergeladen oder installiert. Von selbst fragt die
App nur nach, wenn in den Einstellungen „Beim Start nach einer neueren Version suchen“ aktiviert ist (standardmäßig
aus, dann höchstens einmal täglich). Die Anfrage geht an `api.github.com` und überträgt nichts außer der App-Version.

## Bedienung

```bash
log-commander /var/log/app.log /var/log/other.log
```

Jedes Kürzel unten ist eine Aktion mit stabiler ID und lässt sich in der App ändern: **Hilfe → Tastenkürzel…**,
`Cmd/Ctrl+Shift+K` oder `?` für eine Übersicht (suchen, aufnehmen, entfernen, zurücksetzen; eigene Kürzel werden in den
Einstellungen gespeichert und erscheinen auch im nativen Menü). Die Tabelle enthält die Vorgaben und wird aus den
Keymaps (`src/app/core/actions/keymaps/*.json`) per `node scripts/keymap-table.mjs` erzeugt; `npm run check` schlägt
fehl, wenn sie veraltet ist. Einzelne Tasten wirken nur im Log, nicht in Textfeldern, Dialogen oder den Elementen unten.

| Taste | Aktion |
|---|---|
| `Cmd/Ctrl+O` | Datei öffnen |
| `Cmd/Ctrl+Shift+O` | Pfad zum Öffnen eintippen oder einfügen (`~` funktioniert) |
| `Cmd/Ctrl+Shift+L` | Quelle öffnen: Syslog über UDP/TCP empfangen, eine Datenbank-Abfrage (Art „Datenbank“) |
| `Cmd/Ctrl+Shift+H` | Remote-Datei über SSH/SFTP öffnen |
| `Cmd/Ctrl+Shift+M` | Dateien in einem Tab nach Zeit sortiert zusammenführen |
| `Cmd/Ctrl+Shift+E` | Auswahl, Ansicht oder Datei exportieren |
| – | Arbeitsstand öffnen (`.lcw`) |
| – | Arbeitsstand speichern: Dateien, Filter-Tabs, Lesezeichen, Notizen, Layout |
| `Cmd/Ctrl+,` | Einstellungen |
| `Cmd/Ctrl+W` | Tab schließen |
| `Ctrl+Tab` | Nächster Tab |
| `Ctrl+Shift+Tab` | Vorheriger Tab |
| `Cmd/Ctrl+Shift+T` | Ergebnis des Tabs als neuen Filter-Tab öffnen, um dort weiterzufiltern (`T` auf einem Filter im Baum) |
| `Cmd/Ctrl+B` | Seitenleiste ein- oder ausblenden |
| `Cmd/Ctrl+Shift+D` | Dashboard des Tabs oder zurück zum Log |
| `T` | Spalten oder Rohzeilen |
| `D` | Detail-Panel mit dem ganzen Eintrag (auch Doppelklick auf eine Zeile); darin scrollen die Pfeiltasten das Panel |
| `Z` | Zeitstrahl über dem Log ein- oder ausblenden |
| `Shift+F10`, `ContextMenu` | Spaltenmenü (einblenden, ausblenden, verschieben, Breite anpassen, zurücksetzen) |
| `Cmd/Ctrl+Alt+T` | Farbschema-Auswahl (Pfeiltasten probieren, `Enter` behält, `Esc` kehrt zurück) |
| `End`, `F` | Ans Ende gehen und folgen |
| `Space` | Folgen pausieren oder fortsetzen |
| `P` | Freeze: Einlesen der Datei dieses Tabs anhalten oder fortsetzen |
| `Home` | Zur ersten Zeile gehen |
| `PageUp` | Eine Seite hoch |
| `PageDown` | Eine Seite runter |
| `↑` | Mit Auswahl: vorheriger Eintrag (ein Stacktrace ist einer), in den sichtbaren Bereich gescrollt; ohne: eine Zeile hoch |
| `↓` | Mit Auswahl: nächster Eintrag; ohne: eine Zeile runter |
| `E` | Nächster Fehler (ERROR, FATAL) in der Ansicht; die Auswahl bleibt |
| `Shift+E` | Vorheriger Fehler |
| `W` | Nächste Warnung oder schwerer |
| `Shift+W` | Vorherige Warnung oder schwerer |
| `N` | Nächstes Lesezeichen |
| `Shift+N` | Vorheriges Lesezeichen |
| `Cmd/Ctrl+C` | Gewählte Zeilen kopieren (markierter Text kopiert sich selbst) |
| `Esc` | Markierten Text im Log aufheben, dann die Auswahl |
| `Shift+↑` | Auswahl um einen Eintrag nach oben erweitern (oder verkleinern) |
| `Shift+↓` | Auswahl um einen Eintrag nach unten erweitern (oder verkleinern) |
| `Enter` | Detail-Panel für die Auswahl (bleibt offen, wenn es schon offen ist) |
| `M` | Lesezeichen auf den gewählten Eintrag setzen oder wieder entfernen |
| `Shift+M` | Notiz zum gewählten Eintrag (schreiben, ändern, löschen) |
| `G` | Gewählte Zeile im Gesamtlog (Filter aufgehoben und gemerkt, auch der Filterbaum), nochmal: zurück zum Filter |
| `I` | Auf markierten Text filtern (Filterbaum); auch per Rechtsklick auf eine Zeile |
| `Shift+I` | Markierten Text ausschließen |
| `>` | Abschnitt ab dem gewählten Eintrag (Filterbaum) |
| `<` | Abschnitt bis zum gewählten Eintrag |
| `Cmd/Ctrl+F` | Suchen |
| `Enter` | Im Suchfeld: nächster Treffer |
| `Shift+Enter` | Im Suchfeld: vorheriger Treffer |
| `Esc` | Im Suchfeld: leeren |
| `Cmd/Ctrl+Shift+K` | Tastenkürzel: ansehen, aufnehmen, entfernen, zurücksetzen (auch Hilfe → Tastenkürzel…) |
| `?` | Tastenkürzel als Übersicht |
| – | Bei GitHub prüfen, ob eine neuere Version vorliegt (kein Standardkürzel; auch Hilfe → Nach Updates suchen…) |
| – | Verlauf der KI-Steuerung anzeigen (kein Standardkürzel) |
| – | KI trennen (kein Standardkürzel) |
| – | Vorderen Tab vor der KI verbergen oder wieder anzeigen (kein Standardkürzel) |

Tasten einzelner Bedienelemente sind fest und bleiben bei ihnen:

| Taste | Wo | Aktion |
|---|---|---|
| `←`, `→`, `Shift+←/→`, `Home`, `End`, `Enter`, `+`, `-`, `Esc` | Zeitstrahl | Cursor bewegen, Zeitfenster markieren, zu seiner Zeit springen, zoomen, Fenster aufheben |
| `↑`, `↓`, `Home`, `End` (`Shift`: größere Schritte), Doppelklick | Leisten zwischen Bereichen | Höhe des Detail-Panels, Breite der Seitenleiste (Standard) |
| `↑`, `↓`, `←`, `→`, `Home`, `End`, `Enter`, `Space`, `Delete` | Baum | Bewegen, Knoten öffnen und schließen; aktivieren; `Enter` auf „Aktiver Filter“ speichert ihn; Filter entfernen |
| `A`, `Shift+A`, `T`, `N`, `Alt+↑`, `Alt+↓` | Baum | Bedingung oder Gruppe hinzufügen, Filter als neuen Tab öffnen, negieren, unter Geschwistern verschieben |
| `←`, `→`, `Home`, `End`, `Enter` | Diagramm des Dashboards | Punkt wählen (Werte in der Legende), zur ersten Zeile springen |
| `Cmd/Ctrl+Enter` | SQL eines Panels, Notiz | Abfrage ausführen, Notiz speichern |
| `↑`, `↓`, `Enter`, `Esc` | Menüs, Dialoge | Auswählen, bestätigen, schließen |
| Klick, `Shift`+Klick | Log | Eintrag oder Bereich auswählen (ein offenes Detail-Panel folgt) |
| Klick | Overview Ruler | Zum nächsten markierten Eintrag ab dort, einem Lesezeichen, der Auswahl oder dieser Stelle springen |

## Entwicklung

Benötigt Node ≥ 22, Rust stable und die [Tauri-Voraussetzungen](https://tauri.app/start/prerequisites/).

```bash
npm install
```

```bash
npm run tauri:dev
```

(`cargo tauri dev` funktioniert ebenfalls, sobald `cargo install tauri-cli` ausgeführt wurde.) `npm run check` führt
alles außer dem Ende-zu-Ende-Test aus; `npm run e2e` startet die echte App mit einer echten Logdatei. Einzelheiten:
[CLAUDE.md](CLAUDE.md).

Mit Live-Daten ausprobieren:

```bash
npm run demo:log     # schreibt /tmp/app.log, mit Ctrl+C beenden
npm run demo:app     # in einem zweiten Terminal: die App mit dieser Datei
npm run demo:clean   # entfernt die Dateien danach wieder (macOS, Linux)
```

Für andere Daten dient `npm run gen-log -- /tmp/app.log` mit `--rate N`, `--format spring|python|json|nginx`,
`--rotate-every N`, `--truncate-every N`, `--lines N`, `--stack 0..1`. Beispieldateien liegen in [`samples/`](samples/).

## Leistung

Gemessen auf einem Apple-Silicon-Mac im Release-Build mit
`cargo test --release --test tail_integration -- --ignored --nocapture measure_` (500 MB, 5,1 Millionen Zeilen):

| | |
|---|---|
| Erste Zeilen | 25 ms |
| Vollständig indexiert | 2,2 s |
| Index im RAM | 78 MB |
| Level-Filter über alle Zeilen | 15 ms |
| Volltextsuche über alle Zeilen | 0,7 s |
| Filterbaum mit 1 / 5 / 20 Textbedingungen | 0,8 / 0,8 / 1,0 s |
| `get_lines`, 200 Zeilen an zufälliger Position | 43 µs |
| `get_overview` (800 px, 1000 Lesezeichen) | 0,3 ms |
| `find_level`, kein FATAL in 5,1 Millionen Zeilen | 0,13 ms |
| `get_timeline` (1000 Eimer) / `position_at_time` | 0,6 ms / 0,13 ms |
| `get_lines`, 5000 Zeilen mit 0 / 4 / 16 extrahierten Feldern (`extract_integration`) | 7,8 / 11,8 / 12,8 ms |
| Dashboard-Datenbank: Aufbau / Größe (nur Zahlen) / Fehler je Minute (`report_integration`) | 12,8 s / 226 MB / 1,0 s |
| Einlesen und Filtern mit 1 / 4 / 8 offenen Filter-Tabs (`views_integration`) | 2,2 / 3,6 / 4,6 s |
| Export aller Zeilen als Text / CSV mit 5 Spalten (`export_integration`) | 0,55 / 9,8 s |

Bei 10 000 Zeilen pro Sekunde war die Event-Loop der Oberfläche nie länger als 8 ms blockiert (Debug-Build, `npm run e2e`).

## Lizenz

[MIT](LICENSE) © Marc Kronberg
