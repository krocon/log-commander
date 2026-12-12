<p align="center"><img src="src-tauri/icons/128x128@2x.png" width="128" alt=""></p>

<h1 align="center">Log Commander</h1>

<p align="center"><b>Un visor de logs en vivo, rápido y colorido para macOS, Windows y Linux.</b><br>
Como <code>tail -f</code> con interfaz gráfica: millones de líneas, filtros instantáneos, sin esperas.</p>

> [English](README.md) · [Deutsch](README-de.md) · [Français](README-fr.md) · **[Español](README-es.md)** · [Polski](README-pl.md) · [Русский](README-ru.md)

![Log Commander, tema oscuro](docs/screenshots/dark.png)

## Funcionalidades

- **Seguimiento en vivo (Live tail)** – las nuevas líneas aparecen al instante. Detecta el vaciado o truncado (`> app.log`), la rotación (`app.log` → `app.log.1`) y los archivos que desaparecen y vuelven a crearse. Nunca bloquea el proceso que escribe.
- **Archivos enormes** – el backend en Rust mantiene un índice, no el texto. Con 500 MB y 5 millones de líneas: primeras líneas tras 25 ms, indexado completo en unos 2 segundos y 78 MB de índice ([mediciones](#rendimiento)).
- **Niveles y colores** – TRACE, DEBUG, INFO, WARN, ERROR, FATAL, con fichas que cuentan en tiempo real. Un clic activa o desactiva el nivel, `Alt`+clic muestra solo ese nivel y doble clic muestra ese nivel y los más graves. Preajustes `WARN+` y `ERROR+`.
- **Las trazas de pila permanecen juntas** – las líneas de continuación heredan el nivel de su entrada, y tanto el filtrado como la selección tratan la entrada como una sola unidad.
- **Formatos** – detectados a partir de las primeras líneas: Log4j/Logback/Spring Boot, Python `logging`, Serilog, syslog, logs de errores de nginx/Apache, JSON Lines (incluidos niveles numéricos de Pino/Bunyan), logs de acceso Common/Combined, W3C/IIS, NLog, Java GC (unified logging), FIX y logfmt. También puedes añadir tu propia expresión regular con `(?P<level>...)`.
- **Campos** – cada línea se divide en campos como hora, hilo, nivel, logger y mensaje sin tener que definir un formato. Las claves JSON y logfmt, así como las etiquetas FIX, se convierten en campos; los formatos desconocidos se infieren (delimitadores o marca de tiempo, nivel, `[hilo]`, `logger:`), y si no es posible, la línea se mantiene como un único mensaje. La información emergente del perfil indica el grado de coincidencia (“Log4j · 97 %”); los perfiles personalizados admiten diseños (expresiones regulares con grupos con nombre) con vista previa en vivo.
- **Columnas** – un formato reconocido se muestra como una tabla con encabezado: una columna por campo, mientras que las trazas de pila ocupan todo el ancho. Arrastra el borde de una columna para cambiar su ancho (doble clic la ajusta a las filas visibles en pantalla) y arrastra un título para moverla; clic derecho en el encabezado o `Shift+F10` abre un menú para mostrar, ocultar, mover, redimensionar o restablecer columnas. El diseño se recuerda por formato. `T` o el botón de la barra de herramientas vuelve a las líneas sin formato. Sin ordenación: la vista mantiene el orden del archivo.
- **Campos extraídos del mensaje** – las métricas presentes en el texto, como `cpu=72.3% mem=1.2GB took 340ms`, pasan a ser columnas propias sin modificar el archivo. Al abrir, la aplicación analiza hasta 2000 entradas repartidas por el archivo y muestra lo que encuentra en la barra de estado (“3 campos detectados”, una vez por formato, nunca como diálogo intrusivo); los ID, marcas de tiempo y constantes se omiten. El diálogo “ƒ Campos” lista las sugerencias con ejemplos y proporción (con nombre y tipo modificables), muestra las reglas del formato (editar, eliminar) y permite crear una regla a partir de texto seleccionado: clic derecho en “Columna desde selección …” o escribiendo el valor, con vista previa de coincidencias en las líneas cargadas. Admite los tipos texto, número, porcentaje, duración y tamaño; las unidades se convierten automáticamente, de modo que `took > 500 ms` en el árbol de filtros también encuentra `1.2s`. Las reglas son expresiones regulares con un grupo de captura, se guardan por formato en la configuración y se aplican de inmediato a todos los archivos de ese formato. Hasta 32 por formato.
- **Panel de detalles** – muestra debajo del log la entrada completa de la línea seleccionada: cabecera y traza de pila, sin recortes en el borde de la pantalla y con independencia de lo que oculte el filtro. El JSON o XML incrustado se sangra y colorea mediante su propio analizador léxico, por lo que los ID de 64 bits conservan su exactitud y los fragmentos también funcionan. Haz doble clic en una línea (o pulsa `D`, o `Enter` con una selección) para abrirlo; haz clic en otras líneas o desplázate con `↑`/`↓` (entradas completas; `Shift` amplía la selección) para examinarlas; arrastrar sobre una línea selecciona texto. Arrastra la barra superior o usa las teclas de flecha sobre ella para cambiar su altura.
- **Barra lateral** – a la izquierda del log, muestra un árbol con los archivos abiertos (estado, nuevos errores, congelado), el filtro activo de cada archivo (quita una parte con `×`) y los filtros guardados con nombre (un clic aplica uno a la pestaña activa). Debajo hay una tabla de estadísticas con líneas por nivel para todo el archivo y para la vista actual; haz clic en un nivel para mostrar solo ese y `Alt`+clic para activarlo o desactivarlo. Tanto el ancho como la división entre el árbol y las estadísticas se pueden arrastrar; `Cmd/Ctrl+B` o la barra de herramientas la muestra y oculta, y por debajo de 900 px de ancho de ventana se aparta automáticamente.
- **Combinar archivos** – reúne varios logs (de 2 a 16) en una sola pestaña, ordenando sus entradas por marca de tiempo para leerlos como el log de un único proceso. Cada línea muestra su archivo con un nombre corto y una franja de color en el margen; las fichas en la barra de herramientas (y los nodos en la barra lateral) filtran por archivo. Las nuevas líneas siguen llegando en vivo, retenidas hasta 1 s para que los archivos se pongan al día; cualquier entrada que llegue más tarde se añade al final y se contabiliza (“N con retraso · Reordenar”). Se abre con `Cmd/Ctrl+Shift+M`, el botón en la barra de pestañas o el menú: marca pestañas abiertas o selecciona archivos; el perfil de cada archivo se sugiere automáticamente y se puede cambiar, y el diálogo muestra su primera y última marca de tiempo.
- **Barra de resumen** – una barra estrecha a la derecha del log muestra dónde se encuentran los errores (en rojo), las entradas FATAL y las advertencias en la vista actual, la parte visible como una banda, los marcadores como banderines y la línea seleccionada como un triángulo. FATAL y ERROR comparten el carril izquierdo y las advertencias ocupan el derecho; cuanto más larga es una barra, mayor es la densidad de ese nivel en ese tramo (la información emergente indica la proporción), de modo que un log muy cargado no se convierte en un bloque sólido y un único error entre millones de líneas sigue viéndose como una marca de 3 px. Haz clic en una marca para ir a la siguiente entrada desde ese punto, o en cualquier otro lugar para saltar allí; la selección se mantiene. La flecha al pie lleva al final y activa el seguimiento. `E`/`W` saltan al siguiente error o advertencia, `M` marca la entrada seleccionada (banderín en el margen, conservado hasta que el archivo se reinicie) y `N` salta al siguiente marcador. Se puede desactivar en la configuración.
- **Línea de tiempo** – una franja de 56 px encima del log muestra las entradas de todo el archivo a lo largo del *tiempo*, apiladas por nivel (el resto en gris, con WARN, ERROR y FATAL encima), haciendo que destaquen picos, ráfagas de errores e interrupciones. Una interrupción (sin entradas durante diez veces el intervalo habitual) aparece sombreada con rayado y su descripción emergente indica “sin entradas 10:04–10:51”; la banda señala qué tramo muestra el log. Haz clic para saltar a esa hora (se mantiene la selección y se pausa el seguimiento), arrastra para marcar una ventana temporal y úsala “Como filtro” (una condición temporal en el árbol de filtros de la pestaña) o pulsa “Acercar”; la rueda del ratón hace zoom y “Archivo completo” vuelve atrás. Con teclado: las flechas mueven un cursor (`Shift`: marca una ventana), `Enter` salta y `+`/`-` hacen zoom. El eje va del percentil 1 al 99 ampliado, para que una marca de tiempo anómala de 1970 no lo aplaste; las entradas fuera de rango se cuentan en los extremos. Los recuentos proceden de un resumen continuo cada 256 líneas y son aproximados (≈). Siempre muestra todas las líneas del archivo, incluso en una pestaña filtrada. Los archivos sin marcas de tiempo muestran en su lugar una nota de una línea. `Z`, el botón de la barra de herramientas (“Tiempo”) o la configuración permiten ocultarla.
- **Del filtro al log completo** – `G` (o “Log completo” en la barra de herramientas y en el panel de detalles) muestra la línea seleccionada de una vista filtrada dentro del log completo, conservando la búsqueda como resaltado; pulsar `G` de nuevo (o “Volver al filtro”) restaura el filtro en la misma línea. Cambiar el filtro manualmente descarta el camino de vuelta.
- **Árbol de filtros** – condiciones en la barra lateral, anidadas en grupos unidos con Y (AND) u O (OR) (el operador aparece entre las filas): texto o regex, niveles, un campo de la cabecera (`=`, contiene, regex, `>`, `<`, entre; los números se comparan como números), un intervalo temporal, una sección entre un marcador de inicio y uno de fin, o números de línea. Cada condición puede negarse, desactivarse con su casilla o moverse con `Alt+↑/↓` o arrastrándola. Las condiciones se aplican a la entrada completa: un ID de petición en la cabecera y “Timeout” en su traza de pila coinciden juntos. Vías rápidas: selecciona texto en una línea y pulsa `I` (`Shift+I` lo excluye) o haz clic derecho en “Filtrar por …”; en la vista de columnas, “Filtrar por Thread = …”; y “Sección desde aquí” / “Sección hasta aquí” (`>`/`<`) para la selección. Los errores (una regex inválida o una hora desconocida) se muestran en su propia condición. Las fichas de nivel y la búsqueda se mantienen arriba como un AND adicional; los filtros guardados conservan el árbol completo. Hasta 64 condiciones.
- **Pestañas de filtro (drill-down)** – un filtro abierto como pestaña propia muestra el resultado de su pestaña padre y permite seguir filtrando paso a paso: “app.log › ERROR › OrderService › 4711”. Cada paso permanece abierto a la derecha de su padre para poder volver atrás o trabajar en paralelo; cambiar un filtro superior actualiza en vivo todas las pestañas dependientes. Se abre con “⧉ Como pestaña” en la barra de herramientas, `Cmd/Ctrl+Shift+T`, “⧉ Pestaña” (o `T`) en un filtro del árbol lateral, clic derecho “Filtrar en nueva pestaña …” sobre una línea o celda, o desde una barra del dashboard sin eje temporal. Al cerrar una pestaña, sus pestañas hijas siguen abiertas tal cual. Todas las pestañas de un archivo comparten el mismo índice, seguimiento y congelación; los marcadores pertenecen al archivo. El árbol muestra las pestañas debajo de su archivo y el título de pestaña muestra toda la cadena. Hasta 8 pestañas por archivo.
- **Dashboard** – gráficos temporales generados con SQL: errores por minuto, tasa de errores, una métrica como `took` por minuto (media y máximo) o entradas por archivo en una fusión. `Cmd/Ctrl+Shift+D` o “▥ Dashboard” lo superpone sobre la pestaña mientras el log sigue corriendo debajo. Al abrirlo por primera vez se construye en segundo plano una pequeña base de datos SQLite a partir del índice, con una fila por entrada (las trazas de pila cuentan una vez) que contiene `line`, `ts`, `level`, `source` y los campos numéricos del formato y de los campos extraídos, nunca el mensaje; sigue al archivo cada 5 s mientras está visible y se elimina con la pestaña. Los paneles parten de plantillas y muestran su SQL editable: línea, área, barras, barras apiladas, circular, tabla o valor único, dispuestos en una cuadrícula. `bucket(ts, '1m')` agrupa por minuto (`'30s'`, `'1h'`, `'1d'` …). Haz clic en un punto o barra (o selecciónalo con `←`/`→` y `Enter`) para saltar a la primera línea de ese minuto, en una fila de tabla con columna `line` para ir a esa línea, o en una barra sin eje temporal (`GROUP BY logger`) para abrir una pestaña de filtro sobre ella. Las consultas son exclusivamente de lectura: una sola sentencia, sin `ATTACH`, sin `PRAGMA`, sin extensiones, con un máximo de 10 000 filas y 10 s. Los dashboards se guardan por formato.
- **Exportación** – exporta la selección, la vista o el archivo completo como texto, CSV o JSON Lines (`Cmd/Ctrl+Shift+E`, “⤓ Exportar” o Archivo → Exportar…): elige el alcance, el formato y (para CSV/JSON Lines) las columnas, y después el destino. El backend escribe directamente en disco en segundo plano, por lo que los gigabytes no son un problema (500 MB en texto en aproximadamente medio segundo); el progreso y “Cancelar” aparecen en la barra de estado, y una exportación cancelada no deja archivos parciales. El final se fija al iniciar, de modo que un archivo en crecimiento no la prolonga indefinidamente. CSV entrecomilla todos los campos y antepone `'` a las celdas que una hoja de cálculo interpretaría como fórmula (`=`, `+`, `-`, `@`); el propio log abierto se rechaza como destino.
- **Notas** – `Shift+M` (o clic derecho “Nota …”) añade una nota breve a una entrada: aparece un lápiz en el margen, un rombo en la barra de resumen y el texto en el panel de detalles. Igual que los marcadores, pertenecen al archivo.
- **Espacio de trabajo** – “❖ Guardar …” en la barra de pestañas o Archivo → Guardar espacio de trabajo… guarda un archivo `.lcw` (JSON) con los archivos y fusiones abiertos, cada pestaña con su filtro, árbol y cadena de filtros, modo dashboard, posición y selección, marcadores y notas, modo y diseños de columnas, panel de detalles, barra lateral, línea de tiempo y barra de resumen. Se abre desde la pantalla de inicio, Archivo → Abrir espacio de trabajo…, archivos recientes (marcados con ❖) o como cualquier archivo. Las rutas se guardan tanto absolutas como relativas al `.lcw`, de modo que una carpeta con el espacio de trabajo y sus logs puede moverse o compartirse; los archivos ausentes pueden buscarse u omitirse. Los marcadores y notas se anclan por número de línea, desplazamiento en bytes y hash de la línea, para poder reencontrarlos aunque se hayan insertado líneas antes; los que no se encuentren se listan y se conservan. Un espacio de trabajo recibido de terceros se valida campo por campo y nunca ejecuta nada; los dashboards no forman parte de él.
- **Receptor Syslog** – “Fuente …” en la barra de pestañas, pantalla de inicio, Archivo → Abrir fuente… o `Cmd/Ctrl+Shift+L`: recibe syslog por UDP (RFC 3164 y 5424) y TCP (RFC 6587: octet-counting y delimitación por salto de línea; sin TLS) y lo muestra como un archivo normal, con todas sus funciones (filtros, búsqueda, congelar, columnas, línea de tiempo, dashboard, exportación y combinación por hora con un archivo de log). Cada mensaje se convierte en una línea: hora de recepción, remitente y mensaje recibido, con secuencias de escape para mantenerse como una sola línea inequívoca (`\\` para barra invertida, `\n`, `\r`, `\xNN` para caracteres de control y bytes inválidos, `\u{XXXX}` para controles C1, marcas bidireccionales y separadores de línea o párrafo); los mensajes de más de 64 KB se recortan y se marcan. La prioridad determina el nivel. La pestaña muestra “⇣ Syslog :5514” y la barra de estado muestra el estado y contadores (recibidos, descartados, recortados, rechazados), la ruta del spool en la descripción emergente, “Conservar spool” y “Guardar como …”. Congelar mantiene quieta la vista mientras sigue recibiendo. Las fuentes se recuerdan (sin secretos) y se guardan en los espacios de trabajo. Consulta [seguridad](#recepción-segura-de-syslog) más abajo.
- **Archivos remotos por SSH/SFTP** – “Remoto …” en la barra de pestañas, pantalla de inicio, “Abrir fuente” → Archivo remoto, Archivo → Abrir archivo remoto… o `Cmd/Ctrl+Shift+H`: sigue en vivo un archivo de log en un servidor Linux sin descargarlo manualmente. Host (se ofrecen los hosts de `~/.ssh/config` adoptando su usuario y puerto), usuario, puerto, inicio de sesión (agente SSH, archivo de clave con frase de paso o contraseña), ruta con explorador de carpetas, punto de inicio (“Los últimos 50 MB” por defecto o el archivo completo) e intervalo de comprobación (500 ms). El archivo se sondea por SFTP hacia un spool como en syslog, de modo que funciona todo lo de un archivo local (filtros, búsqueda, congelar, columnas, línea de tiempo, dashboard, exportación y combinación por tiempo con archivos locales). Se detectan la rotación (leyendo antes el archivo anterior hasta el final) y el vaciado en el servidor; si se cae la conexión se reintenta tras 1, 2, 4 … 60 s y continúa donde se quedó sin perder las líneas. Varios archivos de un mismo servidor comparten una sola conexión. La pestaña muestra “⇅ host:/var/log/app.log”, y la barra de estado indica conexión, líneas, bytes y latencia. Consulta [Inicios de sesión SSH y claves de host](#inicios-de-sesión-ssh-y-claves-de-host).
- **Registros de eventos de Windows** (solo en Windows; invisible en macOS y Linux) – “Abrir fuente” → Eventos de Windows: Application, System, Security o cualquier otro canal (la lista del equipo con filtro) de este equipo o de otro equipo remoto, en vivo en lugar del lento Visor de eventos. Primero carga los eventos de un periodo (24 horas por defecto, de 1 h a todo) y luego se suscribe a los nuevos; tras un corte de conexión continúa desde el marcador sin huecos ni duplicados (si el registro se vació entretanto, se contabiliza como hueco). Cada evento pasa a ser una línea JSON (`timestamp`, `level`, `provider`, `eventId`, `message`, `channel`, `computer`, `task`, `user`, `recordId` y opcionalmente todo el `xml` para el panel de detalles), por lo que filtros, búsqueda, columnas, línea de tiempo, dashboard y exportación funcionan como con cualquier log JSON. Niveles: Critical → FATAL, Error y error de auditoría → ERROR, Warning → WARN, Information y auditoría correcta → INFO, Verbose → DEBUG. Las columnas iniciales son hora, nivel, proveedor, ID de evento y mensaje; clic derecho “Mismo ID de evento” filtra por ese ID. Varios canales abren varias pestañas, opcionalmente combinadas por hora. “Security” requiere permisos de administrador o pertenecer al grupo *Event Log Readers* (“Lectores del registro de eventos”); la aplicación nunca solicita elevación de privilegios y lo avisa en su lugar. Los equipos remotos se leen con la identidad de Windows actual o con usuario y contraseña (contraseña solo para esa conexión o en el Administrador de credenciales de Windows si se marca; nunca en la configuración, espacios de trabajo o logs; un espacio de trabajo nunca conecta automáticamente). La lectura remota requiere la regla de firewall “Administración remota del registro de eventos” (*Remote Event Log Management*) en ese equipo.
- **Logs desde bases de datos** – “Abrir fuente” → Base de datos: un `SELECT` en vivo sobre PostgreSQL, MySQL/MariaDB, SQL Server o un archivo SQLite. “Elegir tabla …” redacta la consulta para una tabla y “Vista previa” muestra las primeras 20 filas tal como llegarán. Las filas llegan ordenadas por una *columna clave* (un ID o una marca de tiempo), en lotes de hasta 10 000, empezando por las últimas N filas (1000 por defecto) o todas; después, cada 2 s (de 0,5 s a 1 h) se consultan las nuevas (`key >= last`). Las filas con la misma clave (marcas de tiempo iguales) ni se pierden ni se duplican: se recuerdan las ya mostradas. Cada fila se convierte en una línea JSON —la columna de tiempo como `timestamp`, la de nivel como `level` y a continuación el resto— de forma que columnas, filtros, línea de tiempo, dashboard y exportación funcionan como con cualquier log JSON; fechas en ISO 8601, números como números y datos binarios como “(binario, N bytes)”. La pestaña se llama `db:esquema.tabla` y la barra de estado muestra las filas y la última consulta con su duración. Tras una caída de conexión se reconecta (1 … 60 s) y continúa desde la última clave; un inicio de sesión rechazado se detiene. Consulta [Lectura segura de bases de datos](#lectura-segura-de-bases-de-datos).
- **Control de IA (MCP)** – un asistente de IA (Claude Code, Claude Desktop, Cursor …) puede leer y controlar la aplicación en ejecución mediante el Model Context Protocol: ve tus pestañas, filtros y selección, y usa los motores de la propia aplicación en lugar de leer archivos enteros —recuentos por nivel, línea de tiempo con interrupciones, `find_level`, búsqueda, árbol de filtros y SQL sobre las cabeceras de entrada—. Muestra los resultados directamente en la ventana (una pestaña de filtro “app.log › …”, una nota, un marcador o desplazándose a la línea) y puede esperar a nuevas líneas (“avísame cuando aparezca OutOfMemory”). Sabe lo que puede hacer gracias a las instrucciones, las descripciones de herramientas y una herramienta `help` con conceptos, sintaxis de filtros, SQL, recetas y límites. Desactivado por defecto (no abre ningún puerto mientras está apagado); abrir archivos y exportar piden tu confirmación en un diálogo; las pestañas pueden ocultarse para la IA y los secretos conocidos se enmascaran. Configuración → Control de IA muestra la línea exacta para `claude mcp add`. Consulta [Control de IA](#control-de-ia-mcp) y [docs/es/mcp.md](docs/es/mcp.md).
- **Compartir** – clic derecho “Copiar como Markdown” o “Copiar como Jira”: incluye archivo, líneas, intervalo temporal y filtro como cabecera, las líneas seleccionadas como bloque de código y las notas como lista, hasta 64 KB (para más volumen está la exportación).
- **Búsqueda** – filtrar o resaltar, expresiones regulares, distinción entre mayúsculas y minúsculas y salto entre coincidencias.
- **Seguimiento** – permanece al final mientras estás allí; al subir con el scroll se pausa y cuenta las líneas nuevas.
- **Congelar (Freeze)** – mantiene fija una pestaña para leer con calma: las líneas, recuentos y posición no se mueven mientras filtros y búsqueda siguen funcionando. Al reanudar se lee todo lo escrito entretanto.
- **Comodidad** – pestañas con punto rojo cuando hay nuevos errores en segundo plano, arrastrar y soltar, línea de comandos, archivos recientes, copia de entradas completas y colores de nivel ajustables.
- **Esquemas de color** – 17 esquemas en una galería con vistas previas (“◐” en la barra de herramientas, Ver → Esquema de colores… o `Cmd/Ctrl+Alt+T`): oscuro y claro más One Dark, One Dark Vivid, True Dark, True Black, True Light, Matrix, Amber, Solarized Light, Mystico – C64, Crimson y cinco temas Rainglow. Las teclas de flecha muestran cada esquema al instante, `Enter` lo mantiene y `Esc` vuelve atrás; “Seguir al sistema” usa el esquema claro y el oscuro que elijas. Todos los esquemas cumplen WCAG AA y el marco de la ventana se adapta a ellos. Consulta [docs/es/themes.md](docs/es/themes.md).
- **Codificaciones** – UTF-8, UTF-16 por BOM y detección de Latin-1; los bytes inválidos nunca detienen la lectura. Los códigos de color ANSI en los logs se eliminan.
- **Localización completa en 6 idiomas** – inglés, alemán, francés, español, polaco y ruso (además de detección automática del idioma del sistema) en la interfaz, menús nativos, documentación y sitio web.

| | |
|---|---|
| ![Búsqueda](docs/screenshots/search.png) | ![Tema claro](docs/screenshots/light.png) |
| ![Panel de detalles](docs/screenshots/detail.png) | ![Barra lateral](docs/screenshots/sidebar.png) |
| ![Archivos combinados](docs/screenshots/merge.png) | ![Diálogo de combinación](docs/screenshots/merge-dialog.png) |
| ![Árbol de filtros](docs/screenshots/filter-tree.png) | ![Ventana estrecha](docs/screenshots/narrow.png) |
| ![Diálogo de campos](docs/screenshots/fields.png) | ![Columnas extraídas](docs/screenshots/extracted.png) |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Dashboard con SQL y esquema](docs/screenshots/dashboard-sql.png) |
| ![Barra de resumen en un log denso](docs/screenshots/ruler-dense.png) | ![Lo mismo en el tema claro](docs/screenshots/ruler-dense-light.png) |
| ![Pestañas de filtro: cadena de filtros](docs/screenshots/drilldown.png) | ![Selector de esquemas de color](docs/screenshots/scheme-picker.png) |
| ![Esquema One Dark](docs/screenshots/schemes/one-dark.png) | ![Esquema Solarized Light](docs/screenshots/schemes/solarized-light.png) |
| ![Esquema Matrix](docs/screenshots/schemes/matrix.png) | ![Esquema Mystico – C64](docs/screenshots/schemes/mystico-c64.png) |
| ![Syslog recibido](docs/screenshots/syslog.png) | ![Apertura de una fuente syslog](docs/screenshots/source-dialog.png) |
| ![Línea de tiempo con interrupción y ventana marcada](docs/screenshots/timeline.png) | ![Línea de tiempo en el tema claro](docs/screenshots/timeline-light.png) |
| ![Archivo remoto por SFTP](docs/screenshots/remote.png) | ![Diálogo remoto: explorador y clave de host](docs/screenshots/remote-dialog.png) |
| ![Eventos de Windows (simulados, capturados en macOS)](docs/screenshots/winevent.png) | ![Diálogo de eventos de Windows (simulado, capturado en macOS)](docs/screenshots/winevent-dialog.png) |
| ![Tabla de base de datos como log (datos simulados)](docs/screenshots/database.png) | ![Diálogo de base de datos con tabla y vista previa (datos simulados)](docs/screenshots/database-dialog.png) |
| ![Atajos de teclado: buscar, grabar, restablecer](docs/screenshots/shortcuts.png) | ![Control de IA en la configuración](docs/screenshots/mcp-settings.png) |
| ![Insignia de IA con historial de llamadas](docs/screenshots/mcp-badge.png) | |

## Recepción segura de syslog

Un receptor de syslog acepta datos desde la red. Log Commander mantiene esta superficie reducida y transparente:

- **Solo este equipo por defecto:** `127.0.0.1`, puerto 5514. Escuchar en todas las interfaces (`0.0.0.0`, `::`) o en otra dirección requiere marcar explícitamente la casilla en el diálogo, que advierte de que otros equipos podrán alcanzar el puerto. Sin filtro de remitente acepta todo lo que llegue; el filtro opcional admite direcciones y redes (`10.0.0.0/8`, `fd00::/8`). Un espacio de trabajo nunca inicia una fuente que escuche más allá de este equipo.
- **El puerto 514** requiere permisos de administrador o root; el diálogo lo advierte, y un puerto ya ocupado se informa con su número. Apunta en su lugar el emisor (o un reenviador local como rsyslog) al 5514.
- **Firewall:** escuchar en `127.0.0.1` no solicita permiso alguno. La primera vez que la aplicación escucha en otra dirección, macOS pregunta “¿Deseas que la aplicación acepte conexiones de red entrantes?” (en compilaciones de desarrollo sin firmar, de nuevo tras cada recompilación) y el Firewall de Windows Defender pregunta por los tipos de red. Si se rechaza, el puerto solo queda accesible desde este equipo.
- **El filtro de remitente no es autenticación** en UDP: las direcciones de origen pueden falsificarse.
- **Acotado:** máximo 64 KB por mensaje, 64 conexiones TCP (8 por remitente; las inactivas se cierran tras 120 s, un mensaje sin terminar en 30 s cierra su conexión y al llegar al límite la más inactiva cede su sitio), 8 fuentes simultáneas y 32 MB en cola hacia disco; cuando el disco no da abasto, los mensajes se descartan y contabilizan en lugar de llenar la memoria. El spool (un archivo en la carpeta de caché de la aplicación) tiene un máximo de 2 GB por fuente (configurable), dividido en archivos de 256 MB; al superarlo, se elimina el archivo más antiguo y la vista vuelve a empezar. Cerrar la pestaña detiene la escucha y borra el spool, salvo que “Conservar spool” esté marcado (en cuyo caso se mueve a `spool/kept/` en la carpeta de caché; la configuración muestra su tamaño y permite eliminarlos). Las carpetas y archivos del spool solo son legibles por tu usuario (Unix).
- **No se envía nada de vuelta** (sin respuestas ni amplificación), no se resuelven nombres de host y el texto de los mensajes nunca se interpreta como marcado.

Medido con `cargo test --release --test syslog_integration -- --ignored --nocapture measure_`: 50 000 y 100 000 mensajes por segundo por UDP sin pérdidas, un único emisor enviando 120 000 por segundo sin pérdidas y alrededor de 0,1 s desde la recepción hasta el índice.

## Lectura segura de bases de datos

Una fuente de base de datos ejecuta SQL escrito por ti —o procedente de un espacio de trabajo que te hayan enviado— contra un servidor con datos reales.

**Usa una cuenta de base de datos de solo lectura.** Asigna a Log Commander un usuario propio con `SELECT` sobre la tabla de logs y nada más: sin superusuario, sin privilegio `FILE` (MySQL), fuera de `pg_write_server_files`/`pg_read_server_files` (PostgreSQL) y sin `sysadmin` (SQL Server). Las comprobaciones siguientes son una segunda línea de defensa, no un sustituto: las pruebas de integración demuestran que una *transacción* de solo lectura **no** impide `SELECT … INTO OUTFILE` (MySQL, MariaDB) ni `lo_export` (PostgreSQL) en una cuenta que tenga esos permisos; solo los permisos de la cuenta lo impiden.

- **Un único SELECT:** la consulta debe ser un único `SELECT` (o `WITH … SELECT`). Se rechazan las palabras clave que escriben o actúan sobre el servidor (`INSERT`, `UPDATE`, `DELETE`, `MERGE`, `INTO`, `OUTFILE`, `DUMPFILE`, `FOR UPDATE`, `DROP`, `EXEC`, `OPENROWSET`, `ATTACH`, `PRAGMA`, …), una lista de funciones con efectos secundarios (`LOAD_FILE`, `GET_LOCK`, `lo_export`, `pg_read_file`, `pg_terminate_backend`, `dblink_exec`, bloqueos consultivos, `set_config`, `xp_cmdshell`, …) y cualquier segunda sentencia, incluso ocultas tras comentarios, comillas o peculiaridades de dialecto (MySQL `--1`, `x#`, nombres no ASCII). La aplicación envuelve la consulta como subconsulta y añade la condición de clave, el orden y el límite de lote (por lo tanto, no debe incluir `ORDER BY`/`LIMIT`).
- **Solo lectura en el servidor:** PostgreSQL en sesión de solo lectura y `BEGIN READ ONLY` en cada consulta, MySQL/MariaDB en sesión de solo lectura y `START TRANSACTION READ ONLY`, SQL Server (que no tiene sesión de solo lectura para una base de datos normal) dentro de una transacción que siempre se revierte con rollback, y SQLite abierto en solo lectura con un autorizador que únicamente permite leer. Las escrituras en tablas fallan incluso a través de funciones invocadas en la consulta.
- **Qué sigue siendo posible con una cuenta privilegiada:** funciones que no figuren en la lista (extensiones, código `CLR`, funciones definidas por el usuario con efectos secundarios, procedimientos extendidos tras sinónimos), archivos del servidor, otras sesiones o bloqueos. De ahí la recomendación anterior sobre la cuenta.
- **Límites:** 30 s por consulta (en el servidor cuando es posible y en la aplicación; una consulta cancelada cierra la conexión —en SQL Server se comprobó que se detiene en 0,2 s—), máximo 10 000 filas o 32 MB por lote y 200 columnas; los textos de más de 32 000 caracteres y las líneas de más de 256 KB se recortan y se marcan. Los controladores leen una fila completa en memoria antes de que la aplicación la recorte.
- **TLS** está activado y con verificación de certificado por defecto (certificados del sistema más un archivo CA opcional). Desactivar la verificación o TLS muestra una advertencia en el diálogo y en la confirmación del espacio de trabajo.
- **Las contraseñas** se solicitan en el diálogo y permanecen en memoria únicamente mientras la fuente está activa. “Recordar en el llavero” las guarda en el llavero del sistema —solo si está marcado, solo tras un inicio de sesión correcto y vinculadas al modo TLS: una contraseña guardada con verificación de certificado nunca se envía en una conexión sin ella—. Nunca se escriben en la configuración, en un espacio de trabajo, en un log ni en un mensaje de error. Un inicio de sesión rechazado no se reintenta.
- **Los espacios de trabajo** guardan la conexión y la consulta, nunca la contraseña ni un archivo CA. Al abrir uno nunca se conecta por sí solo: la base de datos aparece desmarcada en la confirmación **junto con su consulta**, y la contraseña se solicita en el diálogo.
- **Los valores son datos externos:** se escapan igual que el syslog recibido (una línea por fila, caracteres de control, marcas bidireccionales y separadores de línea como `\uXXXX`), y se muestran como texto, nunca como marcado.

## Inicios de sesión SSH y claves de host

Los archivos remotos (SSH/SFTP) manejan credenciales y servidores de terceros. Log Commander aplica reglas estrictas:

- **Claves de host:** se verifican contra `~/.ssh/known_hosts` (solo lectura, nunca se modifica) y la lista propia de la aplicación (`known_hosts` en la carpeta de configuración de la aplicación, legible solo por tu usuario). Una clave **desconocida** se muestra con su tipo y huella SHA256 (compárala, p. ej., con `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` en el servidor); solo al pulsar “Confiar y conectar” se guarda exactamente esa clave. Una clave **modificada** (o de otro tipo distinto al registrado) interrumpe la conexión: no existe ningún botón de “conectar de todos modos”. Comprueba el servidor y elimina la línea antigua manualmente. Una clave marcada con `@revoked`, una línea `@cert-authority` para el host (los certificados de host no son compatibles), una entrada cuya clave no pueda leerse o un archivo `known_hosts` ilegible también detienen la conexión indicando el motivo. La aplicación analiza `known_hosts` igual que OpenSSH (cualquier espacio en blanco, listas de hosts, patrones con `*`/`?`/`!`, `[host]:puerto`, hosts con hash y nombres de host sin distinguir mayúsculas/minúsculas). La clave de host se comprueba antes de pedir contraseña y de nuevo en cada reconexión.
- **Inicios de sesión:** primero el agente SSH (`SSH_AUTH_SOCK`; en Windows, el agente OpenSSH y luego Pageant), un archivo de clave (pidiendo su frase de paso si tiene) o una contraseña. Las contraseñas y frases de paso se piden en el diálogo y se mantienen en memoria solo mientras la conexión sigue viva (para reconectar). “Recordar en el llavero del sistema” las guarda en el llavero del sistema operativo (Llavero de macOS, Administrador de credenciales de Windows, Secret Service en Linux) —solo si está marcado y tras un acceso correcto—; “Olvidar guardados” las elimina. Nunca se escriben en la configuración, espacios de trabajo, logs ni mensajes de error. Un inicio de sesión rechazado no se reintenta automáticamente (evitando bloquear cuentas). Con el agente, se ofrecen primero las claves de los `IdentityFile` del host, hasta un máximo de seis. (La biblioteca SSH mantiene su propia copia de la contraseña durante el inicio de sesión que no se borra de memoria; las copias de la aplicación sí se limpian.)
- **Solo SFTP:** la aplicación solicita únicamente el subsistema SFTP y nada más —sin shell, sin ejecución de comandos, sin reenvío de puertos ni de agente— y rechaza cualquier canal que el servidor intente abrir hacia ella.
- **`~/.ssh/config`:** se leen `Host` (con `*`, `?`, `!`), `HostName`, `User`, `Port`, `IdentityFile` e `Include`; los bloques `Match` se omiten y `ProxyCommand`, `ProxyJump`, `LocalCommand` y `KnownHostsCommand` nunca se ejecutan (un host con proxy se informa como no compatible).
- **Los espacios de trabajo y conexiones guardadas** almacenan host, usuario, puerto, ruta, tipo de inicio de sesión y punto de inicio, pero nunca un secreto (un espacio de trabajo ni siquiera guarda el archivo de clave). Al abrir un espacio de trabajo nunca se conecta por sí solo: un archivo remoto aparece desmarcado en la confirmación, y cualquier clave de host o contraseña necesaria se solicita en el diálogo.
- **El contenido remoto son datos externos:** cada línea se decodifica (UTF-8, UTF-16, Latin-1), se eliminan los colores ANSI y se escapan caracteres de control, marcas bidireccionales y separadores de línea (`\xNN`, `\u{XXXX}`) antes de llegar al spool; las líneas de más de 1 MB se recortan y se marcan.

## Control de IA (MCP)

Configuración → Control de IA (MCP) → “Permitir que una IA … lea y controle Log Commander”, y luego conecta tu aplicación de IA con el comando que muestra la configuración, por ejemplo para Claude Code:

```bash
claude mcp add --scope user log-commander -- "/Applications/Log Commander.app/Contents/MacOS/log-commander-mcp"
```

Después puedes preguntar cosas como “¿Qué falló en app.log en los últimos 30 minutos?”, “Abre una pestaña con todas las peticiones más lentas de 500 ms sin los health checks” o “Vigila el log y avísame cuando aparezca OutOfMemory”. Dispone de 31 herramientas en tres niveles: lectura (sin efectos visibles), cambios de vista (pestañas de filtro, notas que comienzan por `KI: `, marcadores —visibles y reversibles por ti—) y propuestas (abrir archivos, exportar, un campo nuevo) que esperan tu respuesta en un diálogo. No existe ninguna herramienta para fuentes, contraseñas, configuración, portapapeles ni archivos arbitrarios. Lo que la IA lee se envía a su proveedor: oculta las pestañas sensibles (barra de estado → IA); los secretos conocidos se enmascaran. Detalles, listado completo de herramientas y modelo de seguridad: [docs/es/mcp.md](docs/es/mcp.md).

## Instalación

Los paquetes para cada plataforma se compilan mediante el [flujo de publicación](.github/workflows/release.yml). La aplicación de macOS está firmada con un Apple Developer ID y notarizada por Apple. Los instaladores de Windows aún no están firmados: SmartScreen → Más información → Ejecutar de todas formas.

**Actualizaciones:** Ayuda → Buscar actualizaciones… consulta GitHub para comprobar la última versión y, si hay una más reciente, muestra un enlace a su página en la barra de estado. No se descarga ni instala nada. La aplicación no consulta por su cuenta salvo que actives «Buscar una versión más reciente al iniciar» en la configuración (desactivado por defecto, como máximo una vez al día). La solicitud va a `api.github.com` y solo envía la versión de la aplicación.

## Uso

```bash
log-commander /var/log/app.log /var/log/other.log
```

Cada atajo listado a continuación es una acción con un identificador estable y puede cambiarse en la aplicación: **Ayuda → Atajos de teclado…**, `Cmd/Ctrl+Shift+K`, o `?` para una vista general (buscar, grabar, quitar y restablecer; tus propios atajos se guardan en la configuración y también aparecen en los menús nativos). La tabla contiene los valores predeterminados y se genera a partir de los mapas de teclas (`src/app/core/actions/keymaps/*.json`) mediante `node scripts/keymap-table.mjs`; `npm run check` falla si queda desactualizada. Las teclas simples solo actúan en el log, no en campos de texto, diálogos ni en los controles específicos indicados más abajo.

| Tecla | Acción |
|---|---|
| `Cmd/Ctrl+O` | Abrir un archivo |
| `Cmd/Ctrl+Shift+O` | Escribir o pegar una ruta para abrirla (`~` funciona) |
| `Cmd/Ctrl+Shift+L` | Abrir una fuente: recibir syslog por UDP/TCP o una consulta de base de datos (clase “Base de datos”) |
| `Cmd/Ctrl+Shift+H` | Abrir un archivo remoto por SSH/SFTP |
| `Cmd/Ctrl+Shift+M` | Combinar archivos en una sola pestaña, ordenados por hora |
| `Cmd/Ctrl+Shift+E` | Exportar la selección, la vista o el archivo |
| – | Abrir un espacio de trabajo (`.lcw`) |
| – | Guardar el espacio de trabajo: archivos, pestañas de filtro, marcadores, notas y diseño |
| `Cmd/Ctrl+,` | Configuración |
| `Cmd/Ctrl+W` | Cerrar la pestaña |
| `Ctrl+Tab` | Pestaña siguiente |
| `Ctrl+Shift+Tab` | Pestaña anterior |
| `Cmd/Ctrl+Shift+T` | Abrir el resultado de la pestaña como una nueva pestaña de filtro para seguir filtrando allí (`T` en un filtro del árbol) |
| `Cmd/Ctrl+B` | Mostrar u ocultar la barra lateral |
| `Cmd/Ctrl+Shift+D` | Dashboard de la pestaña, o volver al log |
| `T` | Columnas o líneas sin formato |
| `D` | Panel de detalles con la entrada completa (también doble clic en una línea); dentro de él, las flechas desplazan el panel |
| `Z` | Mostrar u ocultar la línea de tiempo encima del log |
| `Shift+F10`, `ContextMenu` | Menú de columnas (mostrar, ocultar, mover, redimensionar, restablecer) |
| `Cmd/Ctrl+Alt+T` | Selector de esquema de color (las flechas prueban, `Enter` confirma, `Esc` revierte) |
| `End`, `F` | Ir al final y seguir |
| `Space` | Pausar o reanudar el seguimiento |
| `P` | Congelar: pausar o reanudar la lectura del archivo de esta pestaña |
| `Home` | Ir a la primera línea |
| `PageUp` | Subir una página |
| `PageDown` | Bajar una página |
| `↑` | Con selección: entrada anterior (una traza de pila cuenta como una), desplazándola a la vista; sin selección: subir una línea |
| `↓` | Con selección: entrada siguiente; sin selección: bajar una línea |
| `E` | Error siguiente (ERROR, FATAL) en la vista; se mantiene la selección |
| `Shift+E` | Error anterior |
| `W` | Advertencia siguiente o más grave |
| `Shift+W` | Advertencia anterior o más grave |
| `N` | Marcador siguiente |
| `Shift+N` | Marcador anterior |
| `Cmd/Ctrl+C` | Copiar las líneas seleccionadas (el texto marcado se copia directamente) |
| `Esc` | Quitar texto marcado en el log y luego la selección |
| `Shift+↑` | Ampliar la selección una entrada hacia arriba (o reducirla) |
| `Shift+↓` | Ampliar la selección una entrada hacia abajo (o reducirla) |
| `Enter` | Panel de detalles para la selección (permanece abierto si ya lo está) |
| `M` | Añadir o quitar marcador en la entrada seleccionada |
| `Shift+M` | Nota en la entrada seleccionada (escribir, editar, eliminar) |
| `G` | Ver línea seleccionada en el log completo (se levanta el filtro guardándolo, también el árbol de filtros); de nuevo: volver al filtro |
| `I` | Filtrar por el texto marcado (árbol de filtros); también con clic derecho sobre una línea |
| `Shift+I` | Excluir el texto marcado |
| `>` | Sección desde la entrada seleccionada (árbol de filtros) |
| `<` | Sección hasta la entrada seleccionada |
| `Cmd/Ctrl+F` | Búsqueda |
| `Enter` | En el campo de búsqueda: coincidencia siguiente |
| `Shift+Enter` | En el campo de búsqueda: coincidencia anterior |
| `Esc` | En el campo de búsqueda: limpiarlo |
| `Cmd/Ctrl+Shift+K` | Atajos de teclado: ver, grabar, quitar, restablecer (también Ayuda → Atajos de teclado…) |
| `?` | Vista general de los atajos de teclado |
| – | Consultar en GitHub si existe una versión más reciente (sin tecla predeterminada; también Ayuda → Buscar actualizaciones…) |
| – | Mostrar el historial de control de IA (sin tecla predeterminada) |
| – | Desconectar la IA (sin tecla predeterminada) |
| – | Ocultar la pestaña en primer plano para la IA o volver a mostrarla (sin tecla predeterminada) |

Las teclas de los controles individuales son fijas y pertenecen a cada uno:

| Tecla | Dónde | Acción |
|---|---|---|
| `←`, `→`, `Shift+←/→`, `Home`, `End`, `Enter`, `+`, `-`, `Esc` | Línea de tiempo | Mover el cursor, marcar una ventana, saltar a esa hora, hacer zoom, descartar la ventana |
| `↑`, `↓`, `Home`, `End` (`Shift`: pasos más grandes), doble clic | Barras separadoras entre paneles | Alto del panel de detalles, ancho de la barra lateral (predeterminado) |
| `↑`, `↓`, `←`, `→`, `Home`, `End`, `Enter`, `Space`, `Delete` | Árbol | Moverse, abrir y cerrar nodos; activar; `Enter` sobre “Filtro activo” lo guarda; eliminar un filtro |
| `A`, `Shift+A`, `T`, `N`, `Alt+↑`, `Alt+↓` | Árbol | Añadir una condición o un grupo, abrir un filtro como nueva pestaña, negar, mover entre hermanos |
| `←`, `→`, `Home`, `End`, `Enter` | Gráfico del dashboard | Elegir un punto (valores en la leyenda), saltar a su primera línea |
| `Cmd/Ctrl+Enter` | SQL de un panel, nota | Ejecutar la consulta, guardar la nota |
| `↑`, `↓`, `Enter`, `Esc` | Menús, diálogos | Elegir, confirmar, cerrar |
| Clic, `Shift`+clic | Log | Seleccionar una entrada o un rango (si el panel de detalles está abierto, la sigue) |
| Clic | Barra de resumen | Ir a la siguiente entrada marcada desde ahí, a un marcador, a la selección o a esa posición |

## Desarrollo

Requiere Node ≥ 22, Rust estable y los [requisitos previos de Tauri](https://tauri.app/start/prerequisites/).

```bash
npm install
```

```bash
npm run tauri:dev
```

(`cargo tauri dev` también funciona una vez ejecutado `cargo install tauri-cli`.) `npm run check` ejecuta todo excepto la prueba de extremo a extremo; `npm run e2e` ejecuta la aplicación real con un archivo de log real. Detalles: [CLAUDE.md](CLAUDE.md).

Pruébalo con datos en vivo:

```bash
npm run demo:log     # escribe en /tmp/app.log, detener con Ctrl+C
npm run demo:app     # en una segunda terminal: abre la aplicación con ese archivo
npm run demo:clean   # elimina los archivos al terminar (macOS, Linux)
```

Para otros datos, usa `npm run gen-log -- /tmp/app.log` con `--rate N`, `--format spring|python|json|nginx`, `--rotate-every N`, `--truncate-every N`, `--lines N`, `--stack 0..1`. Hay archivos de ejemplo en [`samples/`](samples/).

## Rendimiento

Medido en un Mac con Apple Silicon, compilación release, con `cargo test --release --test tail_integration -- --ignored --nocapture measure_` (500 MB, 5,1 millones de líneas):

| | |
|---|---|
| Primeras líneas | 25 ms |
| Indexado completo | 2,2 s |
| Índice en RAM | 78 MB |
| Filtro de nivel sobre todas las líneas | 15 ms |
| Búsqueda de texto completo sobre todas las líneas | 0,7 s |
| Árbol de filtros con 1 / 5 / 20 condiciones de texto | 0,8 / 0,8 / 1,0 s |
| `get_lines`, 200 líneas en una posición aleatoria | 43 µs |
| `get_overview` (800 px, 1000 marcadores) | 0,3 ms |
| `find_level`, sin FATAL en 5,1 millones de líneas | 0,13 ms |
| `get_timeline` (1000 cubetas) / `position_at_time` | 0,6 ms / 0,13 ms |
| `get_lines`, 5000 líneas con 0 / 4 / 16 campos extraídos (`extract_integration`) | 7,8 / 11,8 / 12,8 ms |
| Base de datos del dashboard: construcción / tamaño (solo números) / errores por minuto (`report_integration`) | 12,8 s / 226 MB / 1,0 s |
| Lectura y filtrado con 1 / 4 / 8 pestañas de filtro abiertas (`views_integration`) | 2,2 / 3,6 / 4,6 s |
| Exportación de todas las líneas en texto / CSV con 5 columnas (`export_integration`) | 0,55 / 9,8 s |

A 10 000 líneas por segundo, el bucle de eventos de la interfaz nunca estuvo bloqueado más de 8 ms (compilación debug, `npm run e2e`).

## Licencia

[MIT](LICENSE) © Marc Kronberg
