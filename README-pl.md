<p align="center"><img src="src-tauri/icons/128x128@2x.png" width="128" alt=""></p>

<h1 align="center">Log Commander</h1>

<p align="center"><b>Szybka, kolorowa przeglądarka logów na żywo dla systemów macOS, Windows i Linux.</b><br>
Jak <code>tail -f</code> z interfejsem graficznym: miliony wierszy, natychmiastowe filtry, zero czekania.</p>

> [English](README.md) · [Deutsch](README-de.md) · [Français](README-fr.md) · [Español](README-es.md) · **[Polski](README-pl.md)** · [Русский](README-ru.md)

![Log Commander, motyw ciemny](docs/screenshots/dark.png)

## Funkcje

- **Śledzenie na żywo (live tail)** – nowe wiersze pojawiają się natychmiast. Wykrywa obcięcie pliku (`> app.log`), rotację (`app.log` → `app.log.1`) oraz sytuację, gdy plik znika i pojawia się ponownie. Nigdy nie blokuje procesu zapisującego.
- **Ogromne pliki** – backend w języku Rust przechowuje indeks, a nie sam tekst. 500 MB i 5 milionów wierszy: pierwsze wiersze po 25 ms, pełne indeksowanie w około 2 sekundy, 78 MB indeksu ([pomiary](#wydajność)).
- **Poziomy i kolory** – TRACE, DEBUG, INFO, WARN, ERROR, FATAL, wraz z plakietkami zliczającymi wiersze na żywo. Kliknięcie przełącza poziom, Alt+kliknięcie wyświetla tylko ten poziom, a dwukrotne kliknięcie pokazuje ten poziom i wyższe. Gotowe zestawy `WARN+` i `ERROR+`.
- **Ślady stosu pozostają w całości** – wiersze kontynuacji dziedziczą poziom swojego wpisu, a filtrowanie i zaznaczanie traktują cały wpis jako jedną całość.
- **Formaty** – rozpoznawane na podstawie pierwszych wierszy: Log4j/Logback/Spring Boot, Python `logging`, Serilog, syslog, logi błędów nginx/Apache, JSON Lines (w tym numeryczne poziomy Pino/Bunyan), logi dostępu Common/Combined, W3C/IIS, NLog, Java GC (unified logging), FIX, logfmt. Możesz dodać własne wyrażenie regularne z grupą `(?P<level>...)`.
- **Pola** – każdy wiersz jest dzielony na pola takie jak czas, wątek, poziom, logger i komunikat bez konieczności definiowania formatu. Klucze JSON i logfmt oraz tagi FIX stają się polami; nieznany format jest wnioskowany automatycznie (separatory lub znacznik czasu, poziom, `[thread]`, `logger:`), w przeciwnym razie wiersz pozostaje jednym komunikatem. Podpowiedź profilu pokazuje stopień dopasowania formatu („Log4j · 97 %”); własne profile obsługują układy (wyrażenia regularne z nazwanymi grupami) z podglądem na żywo.
- **Kolumny** – rozpoznany format jest wyświetlany jako tabela z nagłówkiem: jedna kolumna na pole, a ślady stosu rozciągają się na pełną szerokość. Przeciągnij krawędź kolumny, aby zmienić jej szerokość (dwukrotne kliknięcie dopasowuje ją do widocznych wierszy), przeciągnij nagłówek, aby zmienić kolejność; kliknięcie prawym przyciskiem myszy na nagłówku lub `Shift+F10` otwiera menu pokazywania, ukrywania, przesuwania, zmiany rozmiaru lub resetowania kolumn. Układ jest zapamiętywany osobno dla każdego formatu. Klawisz `T` lub przełącznik na pasku narzędzi przywraca widok surowych wierszy. Brak sortowania: widok zachowuje kolejność z pliku.
- **Pola wyodrębniane z komunikatu** – pomiary w tekście, takie jak `cpu=72.3% mem=1.2GB took 340ms`, stają się osobnymi kolumnami bez modyfikowania pliku. Przy otwieraniu aplikacja analizuje do 2000 wpisów rozłożonych równomiernie w pliku i proponuje znalezione pola na pasku stanu („Wykryto 3 pola”, raz na format, nigdy jako natrętne okno dialogowe); identyfikatory, znaczniki czasu i wartości stałe są pomijane. Okno „ƒ Pola” wyświetla propozycje wraz z przykładami i udziałem procentowym (z możliwością zmiany nazwy i typu), reguły bieżącego formatu (edycja, usuwanie) oraz pozwala utworzyć regułę z zaznaczonego tekstu: prawy przycisk myszy → „Kolumna z zaznaczenia…” lub wpisanie wartości – podgląd pokazuje trafienia w załadowanych wierszach. Obsługiwane typy to tekst, liczba, procent, czas trwania i rozmiar; jednostki są przeliczane, więc warunek `took > 500 ms` w drzewie filtrów znajdzie również `1.2s`. Reguły to wyrażenia regularne z jedną grupą przechwytującą, zapisywane per format w ustawieniach i natychmiast obowiązujące dla każdego pliku w tym formacie. Maksymalnie 32 na format.
- **Panel szczegółów** – cały wpis zaznaczonego wiersza pod widokiem logu: wiersz nagłówkowy i ślad stosu, bez ucinania na krawędzi ekranu i niezależnie od tego, co ukrywa filtr. Osadzony JSON lub XML jest formatowany z wcięciami i kolorowany przez własny tokenizer, dzięki czemu 64-bitowe identyfikatory zachowują dokładność, a fragmenty również działają. Kliknij dwukrotnie wiersz (lub naciśnij `D`, albo `Enter` przy zaznaczeniu), aby otworzyć panel; klikaj inne wiersze lub przechodź strzałkami `↑`/`↓` (całe wpisy, `Shift` rozszerza zaznaczenie), aby przeglądać; przeciągnięcie po wierszu zaznacza tekst. Przeciągnij belkę nad panelem lub użyj na niej strzałek, aby zmienić jego wysokość.
- **Panel boczny** – po lewej stronie logu: drzewo otwartych plików (stan, nowe błędy, zamrożenie), aktywny filtr każdego pliku (usuń element przyciskiem `×`) oraz filtry zapisane pod nazwą (kliknięcie stosuje filtr do aktywnej karty). Poniżej znajduje się tabela statystyk z liczbą wierszy na poziom dla całego pliku i bieżącego widoku; kliknij poziom, aby pokazać tylko jego wiersze, lub Alt+kliknij, aby go włączyć albo wyłączyć. Szerokość panelu i podział między drzewem a statystykami można przeciągać; `Cmd/Ctrl+B` lub przycisk na pasku narzędzi pokazuje i ukrywa panel, a przy szerokości okna poniżej 900 px panel chowa się automatycznie.
- **Łączenie plików** – kilka logów (od 2 do 16) w jednej karcie, z wpisami posortowanymi według znacznika czasu, dzięki czemu czyta się je jak log jednego procesu. Każdy wiersz pokazuje swój plik jako krótką nazwę i kolorowy pasek na marginesie; plakietki na pasku narzędzi (oraz węzły w panelu bocznym) filtrują według pliku. Nowe wiersze napływają na żywo, wstrzymywane maksymalnie przez 1 s, aby pliki mogły się wyrównać; wpis, który dotrze później, jest dopisywany na końcu i zliczany („N opóźnionych · Posortuj ponownie”). Otwórz funkcję skrótem `Cmd/Ctrl+Shift+M`, przyciskiem na pasku kart lub z menu: zaznacz otwarte karty albo wybierz pliki – profil każdego pliku jest proponowany automatycznie z możliwością zmiany, a okno pokazuje jego pierwszy i ostatni znacznik czasu.
- **Pasek przeglądu** – wąski pasek po prawej stronie logu pokazuje, gdzie w bieżącym widoku znajdują się błędy (czerwony), wpisy FATAL i ostrzeżenia, widoczną część jako pasmo, zakładki jako flagi oraz zaznaczony wiersz jako trójkąt. FATAL i ERROR dzielą lewy tor, a ostrzeżenia mają prawy; im dłuższy słupek, tym większe zagęszczenie danego poziomu w tym miejscu (podpowiedź pokazuje udział), dzięki czemu gęsty log nie zamienia się w jednolity blok koloru, a pojedynczy błąd wśród milionów wierszy nadal pozostaje widocznym znacznikiem o wysokości 3 px. Kliknij znacznik, aby przejść do najbliższego wpisu od tego miejsca, lub w dowolne inne miejsce, aby tam przewinąć; zaznaczenie pozostaje bez zmian. Strzałka u dołu przechodzi na koniec i włącza śledzenie. Klawisze `E`/`W` przeskakują do następnego błędu lub ostrzeżenia, `M` stawia zakładkę na zaznaczonym wpisie (flaga na marginesie, zachowywana do czasu ponownego rozpoczęcia pliku), a `N` przechodzi do następnej zakładki. Pasek można wyłączyć w ustawieniach.
- **Oś czasu** – pasek o wysokości 56 px nad logiem pokazuje wpisy z całego pliku rozłożone w *czasie*, ułożone warstwowo według poziomu (pozostałe na szaro, a na wierzchu WARN, ERROR i FATAL), dzięki czemu od razu widać skoki obciążenia, serie błędów i przestoje. Przestój (brak wpisów przez dziesięciokrotność typowego odstępu) jest zakreskowany, a jego podpowiedź informuje „brak wpisów 10:04–10:51”; pasmo zaznacza aktualnie widoczny fragment logu. Kliknięcie przenosi do wybranego czasu (zaznaczenie pozostaje, śledzenie się zatrzymuje), przeciągnięcie zaznacza przedział czasowy z opcjami „Jako filtr” (warunek czasowy w drzewie filtrów karty) lub „Powiększ”; kółko myszy przybliża, a „Cały plik” przywraca pełny widok. Klawiatura: strzałki przesuwają kursor (`Shift`: zaznacza przedział), `Enter` przeskakuje, `+`/`-` zmieniają powiększenie. Oś rozciąga się od 1. do 99. percentyla (z marginesem), więc przypadkowy znacznik z 1970 roku jej nie spłaszcza; wpisy spoza zakresu są zliczane przy krawędziach. Liczniki pochodzą z bieżącego podsumowania co 256 wierszy i są przybliżone (≈). Oś pokazuje wszystkie wiersze pliku, również w przefiltrowanej karcie. Pliki bez znaczników czasu wyświetlają zamiast niej jednowierszową informację. Klawisz `Z`, przycisk na pasku narzędzi („Czas”) lub ustawienia pozwalają ją wyłączyć.
- **Z filtra do całego logu** – `G` (lub „W całym logu” na pasku narzędzi i w panelu szczegółów) pokazuje zaznaczony wiersz przefiltrowanego widoku w całym logu, zachowując wyszukiwanie jako podświetlenie; ponowne naciśnięcie `G` (lub „Wróć do filtra”) przywraca filtr w tym samym wierszu. Ręczna zmiana filtra anuluje powrót.
- **Drzewo filtrów** – warunki w panelu bocznym, zagnieżdżone w grupach łączonych operatorami AND lub OR (spójnik widnieje między wierszami): tekst lub wyrażenie regularne, poziomy, pole nagłówka (`=`, zawiera, regex, `>`, `<`, pomiędzy; liczby są porównywane numerycznie), przedział czasu, sekcja między znacznikiem początku i końca, numery wierszy. Każdy warunek można zanegować, wyłączyć polem wyboru, przesunąć skrótem `Alt+↑/↓` lub przeciągnąć. Warunki dotyczą całego wpisu: identyfikator żądania w nagłówku i „Timeout” w jego śladzie stosu pasują razem. Szybkie metody: zaznacz tekst w wierszu i naciśnij `I` (`Shift+I` go wyklucza) lub kliknij prawym przyciskiem „Filtruj według…”, w widoku kolumn „Filtruj według Thread = …”, „Sekcja od tego miejsca”/„do tego miejsca” (`>`/`<`) dla zaznaczenia. Błędy (niepoprawny regex, nierozpoznany czas) wyświetlają się przy danym warunku. Plakietki poziomów i wyszukiwanie pozostają nadrzędnie połączone operatorem AND; zapisane filtry zachowują całe drzewo. Maksymalnie 64 warunki.
- **Karty filtrów (drill-down)** – filtr otwarty jako osobna karta wyświetla wynik karty nadrzędnej i pozwala filtrować dalej, krok po kroku: „app.log › ERROR › OrderService › 4711”. Każdy krok pozostaje otwarty jako karta na prawo od rodzica, więc można wracać i pracować równolegle; zmiana filtra wyżej aktualizuje na żywo wszystkie karty podrzędne. Otwórz taką kartę przyciskiem „⧉ Jako kartę” na pasku narzędzi, skrótem `Cmd/Ctrl+Shift+T`, przyciskiem „⧉ Karta” (lub `T`) przy filtrze w drzewie panelu bocznego, prawym przyciskiem „Filtruj w nowej karcie…” na wierszu albo komórce, lub klikając słupek wykresu bez osi czasu na pulpicie. Zamknięcie karty pozostawia karty podrzędne bez zmian. Wszystkie karty jednego pliku współdzielą jeden indeks, jedno śledzenie i stan zamrożenia; zakładki należą do pliku. Drzewo pokazuje karty pod ich plikiem, a tytuł karty prezentuje cały łańcuch. Maksymalnie 8 kart na plik.
- **Pulpit** – wykresy w czasie oparte na zapytaniach SQL: błędy na minutę, wskaźnik błędów, pomiar taki jak `took` na minutę (średnia i maksimum), wpisy na plik w połączeniu logów. Skrót `Cmd/Ctrl+Shift+D` lub przycisk „▥ Pulpit” nakłada go na kartę, podczas gdy log działa dalej w tle. Przy pierwszym użyciu w tle budowana jest niewielka baza SQLite na podstawie indeksu – jeden wiersz na wpis (ślady stosu liczą się raz) z kolumnami `line`, `ts`, `level`, `source` oraz wartościami liczbowymi formatu i wyodrębnionych pól, nigdy z tekstem komunikatu; baza nadąża za śledzeniem co 5 s, gdy pulpit jest widoczny, i jest usuwana wraz z kartą. Panele startują z gotowych szablonów i udostępniają swoje zapytanie SQL do edycji: wykres liniowy, warstwowy, słupkowy, słupkowy skumulowany, kołowy, tabela, pojedyncza wartość – ułożone w siatce. Funkcja `bucket(ts, '1m')` grupuje po minucie (`'30s'`, `'1h'`, `'1d'` …). Kliknij punkt lub słupek (albo wybierz go klawiszami `←`/`→` i `Enter`), aby przejść do pierwszego wiersza tej minuty, wiersz tabeli z kolumną `line` – do tego wiersza, a słupek bez osi czasu (`GROUP BY logger`) – do nowej karty filtra dla tej wartości. Zapytania działają wyłącznie w trybie tylko do odczytu: jedno polecenie, bez `ATTACH`, bez `PRAGMA`, bez rozszerzeń, maksymalnie 10 000 wierszy i 10 s. Pulpity są zapisywane osobno dla każdego formatu.
- **Eksport** – zaznaczenie, bieżący widok lub cały plik jako tekst, CSV albo JSON Lines (`Cmd/Ctrl+Shift+E`, „⤓ Eksportuj” lub Plik → Eksportuj…): wybierz zakres, format oraz (dla CSV/JSON Lines) kolumny, a następnie miejsce zapisu. Backend zapisuje dane bezpośrednio do pliku w tle, więc gigabajty nie stanowią problemu (500 MB tekstu w około pół sekundy); postęp i przycisk „Anuluj” widnieją na pasku stanu, a anulowany eksport nie pozostawia śmieci na dysku. Zakres końcowy jest ustalany w chwili startu, więc rosnący plik nie wydłuża eksportu w nieskończoność. Format CSV ujmuje każde pole w cudzysłowy i poprzedza znakiem `'` komórki, które arkusz kalkulacyjny wykonałby jako formułę (`=`, `+`, `-`, `@`); zapis do aktualnie otwartego pliku logu jest zablokowany.
- **Notatki** – `Shift+M` (lub prawy przycisk myszy → „Notatka…”) dodaje krótką notatkę do wpisu: ołówek na marginesie, romb na pasku przeglądu, treść w panelu szczegółów. Podobnie jak zakładki, notatki należą do pliku.
- **Obszar roboczy** – „❖ Zapisz…” na pasku kart lub Plik → Zapisz obszar roboczy… zapisuje plik `.lcw` (JSON): otwarte pliki i połączenia, każdą kartę wraz z filtrem, drzewem filtrów i łańcuchem, tryb pulpitu, pozycję i zaznaczenie, zakładki i notatki, tryb kolumn i układy, panel szczegółów, panel boczny, oś czasu i pasek przeglądu. Otwórz go z ekranu startowego, przez Plik → Otwórz obszar roboczy…, z listy ostatnich plików (oznaczonej ❖) lub jak każdy inny plik. Ścieżki są zapisywane zarówno jako bezwzględne, jak i względne wobec pliku `.lcw`, dzięki czemu katalog z obszarem roboczym i logami można przenosić lub udostępniać; brakujące pliki można wskazać lub pominąć. Zakładki i notatki są zakotwiczone przez numer wiersza, przesunięcie bajtowe i skrót (hash) wiersza, dzięki czemu odnajdują się nawet po wstawieniu wcześniejszych wierszy; nieodnalezione elementy są wylistowane i zachowane. Obszar roboczy otrzymany od innej osoby jest walidowany pole po polu i nigdy niczego nie uruchamia; pulpity nie wchodzą w jego skład.
- **Odbiornik syslog** – „Źródło…” na pasku kart, na ekranie startowym, Plik → Otwórz źródło… lub `Cmd/Ctrl+Shift+L`: odbieraj syslog po UDP (RFC 3164 i 5424) oraz TCP (RFC 6587: zliczanie oktetów i rozdzielanie znakami nowej linii; bez TLS) i przeglądaj go jak zwykły plik ze wszystkimi jego funkcjami (filtry, wyszukiwanie, zamrożenie, kolumny, oś czasu, pulpit, eksport, łączenie z plikiem logu według czasu). Każdy komunikat staje się jednym wierszem: czas odbioru, nadawca i odebrana treść; treść jest eskejpowana, aby pozostała jednym jednoznacznym wierszem (`\\` dla ukośnika wstecznego, `\n`, `\r`, `\xNN` dla znaków sterujących i uszkodzonych bajtów, `\u{XXXX}` dla znaków sterujących C1, znaczników kierunku tekstu i separatorów wiersza/akapitu); komunikaty powyżej 64 KB są przycinane i oznaczane. Priorytet wyznacza poziom. Karta pokazuje „⇣ Syslog :5514”, pasek stanu wyświetla stan i liczniki (odebrane, odrzucone, przycięte, odmówione), ścieżkę bufora plikowego (spool) w podpowiedzi oraz opcje „Zachowaj spool” i „Zapisz jako…”. Zamrożenie wstrzymuje widok, podczas gdy odbiór trwa nadal. Źródła są zapamiętywane (bez haseł i sekretów) i zapisywane w obszarach roboczych. Zobacz [bezpieczeństwo](#bezpieczny-odbiór-syslogu) poniżej.
- **Pliki zdalne przez SSH/SFTP** – „Zdalny…” na pasku kart, na ekranie startowym, „Otwórz źródło” → Plik zdalny, Plik → Otwórz plik zdalny… lub `Cmd/Ctrl+Shift+H`: śledź plik logu na serwerze Linux na żywo bez ręcznego pobierania. Host (podpowiadane są hosty z `~/.ssh/config` wraz z użytkownikiem i portem), użytkownik, port, uwierzytelnianie (agent SSH, plik klucza z hasłem, hasło), ścieżka z przeglądarką katalogów, punkt startowy (domyślnie „ostatnie 50 MB” lub cały plik) oraz częstotliwość sprawdzania (500 ms). Plik jest odpytywany przez SFTP do bufora plikowego (spool) podobnie jak syslog, więc działają wszystkie funkcje zwykłego pliku (filtry, wyszukiwanie, zamrożenie, kolumny, oś czasu, pulpit, eksport, łączenie z lokalnymi plikami według czasu). Rozpoznawana jest rotacja (stary plik jest najpierw doczytywany do końca) i obcięcie pliku na serwerze; zerwane połączenie jest ponawiane po 1, 2, 4 … 60 s i wznawia pracę od miejsca przerwania, a wczytane wiersze pozostają w widoku. Wiele plików z jednego serwera współdzieli jedno połączenie. Karta pokazuje „⇅ host:/var/log/app.log”, a pasek stanu – połączenie, liczbę wierszy, bajtów i opóźnienie. Zobacz [Logowanie SSH i klucze hostów](#logowanie-ssh-i-klucze-hostów).
- **Dzienniki zdarzeń systemu Windows** (tylko w systemie Windows; niewidoczne na macOS i Linux) – „Otwórz źródło” → Zdarzenia systemu Windows: Application, System, Security lub dowolny inny kanał (lista kanałów komputera z filtrowaniem) z komputera lokalnego lub zdalnego – na żywo, zamiast powolnego Podglądu zdarzeń. Najpierw pobierane są zdarzenia z wybranego okresu (domyślnie 24 godziny, od 1 godz. po wszystkie), a następnie uruchamiana jest subskrypcja nowych wpisów; po zerwaniu połączenia odbiór wznawia się od zakładki bez luk i duplikatów (wyczyszczenie dziennika w międzyczasie jest zliczane jako luka). Każde zdarzenie staje się jednym wierszem JSON (`timestamp`, `level`, `provider`, `eventId`, `message`, `channel`, `computer`, `task`, `user`, `recordId`, opcjonalnie pełny `xml` dla panelu szczegółów), więc filtry, wyszukiwanie, kolumny, oś czasu, pulpit i eksport działają tak samo jak dla każdego logu JSON. Poziomy: Critical → FATAL, Error i inspekcja niepowodzeń → ERROR, Warning → WARN, Information i inspekcja powodzeń → INFO, Verbose → DEBUG. Domyślne kolumny to czas, poziom, dostawca, ID zdarzenia i komunikat; prawy przycisk myszy → „To samo ID zdarzenia” filtruje po identyfikatorze. Wiele kanałów otwiera wiele kart z opcją połączenia według czasu. Kanał „Security” wymaga uprawnień administratora lub przynależności do grupy *Event Log Readers*; aplikacja nigdy nie prosi o podniesienie uprawnień i po prostu o tym informuje. Zdalny komputer jest odczytywany za pomocą zalogowanej tożsamości Windows albo użytkownika i hasła (hasło wyłącznie na to połączenie lub w Menedżerze poświadczeń systemu Windows po zaznaczeniu opcji; nigdy w ustawieniach, obszarach roboczych ani logach; obszar roboczy nigdy nie łączy się samoczynnie). Zdalny odczyt wymaga reguły zapory „Remote Event Log Management” (Zdalne zarządzanie dziennikiem zdarzeń) na tamtym komputerze.
- **Logi z baz danych** – „Otwórz źródło” → Baza danych: zapytanie `SELECT` na PostgreSQL, MySQL/MariaDB, SQL Server lub pliku SQLite – na żywo. Przycisk „Wybierz tabelę” generuje zapytanie dla tabeli, a „Podgląd” pokazuje pierwsze 20 wierszy w takiej postaci, w jakiej napłyną. Wiersze są pobierane w kolejności *kolumny klucza* (ID lub czas), w partiach do 10 000 wierszy, zaczynając od ostatnich N wierszy (domyślnie 1000) lub wszystkich; następnie co 2 s (od 0,5 s do 1 godz.) pobierane są nowe (`key >= last`). Wiersze o tym samym kluczu (identyczne znaczniki czasu) nie giną ani się nie dublują – wcześniej wyświetlone są zapamiętywane. Każdy wiersz staje się jednym wierszem JSON – kolumna czasu jako `timestamp`, kolumna poziomu jako `level`, a potem pozostałe kolumny – dzięki czemu kolumny, filtry, oś czasu, pulpit i eksport działają jak dla dowolnego logu JSON; czasy w ISO 8601, liczby jako liczby, a dane binarne jako „(binarne, N bajtów)”. Karta nosi nazwę `db:schema.table`, a pasek stanu pokazuje liczbę wierszy oraz ostatnie zapytanie i czas jego wykonania. Po zerwaniu połączenia aplikacja łączy się ponownie (1 … 60 s) i kontynuuje od ostatniego klucza; odrzucone logowanie zatrzymuje próby. Zobacz [Bezpieczny odczyt baz danych](#bezpieczny-odczyt-baz-danych).
- **Sterowanie przez AI (MCP)** – asystent AI (Claude Code, Claude Desktop, Cursor…) może odczytywać i obsługiwać działającą aplikację za pomocą protokołu Model Context Protocol: widzi otwarte karty, filtry i zaznaczenie oraz korzysta z silników aplikacji zamiast czytać całe pliki – zliczeń poziomów, osi czasu z przestojami, `find_level`, wyszukiwania, drzewa filtrów oraz zapytań SQL na nagłówkach wpisów. Wyniki pokazuje bezpośrednio w oknie (karta filtra „app.log › …”, notatka, zakładka, przewinięcie wiersza do widoku) i może czekać na nowe wiersze („powiedz mi, gdy pojawi się OutOfMemory”). Swoje możliwości zna z instrukcji, opisów narzędzi oraz narzędzia `help` obejmującego pojęcia, składnię filtrów, SQL, gotowe scenariusze i limity. Domyślnie wyłączone (gdy wyłączone, żaden port nie jest otwarty); otwieranie plików i eksport wymagają potwierdzenia w oknie dialogowym; karty można ukryć przed AI; znane sekrety są maskowane. Ustawienia → Sterowanie przez AI podają gotowe polecenie `claude mcp add`. Zobacz [Sterowanie przez AI](#sterowanie-przez-ai-mcp) oraz [docs/pl/mcp.md](docs/pl/mcp.md).
- **Udostępnianie** – prawy przycisk myszy → „Kopiuj jako Markdown” lub „Kopiuj jako Jira”: plik, numery wierszy, przedział czasu i filtr jako nagłówek, zaznaczone wiersze jako blok kodu, notatki jako lista – do 64 KB (dla większych fragmentów służy eksport).
- **Wyszukiwanie** – filtrowanie lub podświetlanie, wyrażenia regularne, rozróżnianie wielkości liter, przeskakiwanie między trafieniami.
- **Śledzenie (Follow)** – trzyma się końca pliku, dopóki tam jesteś; przewiń w górę, a śledzenie się wstrzyma i zacznie zliczać nowe wiersze.
- **Zamrożenie (Freeze)** – zatrzymuje kartę, aby czytać w spokoju: wiersze, liczniki i pozycja nie zmieniają się, podczas gdy filtry i wyszukiwanie nadal działają. Wznowienie doczytuje wszystko, co zostało zapisane w międzyczasie.
- **Wygoda** – karty z czerwoną kropką sygnalizującą nowe błędy w tle, przeciąganie i upuszczanie (drag & drop), obsługa wiersza poleceń, ostatnie pliki, kopiowanie całych wpisów, konfigurowalne kolory poziomów.
- **Motywy kolorystyczne** – 17 motywów w galerii z podglądem na żywo („◐” na pasku narzędzi, Widok → Motyw kolorystyczny… lub `Cmd/Ctrl+Alt+T`): ciemny i jasny oraz One Dark, One Dark Vivid, True Dark, True Black, True Light, Matrix, Amber, Solarized Light, Mystico – C64, Crimson i pięć motywów Rainglow. Strzałki od razu pokazują podgląd motywu, `Enter` go zatwierdza, `Esc` cofa wybór; „Zgodnie z systemem” pozwala wybrać osobny motyw jasny i ciemny. Każdy motyw spełnia wymagania WCAG AA, a ramka okna dostosowuje się do niego. Zobacz [docs/pl/themes.md](docs/pl/themes.md).
- **Kodowania znaków** – UTF-8, UTF-16 rozpoznawane po BOM, detekcja Latin-1; nieprawidłowe bajty nigdy nie przerywają odczytu. Sekwencje kolorów ANSI w logach są usuwane.
- **Pełna lokalizacja w 6 językach** – angielski, niemiecki, francuski, hiszpański, polski i rosyjski (wraz z automatycznym wykrywaniem języka systemu) w interfejsie, natywnych menu, dokumentacji i na stronie internetowej.

| | |
|---|---|
| ![Wyszukiwanie](docs/screenshots/search.png) | ![Motyw jasny](docs/screenshots/light.png) |
| ![Panel szczegółów](docs/screenshots/detail.png) | ![Panel boczny](docs/screenshots/sidebar.png) |
| ![Połączone pliki](docs/screenshots/merge.png) | ![Okno łączenia plików](docs/screenshots/merge-dialog.png) |
| ![Drzewo filtrów](docs/screenshots/filter-tree.png) | ![Wąskie okno](docs/screenshots/narrow.png) |
| ![Okno pól](docs/screenshots/fields.png) | ![Wyodrębnione kolumny](docs/screenshots/extracted.png) |
| ![Pulpit](docs/screenshots/dashboard.png) | ![Pulpit z SQL i schematem](docs/screenshots/dashboard-sql.png) |
| ![Pasek przeglądu w gęstym logu](docs/screenshots/ruler-dense.png) | ![To samo w motywie jasnym](docs/screenshots/ruler-dense-light.png) |
| ![Karty filtrów: łańcuch filtrów](docs/screenshots/drilldown.png) | ![Selektor motywów kolorystycznych](docs/screenshots/scheme-picker.png) |
| ![Motyw One Dark](docs/screenshots/schemes/one-dark.png) | ![Motyw Solarized Light](docs/screenshots/schemes/solarized-light.png) |
| ![Motyw Matrix](docs/screenshots/schemes/matrix.png) | ![Motyw Mystico – C64](docs/screenshots/schemes/mystico-c64.png) |
| ![Odebrany syslog](docs/screenshots/syslog.png) | ![Otwieranie źródła syslog](docs/screenshots/source-dialog.png) |
| ![Oś czasu z przestojem i zaznaczonym przedziałem](docs/screenshots/timeline.png) | ![Oś czasu w motywie jasnym](docs/screenshots/timeline-light.png) |
| ![Plik zdalny przez SFTP](docs/screenshots/remote.png) | ![Okno pliku zdalnego: przeglądarka i klucz hosta](docs/screenshots/remote-dialog.png) |
| ![Zdarzenia systemu Windows (makieta, zrzut z macOS)](docs/screenshots/winevent.png) | ![Okno zdarzeń systemu Windows (makieta, zrzut z macOS)](docs/screenshots/winevent-dialog.png) |
| ![Tabela bazodanowa jako log (dane testowe)](docs/screenshots/database.png) | ![Okno bazy danych z tabelą i podglądem (dane testowe)](docs/screenshots/database-dialog.png) |
| ![Skróty klawiszowe: szukanie, nagrywanie, reset](docs/screenshots/shortcuts.png) | ![Sterowanie przez AI w ustawieniach](docs/screenshots/mcp-settings.png) |
| ![Plakietka AI z historią wywołań](docs/screenshots/mcp-badge.png) | |

## Bezpieczny odbiór syslogu

Odbiornik syslog przyjmuje dane z sieci. Log Commander utrzymuje jego działanie w ścisłych, przejrzystych granicach:

- **Domyślnie tylko ten komputer:** `127.0.0.1`, port 5514. Nasłuchiwanie na wszystkich interfejsach (`0.0.0.0`, `::`) lub innym adresie wymaga jawnego zaznaczenia opcji w oknie dialogowym, które ostrzega, że inne komputery będą miały dostęp do tego portu. Bez filtra nadawców akceptowane jest wszystko, co dotrze do portu; opcjonalny filtr przyjmuje adresy i sieci (`10.0.0.0/8`, `fd00::/8`). Obszar roboczy nigdy nie uruchamia źródła nasłuchującego poza tym komputerem.
- **Port 514** wymaga uprawnień administratora lub roota; okno dialogowe informuje o tym, a zajęty port jest zgłaszany wraz z numerem. Zamiast tego skieruj nadawcę (lub lokalny przekierownik taki jak rsyslog) na port 5514.
- **Zapora sieciowa:** nasłuchiwanie na `127.0.0.1` o nic nie pyta. Przy pierwszym nasłuchu na innym adresie macOS zapyta „Czy zezwolić na przychodzące połączenia sieciowe?” (dla niepodpisanej wersji deweloperskiej ponownie po każdej przebudowie), a Zapora Windows Defender zapyta o typy sieci. Odmowa pozostawia port dostępny wyłącznie z tego komputera.
- **Filtr nadawców nie jest uwierzytelnianiem** dla UDP: adresy nadawców mogą być sfałszowane.
- **Ograniczenia zasobów:** maksymalnie 64 KB na komunikat, 64 połączenia TCP (8 na nadawcę; bezczynne zamykają się po 120 s, komunikat nieukończony w ciągu 30 s zamyka połączenie, a po osiągnięciu limitu miejsce zwalnia najdłużej bezczynne), 8 źródeł jednocześnie, 32 MB kolejki oczekującej na zapis na dysk; gdy dysk nie nadąża, komunikaty są odrzucane i zliczane zamiast zapełniać pamięć. Bufor plikowy (spool w katalogu pamięci podręcznej aplikacji) ma maksymalnie 2 GB na źródło (konfigurowalne w ustawieniach), podzielone na pliki po 256 MB; po przekroczeniu limitu najstarszy plik jest usuwany, a widok startuje od nowa. Zamknięcie karty zatrzymuje odbiornik i usuwa spool, chyba że zaznaczono „Zachowaj spool” (wtedy trafia on do `spool/kept/` w katalogu cache; ustawienia pokazują ich rozmiar i pozwalają je usunąć). Katalogi i pliki spoola są czytelne wyłącznie dla Twojego użytkownika (Unix).
- **Nic nie jest odsyłane** (brak odpowiedzi, brak amplifikacji), nazwy hostów nie są rozwiązywane, a treść komunikatów nigdy nie jest interpretowana jako znaczniki.

Zmierzone poleceniem `cargo test --release --test syslog_integration -- --ignored --nocapture measure_`: 50 000 i 100 000 komunikatów na sekundę przez UDP bez strat, pojedynczy nadawca wysyłający 120 000 na sekundę bez strat, około 0,1 s od odbioru do indeksu.

## Bezpieczny odczyt baz danych

Źródło bazodanowe wykonuje zapytanie SQL napisane przez Ciebie – lub z przesłanego przez kogoś obszaru roboczego – na serwerze z prawdziwymi danymi.

**Używaj konta bazodanowego tylko do odczytu.** Utwórz dla Log Commandera osobnego użytkownika wyłącznie z uprawnieniem `SELECT` na tabeli logów i niczym więcej: bez uprawnień superużytkownika, bez przywileju `FILE` (MySQL), poza rolami `pg_write_server_files`/`pg_read_server_files` (PostgreSQL), bez `sysadmin` (SQL Server). Poniższe mechanizmy ochronne stanowią drugą linię obrony, nie zastępstwo: testy integracyjne pokazują, że *transakcja* tylko do odczytu **nie** blokuje `SELECT … INTO OUTFILE` (MySQL, MariaDB) ani `lo_export` (PostgreSQL) dla konta z takimi uprawnieniami – powstrzymują to wyłącznie uprawnienia konta.

- **Jedno zapytanie SELECT:** zapytanie musi być pojedynczym poleceniem `SELECT` (lub `WITH … SELECT`). Słowa zapisujące lub wykonujące akcje na serwerze (`INSERT`, `UPDATE`, `DELETE`, `MERGE`, `INTO`, `OUTFILE`, `DUMPFILE`, `FOR UPDATE`, `DROP`, `EXEC`, `OPENROWSET`, `ATTACH`, `PRAGMA`, …), lista funkcji z efektami ubocznymi (`LOAD_FILE`, `GET_LOCK`, `lo_export`, `pg_read_file`, `pg_terminate_backend`, `dblink_exec`, blokady doradcze, `set_config`, `xp_cmdshell`, …) oraz drugie polecenie są odrzucane – również ukryte w komentarzach, cudzysłowach czy specyficznej składni dialektu (MySQL `--1`, `x#`, nazwy spoza ASCII). Aplikacja opakowuje zapytanie jako podzapytanie i dopisuje warunek klucza, sortowanie i limit partii (dlatego na najwyższym poziomie nie wolno używać `ORDER BY`/`LIMIT`).
- **Tryb tylko do odczytu na serwerze:** PostgreSQL w sesji read-only i z `BEGIN READ ONLY` dla każdego zapytania, MySQL/MariaDB w sesji read-only i `START TRANSACTION READ ONLY`, SQL Server (brak sesji read-only dla zwykłej bazy) w transakcji, która zawsze jest wycofywana (`ROLLBACK`), SQLite otwierany tylko do odczytu z autoryzatorem zezwalającym wyłącznie na odczyt. Zapis do tabel kończy się błędem nawet przez funkcję w zapytaniu.
- **Co pozostaje przy uprzywilejowanym koncie:** funkcje spoza listy (rozszerzenia, kod `CLR`, funkcje użytkownika z efektami ubocznymi, procedury rozszerzone ukryte za synonimami), pliki serwera, inne sesje, blokady. Stąd powyższe zalecenie dotyczące konta.
- **Limity:** 30 s na zapytanie (po stronie serwera tam, gdzie to możliwe, oraz w aplikacji; anulowane zapytanie zamyka połączenie – w testach SQL Server przerywał je w ciągu 0,2 s), maksymalnie 10 000 wierszy lub 32 MB na partię, 200 kolumn; teksty powyżej 32 000 znaków i wiersze powyżej 256 KB są przycinane i oznaczane. Sterowniki wczytują cały wiersz do pamięci, zanim aplikacja go przytnie.
- **TLS** jest domyślnie włączony wraz z weryfikacją certyfikatu (certyfikaty systemowe plus opcjonalny plik CA). Wyłączenie weryfikacji lub TLS wyświetla ostrzeżenie w oknie dialogowym oraz w potwierdzeniu otwarcia obszaru roboczego.
- **Hasła** są podawane w oknie dialogowym i trzymane w pamięci tylko podczas działania źródła. Opcja „Zapamiętaj w pęku kluczy” zapisuje je w systemowym pęku kluczy – wyłącznie po zaznaczeniu, dopiero po udanym logowaniu i z powiązaniem do trybu TLS: hasło zapisane z weryfikacją certyfikatu nigdy nie zostanie wysłane przez połączenie bez niej. Hasła nigdy nie są zapisywane w ustawieniach, obszarze roboczym, logu ani komunikacie błędu. Odrzucone logowanie nie jest ponawiane.
- **Obszary robocze** przechowują połączenie i zapytanie, nigdy hasło ani plik CA. Otwarcie obszaru roboczego nigdy nie łączy się automatycznie: baza danych jest wymieniona jako niezaznaczona w oknie potwierdzenia **wraz ze swoim zapytaniem**, a hasło jest podawane w oknie dialogowym.
- **Wartości są traktowane jak obce dane:** eskejpowane tak jak odebrany syslog (jeden wiersz na rekord, znaki sterujące, znaczniki kierunku tekstu i separatory wiersza jako `\uXXXX`), wyświetlane jako tekst, nigdy jako znaczniki.

## Logowanie SSH i klucze hostów

Pliki zdalne (SSH/SFTP) dotyczą poświadczeń i cudzych serwerów. Log Commander traktuje te zasady rygorystycznie:

- **Klucze hostów:** sprawdzane względem `~/.ssh/known_hosts` (tylko do odczytu, nigdy nie zapisywany) oraz własnej listy aplikacji (`known_hosts` w katalogu konfiguracji aplikacji, czytelnej tylko dla Twojego użytkownika). **Nieznany** klucz jest wyświetlany wraz z typem i odciskiem SHA256 (porównaj go, np. poleceniem `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` na serwerze); dopiero kliknięcie „Zaufaj i połącz” zapisuje dokładnie ten klucz. **Zmieniony** klucz (lub klucz innego typu niż zapisany) kończy połączenie – nie ma przycisku „połącz mimo to”. Sprawdź serwer i usuń stary wpis ręcznie. Klucz oznaczony jako `@revoked`, wpis `@cert-authority` dla hosta (certyfikaty hostów nie są obsługiwane), wpis, którego klucza nie da się odczytać, lub nieczytelny plik `known_hosts` również przerywają połączenie z podaniem przyczyny. Aplikacja czyta `known_hosts` jak OpenSSH (dowolne białe znaki, listy hostów, wzorce z `*`/`?`/`!`, `[host]:port`, hashowane hosty, dowolna wielkość liter w nazwach). Klucz hosta jest sprawdzany zanim zostaniesz poproszony o hasło oraz ponownie przy każdym ponownym połączeniu.
- **Logowanie:** najpierw agent SSH (`SSH_AUTH_SOCK`; na Windows agent OpenSSH, potem Pageant), plik klucza (z pytaniem o hasło klucza, jeśli je ma) lub hasło. Hasła i hasła kluczy są podawane w oknie dialogowym i trzymane w pamięci tylko przez czas życia połączenia (na potrzeby wznowienia). Opcja „Zapamiętaj w pęku kluczy” zapisuje je w pęku kluczy systemu (macOS Keychain, Menedżer poświadczeń Windows, Secret Service na Linuksie) – wyłącznie po zaznaczeniu i po udanym logowaniu; „Zapomnij zapisane” je usuwa. Nigdy nie trafiają do ustawień, obszaru roboczego, logu ani komunikatu błędu. Odrzucone logowanie nie jest automatycznie ponawiane (brak blokowania kont). Przy użyciu agenta klucze z `IdentityFile` danego hosta są oferowane w pierwszej kolejności, maksymalnie sześć. (Biblioteka SSH przechowuje własną kopię hasła podczas logowania, która nie jest zerowana; kopie aplikacji są zerowane).
- **Wyłącznie SFTP:** aplikacja żąda podsystemu SFTP i niczego więcej – bez powłoki, bez wykonywania poleceń, bez przekierowywania portów, bez przekazywania agenta – i odrzuca każdy kanał, który serwer próbuje otworzyć w jej kierunku.
- **`~/.ssh/config`:** odczytywane są dyrektywy `Host` (z `*`, `?`, `!`), `HostName`, `User`, `Port`, `IdentityFile` oraz `Include`; bloki `Match` są pomijane, a `ProxyCommand`, `ProxyJump`, `LocalCommand` i `KnownHostsCommand` nigdy nie są uruchamiane (host z proxy jest zgłaszany jako nieobsługiwany).
- **Obszary robocze i zapisane połączenia** przechowują host, użytkownika, port, ścieżkę, metodę logowania i punkt startu – nigdy żaden sekret (obszar roboczy nie zapisuje nawet ścieżki do pliku klucza). Otwarcie obszaru roboczego nigdy nie łączy się samoczynnie: plik zdalny jest wymieniony jako niezaznaczony w oknie potwierdzenia, a wymagany klucz hosta lub hasło są sprawdzane w oknie dialogowym.
- **Zdalna treść jest traktowana jak obce dane:** każdy wiersz jest dekodowany (UTF-8, UTF-16, Latin-1), kolory ANSI są usuwane, a znaki sterujące, znaczniki kierunku tekstu i separatory wiersza są eskejpowane (`\xNN`, `\u{XXXX}`) zanim trafią do bufora plikowego; wiersze powyżej 1 MB są przycinane i oznaczane.

## Sterowanie przez AI (MCP)

Ustawienia → Sterowanie przez AI (MCP) → „Zezwól asystentowi AI na odczyt i sterowanie Log Commanderem”, a następnie podłącz swoją aplikację AI poleceniem pokazanym w ustawieniach, np. dla Claude Code:

```bash
claude mcp add --scope user log-commander -- "/Applications/Log Commander.app/Contents/MacOS/log-commander-mcp"
```

Następnie zadawaj pytania w rodzaju: „Co poszło nie tak w app.log w ciągu ostatnich 30 minut?”, „Otwórz kartę ze wszystkimi żądaniami wolniejszymi niż 500 ms bez zapytań health check” lub „Obserwuj log i daj mi znać, gdy pojawi się OutOfMemory”. Dostępnych jest 31 narzędzi w trzech poziomach: odczyt (bez widocznych zmian), modyfikacja widoku (karty filtrów, notatki zaczynające się od `KI: `, zakładki – widoczne i łatwe do cofnięcia) oraz propozycje (otwieranie plików, eksport, nowe pole), które czekają na Twoją decyzję w oknie dialogowym. Nie ma narzędzia do obsługi źródeł, haseł, ustawień, schowka ani dowolnych plików. Wszystko, co przeczyta AI, trafia do jej dostawcy: ukrywaj wrażliwe karty (pasek stanu → AI), a znane sekrety są maskowane. Szczegóły, pełna lista narzędzi i model bezpieczeństwa: [docs/pl/mcp.md](docs/pl/mcp.md).

## Instalacja

Pakiety dla każdej platformy są budowane przez [workflow wydawniczy](.github/workflows/release.yml). Aplikacja dla macOS jest podpisana certyfikatem Apple Developer ID i notaryzowana przez Apple. Instalatory dla Windows nie są jeszcze podpisane: SmartScreen → Więcej informacji → Uruchom mimo to.

**Aktualizacje:** Pomoc → Sprawdź aktualizacje… pyta GitHub o najnowsze wydanie i, jeśli dostępna jest nowsza wersja, wyświetla link do jej strony na pasku stanu. Nic nie jest pobierane ani instalowane. Aplikacja nie sprawdza aktualizacji samodzielnie, dopóki nie włączysz w ustawieniach opcji „Sprawdzaj dostępność nowszej wersji przy starcie” (domyślnie wyłączona, potem co najwyżej raz dziennie). Zapytanie trafia do `api.github.com` i przekazuje wyłącznie wersję aplikacji.

## Użytkowanie

```bash
log-commander /var/log/app.log /var/log/other.log
```

Każdy poniższy skrót jest akcją o stabilnym identyfikatorze i można go zmienić w aplikacji: **Pomoc → Skróty klawiszowe…**, `Cmd/Ctrl+Shift+K` lub `?`, aby zobaczyć zestawienie (wyszukiwanie, nagrywanie, usuwanie, resetowanie; własne skróty są zapisywane w ustawieniach i widoczne również w natywnym menu). Poniższa tabela zawiera wartości domyślne wygenerowane z map klawiszy (`src/app/core/actions/keymaps/*.json`) za pomocą `node scripts/keymap-table.mjs`; `npm run check` kończy się błędem, jeśli tabela jest nieaktualna. Pojedyncze klawisze bez modyfikatorów działają tylko w widoku logu, nie w polach tekstowych, oknach dialogowych ani poniższych widżetach.

| Klawisz | Akcja |
|---|---|
| `Cmd/Ctrl+O` | Otwórz plik |
| `Cmd/Ctrl+Shift+O` | Wpisz lub wklej ścieżkę do otwarcia (działa `~`) |
| `Cmd/Ctrl+Shift+L` | Otwórz źródło: odbiór syslogu przez UDP/TCP, zapytanie bazodanowe (rodzaj „Baza danych”) |
| `Cmd/Ctrl+Shift+H` | Otwórz plik zdalny przez SSH/SFTP |
| `Cmd/Ctrl+Shift+M` | Połącz pliki w jedną kartę, posortowane według czasu |
| `Cmd/Ctrl+Shift+E` | Eksportuj zaznaczenie, widok lub cały plik |
| – | Otwórz obszar roboczy (`.lcw`) |
| – | Zapisz obszar roboczy: pliki, karty filtrów, zakładki, notatki, układ |
| `Cmd/Ctrl+,` | Ustawienia |
| `Cmd/Ctrl+W` | Zamknij kartę |
| `Ctrl+Tab` | Następna karta |
| `Ctrl+Shift+Tab` | Poprzednia karta |
| `Cmd/Ctrl+Shift+T` | Wynik bieżącej karty jako nowa karta filtra do dalszego zawężania (`T` na filtrze w drzewie) |
| `Cmd/Ctrl+B` | Pokaż lub ukryj panel boczny |
| `Cmd/Ctrl+Shift+D` | Pulpit karty lub powrót do logu |
| `T` | Kolumny lub surowe wiersze |
| `D` | Panel szczegółów z całym wpisem (także dwukrotne kliknięcie wiersza); w panelu strzałki go przewijają |
| `Z` | Pokaż lub ukryj oś czasu nad logiem |
| `Shift+F10`, `ContextMenu` | Menu kolumn (pokaż, ukryj, przesuń, zmień rozmiar, resetuj) |
| `Cmd/Ctrl+Alt+T` | Selektor motywów kolorystycznych (strzałki podglądają, `Enter` zatwierdza, `Esc` cofa) |
| `End`, `F` | Przejdź na koniec i włącz śledzenie |
| `Space` | Wstrzymaj lub wznów śledzenie |
| `P` | Zamrożenie: zatrzymaj lub wznów odczyt pliku w tej karcie |
| `Home` | Przejdź do pierwszego wiersza |
| `PageUp` | Jedna strona w górę |
| `PageDown` | Jedna strona w dół |
| `↑` | Z zaznaczeniem: poprzedni wpis (ślad stosu to jeden wpis), przewinięty do widoku; bez zaznaczenia: jeden wiersz w górę |
| `↓` | Z zaznaczeniem: następny wpis; bez zaznaczenia: jeden wiersz w dół |
| `E` | Następny błąd (ERROR, FATAL) w widoku; zaznaczenie pozostaje bez zmian |
| `Shift+E` | Poprzedni błąd |
| `W` | Następne ostrzeżenie lub wyższy poziom |
| `Shift+W` | Poprzednie ostrzeżenie lub wyższy poziom |
| `N` | Następna zakładka |
| `Shift+N` | Poprzednia zakładka |
| `Cmd/Ctrl+C` | Kopiuj zaznaczone wiersze (zaznaczony tekst kopiuje się sam) |
| `Esc` | Usuń zaznaczenie tekstu w logu, następnie zaznaczenie wierszy |
| `Shift+↑` | Rozszerz zaznaczenie o jeden wpis w górę (lub je zmniejsz) |
| `Shift+↓` | Rozszerz zaznaczenie o jeden wpis w dół (lub je zmniejsz) |
| `Enter` | Panel szczegółów dla zaznaczenia (pozostaje otwarty, jeśli już jest otwarty) |
| `M` | Dodaj lub usuń zakładkę na zaznaczonym wpisie |
| `Shift+M` | Notatka do zaznaczonego wpisu (utwórz, edytuj, usuń) |
| `G` | Zaznaczony wiersz w całym logu (filtr zdjęty i zapamiętany, wraz z drzewem filtrów), ponownie: powrót do filtra |
| `I` | Filtruj według zaznaczonego tekstu (drzewo filtrów); także prawym przyciskiem myszy na wierszu |
| `Shift+I` | Wyklucz zaznaczony tekst |
| `>` | Sekcja od zaznaczonego wpisu (drzewo filtrów) |
| `<` | Sekcja do zaznaczonego wpisu |
| `Cmd/Ctrl+F` | Wyszukiwanie |
| `Enter` | W polu wyszukiwania: następne trafienie |
| `Shift+Enter` | W polu wyszukiwania: poprzednie trafienie |
| `Esc` | W polu wyszukiwania: wyczyść pole |
| `Cmd/Ctrl+Shift+K` | Skróty klawiszowe: przeglądaj, nagrywaj, usuwaj, resetuj (także Pomoc → Skróty klawiszowe…) |
| `?` | Zestawienie skrótów klawiszowych |
| – | Sprawdź w GitHub, czy istnieje nowsza wersja (brak domyślnego skrótu; także Pomoc → Sprawdź aktualizacje…) |
| – | Pokaż historię sterowania przez AI (brak domyślnego skrótu) |
| – | Rozłącz AI (brak domyślnego skrótu) |
| – | Ukryj aktywną kartę przed AI lub pokaż ją ponownie (brak domyślnego skrótu) |

Klawisze poszczególnych widżetów są stałe i przypisane bezpośrednio do nich:

| Klawisz | Gdzie | Akcja |
|---|---|---|
| `←`, `→`, `Shift+←/→`, `Home`, `End`, `Enter`, `+`, `-`, `Esc` | Oś czasu | Przesuwaj kursor, zaznacz przedział, przejdź do jego czasu, przybliżaj/oddalaj, usuń zaznaczenie |
| `↑`, `↓`, `Home`, `End` (`Shift`: większe kroki), dwukrotne kliknięcie | Belki podziału między panelami | Wysokość panelu szczegółów, szerokość panelu bocznego (wartość domyślna) |
| `↑`, `↓`, `←`, `→`, `Home`, `End`, `Enter`, `Space`, `Delete` | Drzewo | Nawiguj, rozwijaj i zwijaj węzły; aktywuj; `Enter` na „Aktywny filtr” zapisuje go; usuń filtr |
| `A`, `Shift+A`, `T`, `N`, `Alt+↑`, `Alt+↓` | Drzewo | Dodaj warunek lub grupę, otwórz filtr jako nową kartę, zaneguj, przesuń wśród elementów tego samego poziomu |
| `←`, `→`, `Home`, `End`, `Enter` | Wykres na pulpicie | Wybierz punkt (wartości w legendzie), przejdź do jego pierwszego wiersza |
| `Cmd/Ctrl+Enter` | SQL panelu, notatka | Wykonaj zapytanie, zapisz notatkę |
| `↑`, `↓`, `Enter`, `Esc` | Menu, okna dialogowe | Wybierz, zatwierdź, zamknij |
| Kliknięcie, `Shift`+kliknięcie | Log | Zaznacz wpis lub zakres (otwarty panel szczegółów podąża za zaznaczeniem) |
| Kliknięcie | Pasek przeglądu | Przejdź do następnego oznaczonego wpisu od tego miejsca, zakładki, zaznaczenia lub wskazanego miejsca |

## Tworzenie i rozwój

Wymaga Node ≥ 22, stabilnej wersji Rust oraz [wymagań wstępnych Tauri](https://tauri.app/start/prerequisites/).

```bash
npm install
```

```bash
npm run tauri:dev
```

(Działa również `cargo tauri dev` po zainstalowaniu `cargo install tauri-cli`.) Polecenie `npm run check` uruchamia wszystkie kontrole z wyjątkiem testu end-to-end; `npm run e2e` uruchamia prawdziwą aplikację z prawdziwym plikiem logu. Szczegóły: [CLAUDE.md](CLAUDE.md).

Wypróbuj z danymi na żywo:

```bash
npm run demo:log     # zapisuje /tmp/app.log, zatrzymaj za pomocą Ctrl+C
npm run demo:app     # w drugim terminalu: uruchamia aplikację z tym plikiem
npm run demo:clean   # usuwa pliki po zakończeniu (macOS, Linux)
```

Dla innych danych użyj `npm run gen-log -- /tmp/app.log` z opcjami `--rate N`, `--format spring|python|json|nginx`, `--rotate-every N`, `--truncate-every N`, `--lines N`, `--stack 0..1`. Przykładowe pliki znajdują się w [`samples/`](samples/).

## Wydajność

Zmierzone na komputerze Mac z Apple Silicon, kompilacja release, poleceniem `cargo test --release --test tail_integration -- --ignored --nocapture measure_` (500 MB, 5,1 miliona wierszy):

| | |
|---|---|
| Pierwsze wiersze | 25 ms |
| Pełne indeksowanie | 2,2 s |
| Indeks w pamięci RAM | 78 MB |
| Filtr poziomów po wszystkich wierszach | 15 ms |
| Pełnotekstowe wyszukiwanie po wszystkich wierszach | 0,7 s |
| Drzewo filtrów z 1 / 5 / 20 warunkami tekstowymi | 0,8 / 0,8 / 1,0 s |
| `get_lines`, 200 wierszy w losowym miejscu | 43 µs |
| `get_overview` (800 px, 1000 zakładek) | 0,3 ms |
| `find_level`, brak FATAL w 5,1 mln wierszy | 0,13 ms |
| `get_timeline` (1000 przedziałów) / `position_at_time` | 0,6 ms / 0,13 ms |
| `get_lines`, 5000 wierszy z 0 / 4 / 16 wyodrębnionymi polami (`extract_integration`) | 7,8 / 11,8 / 12,8 ms |
| Baza danych pulpitu: budowa / rozmiar (tylko liczby) / błędy na minutę (`report_integration`) | 12,8 s / 226 MB / 1,0 s |
| Odczyt i filtrowanie przy 1 / 4 / 8 otwartych kartach filtrów (`views_integration`) | 2,2 / 3,6 / 4,6 s |
| Eksport wszystkich wierszy jako tekst / CSV z 5 kolumnami (`export_integration`) | 0,55 / 9,8 s |

Przy 10 000 wierszy na sekundę pętla zdarzeń interfejsu użytkownika nie była zablokowana dłużej niż 8 ms (kompilacja debug, `npm run e2e`).

## Licencja

[MIT](LICENSE) © Marc Kronberg
