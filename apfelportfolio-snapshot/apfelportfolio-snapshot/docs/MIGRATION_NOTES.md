# MIGRATION_NOTES – Apfelportfolio Python/Streamlit → TypeScript

Stand: Phase 6 abgeschlossen, Unterordner aufgelöst (Web-Version in der Repo-Wurzel, alter Code unter `legacy/`), erste Entscheidungen des Projektteams umgesetzt (Abschnitt 3m). Offen: Test auf einem echten Rechner. Wird fortgeschrieben.

---

## 1. Zuordnung alt → neu

| Alt (Python, jetzt `legacy/`) | Neu (Repo-Wurzel; bis zum Umzug lag sie in einem Unterordner) | Status |
|---|---|---|
| `src/apfelportfolio/domain/models.py` | `src/domain/models.ts` | **erledigt (Phase 2)** |
| – (Zufall war in den Level-Klassen) | `src/domain/wuerfel.ts` | **erledigt (Phase 2)** |
| Python-Builtins `round()`, `int()`, `f"{x:.Nf}"` | `src/domain/runden.ts` | **erledigt (Phase 2)** |
| Python-Builtin `sum()` (≥ 3.12) | `src/domain/summe.ts` | **erledigt (Phase 2)** |
| Python `repr(float)` / `str(int)` in Fehlermeldungen | `src/domain/pythonText.ts` | **erledigt (Phase 2)** |
| `ValueError` u. a. | `src/domain/fehler.ts` | **erledigt (Phase 2)** |
| `src/apfelportfolio/levels/base.py` | `src/levels/base.ts` | **erledigt (Phase 2)** |
| `src/apfelportfolio/levels/level1_grundlast.py` | `src/levels/level1Grundlast.ts` | **erledigt (Phase 2)** |
| Slider-Grenzen aus `ui/pages/1_spielen.py` (`main()`) | `eingabegrenzen_level1` in `src/levels/level1Grundlast.ts` | **erledigt (Phase 2)** |
| Tagesablauf aus `1_spielen.py` / `level_2.py` (welche Level-Methode wann) | `src/levels/registry.ts` (`SpielLevel`, Adapter, `LEVEL_REGISTRY`) | **erledigt (Phase 3)** |
| `src/apfelportfolio/levels/level2_ereignisse.py` (Level-Klasse, `Ereignis`, `Effekt`, `waehle_ereignis`) | `src/levels/level2Ereignisse.ts` | **erledigt (Phase 3)** |
| `Tageskontext`, `_skaliere_*`, `EFFEKT_FUNKTIONEN`, `IMPORTEUR_SLIDER_MAX` | `src/levels/effekte.ts` | **erledigt (Phase 3)** |
| `STANDARD_EREIGNISSE` | `config/ereignisse.json` (exportiert mit `tools/ereignisse_exportieren.py`) | **erledigt (Phase 3)** |
| Slider-Grenzen aus `ui/pages/level_2.py` (`main()`) | `eingabegrenzen_level2` in `src/levels/level2Ereignisse.ts` | **erledigt (Phase 3)** |
| `src/apfelportfolio/dashboard/kpis.py` | `src/dashboard/kpis.ts` | **erledigt (Phase 4)** |
| pandas `mean()`/`std()` (intern numpy `sum`) | `numpySumme` in `src/domain/summe.ts` + Hilfsfunktionen in `kpis.ts` | **erledigt (Phase 4)** |
| `src/apfelportfolio/data/schema.py` (`LogZeile`, `LOG_SPALTEN`) + Aufbau der LogZeile in `1_spielen.py`/`level_2.py` | `src/storage/schema.ts` (+ Spielstand-Format) | **erledigt (Phase 5)** |
| `src/apfelportfolio/data/repository.py` (`LogRepository`) | `src/storage/repository.ts` (Auswertung) + `src/storage/speicher.ts`/`ordnerSpeicher.ts`/`dateiSpeicher.ts` (Ablage) | **erledigt (Phase 5)** |
| `src/apfelportfolio/data/players.py` | `src/storage/spieler.ts` | **erledigt (Phase 5)** |
| – (Ordner merken) | `src/storage/ordnerMerken.ts` | **erledigt (Phase 5)** |
| `data_store/spiellog.csv` | `spielstaende/*.json` im gemeinsamen Ordner; einmalig `tools/spiellog_migrieren.py` | **erledigt (Phase 5)** |
| `src/apfelportfolio/data/specs_repository.py` (`RegelwerkRepository`) | `src/config/laden.ts`, `src/config/pruefung.ts` | **erledigt (Phase 5)** |
| Python `str.strip/lower`, `len(str)`, `sorted(str)` | `src/domain/pythonString.ts` | **erledigt (Phase 5)** |
| `src/apfelportfolio/content/translations.py` | `src/content/translations.ts` | **erledigt (Phase 6/1)** |
| `app.py` (Navigation, `set_page_config`) | `src/ui/App.tsx`, `src/main.tsx` | **erledigt (Phase 6/1)** |
| `ui/pages/1_spielen.py` + `ui/pages/level_2.py` | `src/ui/pages/Spielen.tsx` (eine Seite für alle Level) | **erledigt (Phase 6/1)** |
| `st.session_state` (Spielseiten) | `src/state/spielzustand.ts`, Widget-Verhalten `src/state/widgetZustand.ts` | **erledigt (Phase 6/1)** |
| `ui/components.py` (`zeige_kopfzeile`, `zeige_uebersetzungstabelle`) | `src/ui/components/allgemein.tsx` | **erledigt (Phase 6/1)** |
| Streamlit-Grundelemente (`st.title`, `st.expander`, `st.slider`, …) | `src/ui/components/streamlit.tsx`, `src/ui/styles.css` | **erledigt (Phase 6/1)** |
| `ui/components.py` (`render_player_selector`, im Original ungenutzt) | – (nicht übernommen; die vorläufige Auswahl aus Durchlauf 1 ist durch die echte Startseite ersetzt) | entfällt |
| – (Speicherort wählen) | `src/ui/components/SpeicherLeiste.tsx`, `src/ui/speicherVerbindung.ts` | **erledigt (Phase 6/1)** |
| `ui/pages/3_ranking.py` (Anzeige) | `src/ui/pages/Ranking.tsx`, Diagramm `src/ui/charts/verlauf.ts` | **erledigt (Phase 6/2)** |
| `ui/pages/3_ranking.py` (`_highscores_je_level`, `_badge_icons`, Statistik, Verlauf) | `src/dashboard/ranking.ts` | **erledigt (Phase 6/2)** |
| Plotly (`st.plotly_chart`) | Vega-Lite über `src/ui/components/VegaDiagramm.tsx` | **erledigt (Phase 6/2)** |
| `ui/pages/2_dashboard.py` (Anzeige) | `src/ui/pages/Dashboard.tsx`, Diagramme `src/ui/charts/dashboard.ts` | **erledigt (Phase 6/3)** |
| `ui/pages/2_dashboard.py` (Profil, Level-Auswahl, Balkenfarben, Klassenzahl) | `src/dashboard/dashboard.ts` | **erledigt (Phase 6/3)** |
| `ui/pages/home.py` (Anzeige) | `src/ui/pages/Home.tsx` | **erledigt (Phase 6/4)** |
| `ui/pages/home.py` (`_spieler_kennzahlen`) | `src/dashboard/spielerKennzahlen.ts` | **erledigt (Phase 6/4)** |
| `ui/pages/4_tutorial.py` (Anzeige, Ablauf) | `src/ui/pages/Tutorial.tsx` | **erledigt (Phase 6/5)** |
| `ui/pages/4_tutorial.py` (`SCHRITTE`) | `src/content/texte/tutorial.md` (exportiert mit `tools/texte_exportieren.py`), gelesen von `src/content/tutorial.ts` | **erledigt (Phase 6/5)** |
| `st.switch_page` | `src/ui/navigation.ts` | **erledigt (Phase 6/5)** |
| `ui/pages/5_wiki.py` (Anzeige, Kapitelwahl) | `src/ui/pages/Wiki.tsx`, Diagramme `src/ui/charts/wiki.ts` | **erledigt (Phase 6/6)** |
| `ui/pages/5_wiki.py` (`KAPITEL`, `REIHENFOLGE`) | `src/content/texte/wiki.md` (exportiert), gelesen von `src/content/wiki.ts` | **erledigt (Phase 6/6)** |
| `ui/pages/6_regelwerk.py` | `src/ui/pages/Regelwerk.tsx`, Zahlenfeld `Zahlfeld` in `src/ui/components/streamlit.tsx`, Speichern über `Spielzustand.uebernimm_regelwerk` | **erledigt (Phase 6/7)** |
| – (`src/content/texte/regelwerk.md` aus der Zielstruktur) | entfällt: Die Regelwerk-Seite hat keinen redaktionellen Fließtext, nur Feldbeschriftungen (direkt in `Regelwerk.tsx`) | entfällt |
| `tasks.py`, `spec/*` (PyInstaller) | `package.json`, `vite.config.ts`, `.gitlab-ci.yml` | **erledigt (Phase 1)** |
| `src/apfelportfolio/version.py` (leer) | `src/version.ts` (aus `package.json`) | **erledigt (Phase 1)** |
| `config/config.json` | `config/config.json` (Kopie, eingebaute Standardwerte) | kopiert (Phase 1), Laden in Phase 5 |
| – | `tools/referenz_erzeugen.py`, `tests/referenz/*.json` | **erledigt (Phase 0)** |
| – (neu: Tagesdetails, Preisstufen, Wochenanalyse) | `src/dashboard/wochenanalyse.ts`, Test `tests/wochenanalyse.test.ts` | **neu (Abweichung 41)** |
| – (neu: Tageskacheln mit Detailabrechnung) | `src/ui/components/Wochenansicht.tsx` | **neu (Abweichung 45)** |
| – (neu: Spielerprofil in der Kopfzeile) | `src/ui/components/Spielerprofil.tsx`, Avatar `src/ui/components/avatar.tsx` | **neu (Abweichung 44)** |
| – (neu: geführte Tour auf der Spielseite) | `src/ui/components/Tour.tsx` | **neu (Abweichung 46)** |
| – (neu: Diagramme der Wochenanalyse) | `src/ui/charts/woche.ts` | **neu (Abweichung 47)** |

---

## 2. Phase 0 – Änderungen am Python-Code (Legacy)

Einzige Eingriffe in den alten Code, alle verhaltensneutral:

- `levels/level1_grundlast.py`
  - `erzeuge_tagesmarkt(self, w1: int | None = None)`
  - `erzeuge_tagesnachfrage(self, baeckerei_menge: int | None = None)`
- `levels/level2_ereignisse.py`
  - `waehle_ereignis(ereignisse=..., ereignis_index: int | None = None)`
  - `Level2Ereignisse.erzeuge_tagesmarkt(w1=None)`, `erzeuge_tagesnachfrage(baeckerei_menge=None)`,
    `erzeuge_ereignis(ereignis_index=None)` reichen durch.
- Ohne Parameter läuft exakt der alte Code-Pfad (`random.randint` / `random.choice`, gleiche
  Reihenfolge, gleicher Zufallsverbrauch). Geprüft durch `tests/test_wuerfel_parameter.py`
  (neu, 10 Tests): Seed-Vergleich gegen einen Nachbau der alten Logik, unveränderter
  `random`-Zustand bei vorgegebenen Werten, ganze Woche gewürfelt == vorgegeben.
- **Tests / `testpaths`:** Vor Phase 0 gab es keinen Ordner `tests/` – `testpaths = ["tests"]`
  in `pyproject.toml` zeigte ins Leere, pytest fand 0 Tests. Im Wurzelverzeichnis liegt eine
  Datei `test` (nur ein Zeilenumbruch, vermutlich Überbleibsel aus dem Commit „Create test“).
  Mit dem neuen Ordner `tests/` passt `testpaths` jetzt; `pyproject.toml` blieb unverändert.

### Referenzdaten (`tests/referenz/`)

Erzeugt mit `python3 tools/referenz_erzeugen.py` (Python 3.13). Format siehe Docstring des Skripts.

| Datei | Fälle | Schritte | Fehlerschritte |
|---|---|---|---|
| `level1_wochen.json` (Regelwerk aus `config/config.json`, Seed 1000001) | 300 | 1500 | 0 |
| `level1_wochen_standardregelwerk.json` (`Regelwerk()`-Defaults) | 50 | 250 | 0 |
| `level1_grenzfaelle.json` | 30 | 156 | 6 |
| `level2_wochen.json` (Regelwerk aus `config/config.json`, Seed 2000002) | 300 | 1518 | 18 |
| `level2_wochen_standardregelwerk.json` | 50 | 251 | 1 |
| `level2_grenzfaelle.json` | 42 | 222 | 12 |

- Ein „Schritt“ = ein Klick auf „Handel abschließen“. Schlägt er mit `ValueError` fehl, folgt
  ein weiterer Schritt für denselben Tag mit denselben Würfelwerten (wie in Streamlit, wo die
  Session nach dem Fehler erhalten bleibt). `zustand_danach` hält den Level-Zustand auch nach
  Fehlern fest.
- Spielerentscheidungen in den Zufallswochen halten die Slider-Grenzen der Oberfläche exakt ein
  (`ui_grenzen` je Schritt; `null` = Slider ausgeblendet).
- Ausgabe ist deterministisch (kein Zeitstempel, SHA-256 der Legacy-Quellen statt Commit-Hash).
  `python3 tools/referenz_erzeugen.py --pruefen` vergleicht die eingecheckten Dateien mit einer
  Neuberechnung; ohne `--pruefen` verweigert das Skript das Überschreiben vorhandener Dateien.
- Zahlen sind als Python-`repr` gespeichert (exakter Round-Trip nach IEEE-754-double). Es kommen
  keine negativen Nullen, NaN oder Infinity vor. Ganzzahlige Regelwerkswerte aus `config.json`
  (z. B. `schulessen_menge: 90`) bleiben in Python `int` und erscheinen als `90`, nicht `90.0` –
  für TypeScript ohne Bedeutung.

---

## 3. Phase 1 – Gerüst

- **Abhängigkeiten** (exakt gepinnt, jeweils die neueste mindestens zwei Wochen alte
  Version): preact 11.1.1, vega 6.4.0, vega-lite 6.5.0, vega-embed 7.3.0, marked 18.1.3,
  vite 8.3.5, vite-plugin-singlefile 2.3.4, typescript 7.0.2, vitest **5.1.1**.
  Ausnahme vitest: 5.1.0 (und 4.1.12) lassen sich mit npm 10 nicht installieren
  (interner npm-Fehler `Cannot read properties of null (reading 'edgesOut')` bei der
  Peer-Auflösung); 5.1.1 (18.11.2026) behebt das.
- **JSX ohne Preact-Plugin:** `@preact/preset-vite` ist nicht erlaubt; Vite 8 transformiert
  JSX mit Oxc (`oxc.jsx.importSource = "preact"`), TypeScript mit `jsxImportSource`.
  Folge: kein Hot-Reload auf Komponentenebene im Dev-Server (voller Reload) – für den
  Build ohne Bedeutung.
- **Keine Node-Typen:** `@types/node` ist nicht erlaubt. Tests und `vite.config.ts` nutzen
  deshalb keine `node:`-Module, sondern JSON-Import und `import.meta.glob` (Vite-Typen).
  Einzige Node-Skripte sind `tools/*.mjs` (reines JavaScript, nicht typgeprüft).
- **Build:** `dist/index.html` mit allem eingebettet (geprüft: eine Datei, keine externen
  Verweise, startet per `file://` aus beliebigem Ordner ohne Konsolenfehler und ohne
  Netzwerkanfragen).
- **Referenzschutz:** `tools/referenz.sha256` (außerhalb von `tests/referenz/`) +
  `tools/referenz_pruefen.mjs`. Prüft Prüfsummen in beide Richtungen und – mit
  `REFERENZ_BASIS_SHA` (in CI: Basis des Merge Requests bzw. vorheriger Commit) – dass seit
  diesem Commit weder Referenzdateien noch die Prüfsummenliste geändert, gelöscht oder
  umbenannt wurden. Getestet: geänderte, neue, fehlende Datei sowie gemeinsame
  Manipulation von Referenzdatei und Prüfsummenliste werden erkannt.
- **Pipeline aus dem Unterordner:** GitLab liest `.gitlab-ci.yml` nur aus dem
  Repo-Wurzelverzeichnis, außer der Pfad wird in den Projekteinstellungen umgestellt.
  Die Jobs wechseln per Variable `WEB_DIR` ins richtige Verzeichnis (Standard `.`).
- **Leere Module:** Jede Datei der Zielstruktur existiert mit Kopfkommentar (Zweck,
  Python-Quelle, Phase). Zusätzlich `src/levels/registry.ts` (Architektur-Vorgabe).
  `config/ereignisse.json` folgt in Phase 3, die Level-/KPI-/Storage-Tests in ihren Phasen
  (eine leere Testdatei würde Vitest scheitern lassen). `tests/geruest.test.ts` prüft
  Version und Lesbarkeit der Referenzdaten.

---

## 3a. Phase 2 – Modelle und Level 1

- **Ergebnis:** Alle 380 Level-1-Referenzfälle (1.906 Schritte inkl. 6 Fehlerschritten)
  stimmen exakt überein – Tagesmarkt, Nachfrage, Slider-Grenzen, jede Tagesabrechnung,
  Fehlermeldungen (wörtlich), Level-Zustand nach jedem Schritt (auch nach Fehlern) und
  Wochenergebnis. Vergleich ohne Toleranz (`toEqual`, Object.is-Semantik).
- **Gegenprobe (Mutationstests, nicht eingecheckt):** Eingebaute Fehler werden erkannt –
  „reparierter“ Mosterei-Doppelabzug (374 rote Tests), naive Summe im Wochenergebnis (110),
  vertauschte Summanden im Erlös (139), `Math.round` statt `:.0f` in der Fehlermeldung (5,
  erst durch die Zusatztests in `tests/level1Zusatz.test.ts`).
- **Python-Bausteine** mit eigenen Soll-Daten aus Python (`tools/python_builtins_erzeugen.py`
  → `tests/daten/python_builtins.json`, ~17.700 Fälle, liegt bewusst nicht unter
  `tests/referenz/`): `round(x)`, `round(x, n)` (inkl. Gleichstände wie 0.125 → 0.12,
  2.675 → 2.67, Überlauf), `int()`, `f"{x:.Nf}"` (inkl. `-0`), `repr(float)`, `sum()`.
- **`sum()` ist nicht trivial:** Seit Python 3.12 summiert CPython floats kompensiert
  (Neumaier). Eine einfache Schleife ergäbe bei 196 von 680 Referenzwochen ein
  abweichendes Wochenergebnis (letzte Binärstellen). Alle `sum()`-Stellen nutzen daher
  `pythonSumme`.
- **Zusatztests mit Python-Soll** (`tests/level1Zusatz.test.ts`): halbzahlige Bestände in
  Fehlermeldungen (`122.5` → „122“, `-0.5` → „-0“), nicht ganzzahliges Wochenmarkt-Limit,
  Slider-Grenze ohne negative Null. Soll-Werte aus einem Lauf des alten Python-Codes.

## 3b. Phase 3 – Level 2 und Level-Registry

- **Ergebnis:** Alle 392 Level-2-Referenzfälle (1.991 Schritte inkl. 31 Fehlerschritten)
  stimmen exakt – zusätzlich zu Level 1 auch Ereignis und Tageskontext je Schritt.
  Außerdem laufen alle 772 Referenzfälle beider Level ein zweites Mal über die gemeinsame
  Schnittstelle `SpielLevel` (`tests/registry.test.ts`). 841 Tests insgesamt.
- **Gegenprobe (Mutationstests, nicht eingecheckt):** int/float-Typ im Limit ignoriert
  („150“ statt „150.0“): 1 roter Test; Mosterei-Slider mit ereignisbereinigter Nachfrage
  „repariert“: 212; Zustimmung ignoriert: 91; Effekt `wochenmarkt_limit` wirkungslos: 156;
  Obstbauer-Menge nicht an Level 1 durchgereicht: 156.
- **`config/ereignisse.json`** wird per `tools/ereignisse_exportieren.py` aus
  `STANDARD_EREIGNISSE` erzeugt (`--pruefen` vergleicht). Reihenfolge = Würfel-Index, Texte
  wörtlich (inkl. „ae/oe/ue“-Schreibweise des Originals), `wert` immer ausgeschrieben.
- **Gemeinsame Schnittstelle (`src/levels/registry.ts`):** `SpielLevel` mit
  `wuerfle_tag` → `bereite_tag_vor` (bei jedem Umschalten der JA/NEIN-Entscheidung neu) →
  `eingabegrenzen` (bei jeder Slider-Bewegung neu) → `rechne_tag_ab`, dazu `neue_woche` und
  `setze_zustand` (für Spielstände, Phase 5). Die Adapter rufen die Level-Methoden in
  derselben Reihenfolge auf wie die Original-Seiten, ohne eigene Logik. Neue Level: Klasse +
  Adapter + Eintrag in `LEVEL_REGISTRY`, die Spielseite bleibt gleich.

## 3c. Phase 4 – Dashboard-KPIs

- **Ergebnis:** Alle 66 KPI-Szenarien stimmen exakt mit pandas überein (Durchschnitt, bestes/
  schlechtestes Ergebnis, Streuung, Verlaufsschwelle, Badges).
- **Soll-Werte** (`tools/kpi_referenz_erzeugen.py` → `tests/daten/kpi_referenz.json`) über die
  echte Kette der alten App: Log-Zeilen aus den 773 kompletten Referenzwochen (+4 Zeilen ohne
  Endergebnis, +1 Zusatzzeile) → altes `LogRepository.anhaengen` (CSV) → `alle_laden` /
  `fuer_level` / `fuer_spieler` → alte `kpis.py`. Szenarien: leer, alle (777 Zeilen),
  je Level, die ersten 0–12 sowie 127/128/129/136/200/257 Zeilen (Grenzen der paarweisen
  Summation), je Spieler und Spieler×Level, Fälle mit NaN. Die Datei liegt in `tests/daten/`,
  weil `tests/referenz/` eingefroren ist.
- **Was pandas wirklich rechnet** (pandas 3.0.5, numpy 2.5.3, ohne bottleneck), jeweils empirisch
  bestätigt:
  - `mean()`: numpy-Summe (Startwert 0, *paarweise* Summation in 8er-Blöcken, Rekursion ab 129
    Werten; NaN als 0 mitsummiert) / Anzahl gültiger Werte – 20.000 von 20.000 Fällen gleich.
  - `std()`: Zwei-Pass-Verfahren aus `nanvar` mit `(avg - x)**2`, das numpy als `x*x` rechnet –
    40.000 von 40.000 Fällen gleich. (Pythons `x**2` nutzt `pow()` und weicht davon ab;
    deshalb in TypeScript bewusst Multiplikation statt `Math.pow`/`**`.)
  - numpy summiert auch lange Arrays ohne Puffern paarweise (geprüft bis 50.000 Werte).
- **Gegenprobe (Mutationstests):** Python-`sum` statt numpy-Summe: 25 rote Tests; einfache
  Schleife: 34; NaN-Zeilen entfernt statt als 0 mitsummiert: 2. `Math.pow(x, 2)` statt `x*x`
  bleibt grün – in V8 ist das bitgleich (5 Mio. Stichproben); der JS-Standard erlaubt aber
  ungenaues `Math.pow`, daher bleibt die Multiplikation.
- **API:** Statt DataFrame bekommen die Funktionen ein Array von Zeilen mit `endergebnis`
  (`ErgebnisTabelle`); `len(df)`/`df.empty` zählen alle Zeilen (auch NaN), `mean/max/min/std`
  überspringen NaN – wie pandas.

## 3d. Phase 5 – Speicherung und Migration

- **Ablage im gemeinsamen Ordner** (vom Spielleiter einmal gewählt):
  ```
  <Ordner>/config.json                     Regelwerk (optional, sonst eingebaut)
  <Ordner>/spielstaende/<eine Datei je Spielwoche>.json
  ```
  Jede Woche ist eine eigene Datei (`<Startzeit>_<levelId>_<Spieler>_<id>.json`), geschrieben
  nur von der Sitzung, die sie angelegt hat – mehrere Azubis können gleichzeitig vom
  Netzlaufwerk spielen, ohne sich zu überschreiben (eine gemeinsame CSV/JSON wäre hier
  fehleranfällig). Gespeichert wird nach jedem Spieltag (`status: "laufend"`, mit Level-Zustand
  zum Fortsetzen) und nach dem Freitag mit Log-Zeile (`status: "abgeschlossen"`).
  `offener_tag` hält bereits gewürfelte Werte des laufenden Tages fest (Nutzung entscheidet
  Phase 6). Pflichtfelder laut Vorgabe: `formatVersion`, `levelId`, `appVersion`.
- **Laden prüft streng** (`pruefe_spielstand`) und meldet je Datei verständlich, was nicht stimmt
  (fremdes Format, neuere Formatversion, fehlende/falsche Felder, Widersprüche wie „laufend mit
  Log-Zeile“, doppelte Kennung). Eine kaputte Datei blockiert die anderen nicht.
- **Log-Auswertung** (`repository.ts`) liefert dieselbe Tabelle wie `LogRepository.alle_laden()`:
  nur abgeschlossene Wochen; Reihenfolge = migrierte Zeilen in CSV-Folge, danach nach
  Abschlusszeit. Leere Zahlen-Zellen werden wie in pandas zu NaN.
- **Wege:** `ordnerSpeicher` (File System Access API, Chrome/Edge) mit `ordnerMerken` (Ordner in
  IndexedDB, Schreibrecht bei Bedarf neu erbitten); `dateiSpeicher` als Rückfallebene (Dateien
  wählen; eine Sammeldatei mit allen Ständen + config.json herunterladen).
- **Geprüft:**
  - Alle 772 Referenzwochen werden über die Registry gespielt, nach jedem Tag gespeichert, nach
    Tag 2 aus der Datei in einer frischen Level-Instanz fortgesetzt; danach ist jede gespeicherte
    Tagesabrechnung bitgleich mit der Python-Referenz, die Log-Zeile ebenfalls (damit ist auch
    `log_zeile` aus Phase 0 jetzt abgedeckt).
  - In echtem Chromium (Origin Private File System, gleiche Schnittstelle wie ein gewählter
    Ordner): Speichern/Laden einer Woche bitgleich, Umlaut im Dateinamen, config.json.
  - Per `file://` geöffnet (Doppelklick): `isSecureContext = true`, `showDirectoryPicker` und
    IndexedDB vorhanden.
  - Gegenprobe: Zustand beim Fortsetzen nicht wiederhergestellt (3 rote Tests), migrierte
    Zeilen nicht zuerst (1), naive Summe für `rest_long_short` (1, Zusatzfall mit Python-Soll).
  - **Nicht prüfbar in dieser Umgebung:** der echte Ordner-Dialog, ein Windows-Netzlaufwerk
    und ob der gemerkte Ordner unter `file://` einen Browser-Neustart übersteht → in Phase 6
    auf einem echten Rechner prüfen.
- **Spiellog-Migration** (`tools/spiellog_migrieren.py`): je CSV-Zeile eine Datei
  `migriert_<zeile>_<levelId>_<Spieler>.json` (ohne Tagesdetails, mit Log-Zeile und den
  unveränderten Zelltexten). Zahlen = exakter Wert des CSV-Textes (Entscheidung zu offener
  Frage 8). Ungültige Zeilen werden übersprungen und begründet; nichts wird überschrieben;
  nach dem Schreiben wird alles zurückgelesen und gegen den CSV-Text geprüft. Bericht:
  Zeilenanzahl, Summen je Spieler alt/neu, 5 Stichproben nebeneinander (Beispiele:
  `tests/daten/migration/bericht_*.txt`). Echte `spiellog.csv`: 20/20 Zeilen, 0 Abweichungen,
  1 Endergebnis las die alte App eine Binärstelle anders, Summen je Spieler identisch.

## 3e. Phase 6, Durchlauf 1 – Seite „Spielen“ (Level 1 und 2)

- **Umfang:** Rahmen mit Reitern (Gruppen und Symbole wie `st.navigation` in `app.py`), Leiste für
  den Speicherort, Spielzustand, Spielseite für beide Level, vorläufige Spielerauswahl auf
  „Home“ (bis zu deren Durchlauf). Übrige Seiten zeigen einen Platzhalter.
- **Eine Seite für alle Level:** `Spielen.tsx` spricht die Level nur über `SpielLevel`
  (`registry.ts`) an. Unterschiede der Original-Seiten hängen an `hat_ereignisse`:
  Ereigniskarte, JA/NEIN-Schalter, Wetterkarte, „gesperrt“-Anzeige, „heute“- statt
  „fix“-Werte, Ereignistitel in der Wochenübersicht. Texte wörtlich aus beiden Seiten.
- **Geprüft:** Alle 772 Referenzwochen laufen über die Aktionen der Spielseite
  (`Spielzustand.schliesse_tag_ab` usw.) bitgleich (`tests/spielzustand.test.ts`). Im Browser
  (Chromium, per `file://`): Spieler anlegen inkl. Namensprüfung, komplette Level-1-Woche mit
  Ende-Meldung, Level 2 mit Ereignis-, Wetter- und Bedarfskarte, Seitentitel je Level, keine
  Konsolenfehler, keine Netzwerkzugriffe, keine horizontale Überlänge auf Handybreite.

### Nachgebildetes Streamlit-Verhalten (Spielseite)

| Streamlit | Nachbildung |
|---|---|
| Jede Eingabe startet das Skript neu (Rerun) | Jede Eingabe zeichnet die Seite neu; Tageskontext (Ereigniswirkung) und Slider-Grenzen werden dabei wie in `level_2.py` jedes Mal neu berechnet. |
| Slider ohne `key`: Wert bleibt, solange Beschriftung und Parameter (min/max/value) gleich sind | `WidgetZustand` bildet die Widget-ID aus Beschriftung + Parametern. Folge wie im Original: Importeur- und Wochenmarkt-Wert bleiben über „Handel abschließen“ hinweg stehen (auch über „Neue Woche starten“ mitten in der Woche). |
| Neue ID (z. B. anderes Maximum) → neues Widget mit Startwert | Mosterei-Slider springt auf 0, sobald sich sein Maximum ändert – also bei jeder Änderung von Importeur/Wochenmarkt (geprüft im Browser). Gleiches für den Importeur-Slider am Rabatt-Tag (Maximum 450). |
| Nicht angezeigte Widgets verlieren ihren Zustand | Am Donnerstag (kein Importeur-Slider), bei „Kein Überschuss“ (kein Mosterei-Slider) und am Wochenende (gar keine Slider) wird der Wert verworfen; danach beginnt der Slider bei 0. Seitenwechsel verwirft alle Slider-Werte (Seite wird neu aufgebaut). |
| `st.toggle(text, value=ereignis_zugestimmt)` | Schalter zeigt `ereignis_zugestimmt`; wird je neuem Tag auf „aus“ gesetzt. |
| `if tagesmarkt is None` → würfeln | Gewürfelt wird genau einmal je Tag (beim ersten Anzeigen bzw. nach „Handel abschließen“), Werte bleiben bis zum Abschluss – auch nach Neuladen (gespeichert als `offener_tag`). |
| Ausnahme (`ValueError`) in `_tag_abschliessen` → roter Fehlerkasten, Skript endet | Fehlerkasten „Das geht so nicht: …“ mit freundlichem Hinweis (seit 3m; vorher „ValueError: …“) unter dem Handelstisch, Wochenübersicht entfällt wie bei abgebrochenem Skript; Tag bleibt offen, Slider behalten ihre Werte; nächste Eingabe blendet den Kasten aus. Die Preishistorie wurde wie im Original schon vor der Abrechnung ergänzt. |
| `st.button` + `st.rerun()` | Knopf löst die Aktion aus und zeichnet neu. |
| `st.balloons()` | Ballon-Animation bei nicht-negativem Wochenergebnis (respektiert „reduzierte Bewegung“). |
| `st.slider` mit `min_value >= max_value` → `StreamlitAPIException` | Fehlermeldung an der Stelle des Sliders (z. B. bei Regelwerk-Limit 0). |
| `set_page_config(page_title, page_icon)` | Browser-Titel und -Symbol je Seite („Level 1 – Apfelportfolio“ 🍎, „Level 2 – Apfelportfolio“ 🌩️). |

## 3f. Phase 6, Durchlauf 2 – Seite „Ranking“

- **Berechnungen** (`src/dashboard/ranking.ts`) gegen Soll-Werte aus den ORIGINAL-Funktionen von
  `3_ranking.py` (`tools/ranking_referenz_erzeugen.py` → `tests/daten/ranking_referenz.json`;
  streamlit/plotly werden dafür durch Attrappen ersetzt). Daten: echte `spiellog.csv` + 120
  Referenzwochen auf 8 Spieler verteilt (inkl. „anna“/„Anna“/„Ärne“ für die Sortierung), über
  das alte `LogRepository` geschrieben und gelesen. Geprüft je Level: Bestenliste (Rang,
  Spieler, Ergebnis, Podium-/Kartentext), Badges je Spieler, eigene Statistik inkl.
  Meldungstext für jeden Spieler, Verlauf je Spieler.
- **Browser-Test** über den echten Ordner-Weg: Spielordner (Origin Private File System als
  Ersatz für den Ordnerdialog) mit den 20 migrierten Spielständen der echten `spiellog.csv`
  verbunden, Spieler „Anna“ gewählt: Podium (2.–1.–3.), Rangliste, Hervorhebung, Meldung
  „Platz 4 von 5 … 259.80 €“, Statistik-Kacheln, Diagramm erst beim Aufklappen, Level-2-Reiter;
  keine Fehler, keine Anfragen nach außen; Datumsachse auch in Zeitzone UTC−8 korrekt.
- **Diagramm:** Plotly → Vega-Lite (rote Linie 3 px, goldene Punkte, Fläche bis 0, Höhe 260,
  y-Titel „Endergebnis (€)“). Datum als UTC-Tag (keine Verschiebung durch die Zeitzone),
  Achsenmarken an ganzen Tagen, Tooltip mit Datum/Ergebnis. Die Datei wächst durch Vega auf
  rund 950 kB (gzip 325 kB).

### Nachgebildetes Streamlit-Verhalten (Ranking)

| Streamlit | Nachbildung |
|---|---|
| `repo.alle_laden()` bei jedem Seitenaufruf (Ergebnisse anderer Spieler erscheinen sofort) | Beim Öffnen der Seite werden alle Spielstände neu aus dem Ordner gelesen. |
| `st.tabs(["Level 1", "Level 2"])`: alle Reiter gezeichnet, Umschalten ohne Rerun | `Reiter`: beide Inhalte gezeichnet, nur der gewählte sichtbar; Zustand (z. B. aufgeklappter Verlauf) bleibt beim Umschalten. |
| `st.expander` mit `st.plotly_chart` | Diagramm wird erst beim Aufklappen gezeichnet (sonst Breite 0). |
| `layout="centered"` | schmale Seite (max. 760 px) wie im Original. |
| `set_page_config(page_title="Ranking – Apfelportfolio", page_icon="🥇")` | Browser-Titel/-Symbol. |

## 3g. Phase 6, Durchlauf 3 – Seite „Dashboard“

- **Berechnungen** (`src/dashboard/dashboard.ts` + KPIs aus `kpis.ts`) gegen Soll-Werte aus den
  Ausdrücken von `2_dashboard.py` mit den Original-KPI-Funktionen
  (`tools/dashboard_referenz_erzeugen.py` → `tests/daten/dashboard_referenz.json`; gleiche
  Log-Zeilen wie beim Ranking). Geprüft für 12 Spieler (inkl. einem ohne Durchläufe) und Level
  1–4: Profiltexte, alle vier KPI-Texte, Lernkurven-Schwelle und -Hinweis, Reihenfolge der
  Durchläufe, Balkenfarben, Histogramm-Klassenzahl (auch für 0–40), Achievements.
- **Browser-Test** über den Ordner-Weg mit 140 Spielständen: Profil und KPI-Texte für Level 1
  und 2 identisch mit den Python-Soll-Werten, drei Diagramme, Achievements frei/gesperrt,
  Hinweis für Level 3, Auswahl steht nach Seitenwechsel wieder auf „Level 1“, keine Fehler,
  keine Anfragen nach außen, keine Überbreite auf Handybreite.

### Nachgebildetes Streamlit-Verhalten (Dashboard)

| Streamlit | Nachbildung |
|---|---|
| `repo.alle_laden()` / `repo.fuer_level()` bei jedem Durchlauf | Spielstände werden beim Öffnen der Seite neu gelesen. |
| `st.selectbox("Level", options=[1, 2, 3, 4])` ohne `key`: Wert bleibt bei Reruns, Startwert „Level 1“; Seitenwechsel verwirft ihn | Auswahl lebt im Zustand der Seite; beim Wiederkommen „Level 1“. Level 3 und 4 sind wie im Original wählbar und zeigen „Noch keine Durchläufe …“. |
| `st.columns([3, 1])`, darin `st.columns(4)` bzw. `st.columns(2)` | gleiche Spaltenaufteilung; auf schmalen Bildschirmen untereinander. |
| `st.plotly_chart(use_container_width=True)` | Vega-Lite-Diagramme in voller Spaltenbreite. |
| `set_page_config(page_title="Dashboard – Apfelportfolio", page_icon="📊", layout="wide")` | Browser-Titel/-Symbol, Seitenbreite max. 1180 px wie im Original-CSS. |

## 3h. Phase 6, Durchlauf 4 – Seite „Home“

- **Händler-Kennzahlen** (`src/dashboard/spielerKennzahlen.ts`) gegen die ORIGINAL-Funktion
  `_spieler_kennzahlen` aus `home.py` (`tools/home_referenz_erzeugen.py` →
  `tests/daten/home_referenz.json`; gleiche Log-Zeilen wie beim Ranking, keine mehrdeutigen
  „letzten Zeilen“). Geprüft für 12 Spieler und das leere Log: Level-Anzeige, Bestergebnis,
  letzter Rang, letzter Gewinn, Wochen, Badges sowie die Texte von Karte und Vorschau.
- **Browser-Test:** ohne Ordner Händler gründen (Knopf erst nach Enter, Name bleibt im Feld),
  „Spiel starten“ mit Meldung und Ballons, die bei der nächsten Eingabe verschwinden; mit Ordner
  (140 Spielstände) 11 Karten ohne Abweichung zur Python-Referenz, Namensprüfung („anna “ →
  vergeben), Wechsel des aktiven Händlers samt Vorschau (#9 / 88.30 € / 3), Kartenreihenfolge auf
  Handybreite spaltenweise; keine Fehler, keine Anfragen nach außen.
- Die vorläufige Spielerauswahl aus Durchlauf 1 ist entfernt.

### Nachgebildetes Streamlit-Verhalten (Home)

| Streamlit | Nachbildung |
|---|---|
| `repo.alle_laden()` / `get_existing_players()` bei jedem Durchlauf | Spielstände werden beim Öffnen der Seite neu gelesen. |
| `st.columns(3)`, Karte *i* in Spalte *i* % 3; schmal: Spalten untereinander | drei echte Spalten mit derselben Verteilung; unter 640 px untereinander (Reihenfolge 1, 4, 7, …, 2, 5, … wie in Streamlit). |
| `st.text_input` übernimmt den Text erst bei Enter oder beim Verlassen des Feldes; der Wert bleibt bei Reruns stehen | Entwurf beim Tippen, Übernahme bei Enter/Verlassen; erst dann Prüfung, Warnung bzw. „✅ Gründen und loslegen“. Nach dem Gründen bleibt der Name im Feld. |
| `st.button("▶ Spiel starten", disabled=kein Spieler)` → `st.success` + `st.balloons()` nur in diesem Durchlauf | Meldung und Ballons nach dem Klick, verschwinden bei der nächsten Eingabe (Karte wählen, Name übernehmen). |
| Karten-Knopf → `current_player` setzen + `st.rerun()` | Knopf setzt den aktiven Händler; die Karte wird hervorgehoben, ihr Knopf zeigt „🎮 Aktiver Händler“ und ist deaktiviert. |
| `set_page_config(page_title="Apfelportfolio", page_icon="🍎", layout="centered")` | Browser-Titel/-Symbol, Seitenbreite max. 780 px wie im Original-CSS. |

## 3i. Phase 6, Durchlauf 5 – Seite „Tutorial“

- **Inhalt:** `SCHRITTE` (12 Schritte) wörtlich nach `src/content/texte/tutorial.md` exportiert
  (`tools/texte_exportieren.py`, `--pruefen` vergleicht); `tests/tutorial.test.ts` prüft, dass das
  Einlesen exakt den Python-Abzug ergibt.
- **Vergleich mit dem laufenden Original:** Die alte App lief in einer Hilfsumgebung (Streamlit
  1.67 im Scratchpad, Kopie des Repos, damit Log und Konfiguration unberührt bleiben). Gemessen:
  Der Tutorial-Schritt bleibt beim Seitenwechsel erhalten; berechnete Stile der Elemente.
  Befehl zum Nachstellen: `pip install streamlit pandas pyarrow altair plotly` in einer eigenen
  Umgebung, dann in einer Kopie des Repos `PYTHONPATH=src streamlit run app.py`.
- **Browser-Test** (`file://`): Schritt 1 mit deaktiviertem „Zurück“, Fortschrittspunkte
  (erledigt/aktuell/offen), Schritt bleibt nach Seitenwechsel, letzter Schritt zeigt
  „🚀 Zur Startseite“ → Startseite, Tutorial danach wieder auf Schritt 1; keine Fehler.

### Nachgebildetes Streamlit-Verhalten (Tutorial)

| Streamlit | Nachbildung |
|---|---|
| `st.session_state.tutorial_schritt` (bleibt über Seitenwechsel, im Original gemessen) | `Spielzustand.tutorial_schritt`; auf 0..11 begrenzt. |
| `st.button("⬅ Zurück", disabled=index == 0)` + `st.rerun()` | deaktiviert auf Schritt 1, sonst einen Schritt zurück. |
| letzter Schritt: `st.button("🚀 Zur Startseite")` → Schritt 0 + `st.switch_page(home)` | Schritt 0, Wechsel zur Startseite (`NavigationKontext`). |
| `set_page_config(page_title="Tutorial – Apfelportfolio", page_icon="🎓", layout="centered")` | Browser-Titel/-Symbol, max. 720 px. |

## 3j. Phase 6, Durchlauf 6 – Seite „Wiki“

- **Inhalt:** `KAPITEL`/`REIHENFOLGE` (6 Kapitel, 20 Begriffe) wörtlich nach
  `src/content/texte/wiki.md` exportiert (`tools/texte_exportieren.py`); `tests/wiki.test.ts`
  prüft das Einlesen gegen den Python-Abzug und welche Kapitel ein Diagramm haben.
- **Diagramme** (Plotly → Vega-Lite): Preisbildung (zwei Linien, Legende oben), Portfolio (Ring
  mit 55/25/20 %, „Beschaffung“ in der Mitte, Beginn oben, im Uhrzeigersinn wie Plotly),
  Bilanzkreis (Balken, 0 golden, Titel).
- **Vergleich mit dem laufenden Original:** Für alle 6 Kapitel stimmen Begriffe und
  Diagramm-Vorhandensein überein; nach einem Seitenwechsel steht die Kapitelwahl im Original wie
  in der Web-Version wieder auf „Obsthandel“. Keine Fehler.

### Nachgebildetes Streamlit-Verhalten (Wiki)

| Streamlit | Nachbildung |
|---|---|
| `st.sidebar.radio("Kapitel", …)` unter „📖 Nachschlagewerk“ in der Seitenleiste | Register links neben dem Inhalt (Gestaltung wie die Original-Seitenleiste); auf schmalen Bildschirmen darüber. |
| Radio ohne `key`: Startwert erstes Kapitel, Wert bleibt bei Reruns, nach Seitenwechsel zurückgesetzt (im Original gemessen) | Auswahl lebt im Zustand der Seite; beim Wiederkommen „Obsthandel“. |
| `st.plotly_chart` je Kapitel | Vega-Lite-Diagramm, neu gezeichnet beim Kapitelwechsel. |
| `set_page_config(page_title="Wiki – Apfelportfolio", page_icon="📖", layout="wide")` | Browser-Titel/-Symbol, max. 1100 px. |

## 3k. Phase 6, Durchlauf 7 – Seite „Regelwerk“

- **Felder** (11 Zahlenfelder) mit Beschriftung, Grenzen, Schrittweite und Format exakt wie in
  `6_regelwerk.py`; Speichern über `Spielzustand.uebernimm_regelwerk`: `validiert()`, dann
  Sitzungs-Regelwerk ersetzen und `config.json` in den Spielordner schreiben.
- **Im laufenden Original gemessen und in der Web-Version gleich** (Browser-Test mit echtem
  Ordner, `config.json` ausgelesen): Startwerte; 0.425 wird als „0.42“ angezeigt, aber exakt 0.425
  gespeichert; Erfolgsmeldung nach Speichern; nach „Standardwerte wiederherstellen“ keine Meldung,
  Felder ohne `key` auf Standardwerten, Felder mit `key` (W1/Nachfragemenge) behalten die alte
  Eingabe; W1-Minimum > Maximum → „ValueError: W1-Minimum darf nicht groesser als W1-Maximum
  sein.“, nichts gespeichert; nach Seitenwechsel alle Felder aus dem Regelwerk; 5000 bei Importeur
  rot markiert, gespeichert bleibt der letzte gültige Wert; 0.125 wird als „0.13“ angezeigt;
  zweimal „+“ auf 0.35 speichert 0.45 (nicht 0.45000000000000007).
- **Wirkung auf die Spielseite** wie im Original: Texte zeigen sofort das neue Regelwerk, laufende
  Level-Sitzungen rechnen mit ihrem bisherigen (Level-Objekt je Sitzung), der Mosterei-Slider in
  Level 1 nutzt die Obstbauer-Menge des Sitzungs-Regelwerks (Abweichung 22 damit aufgehoben,
  getestet in `tests/spielzustand.test.ts`).

### Nachgebildetes Streamlit-Verhalten (Regelwerk)

| Streamlit | Nachbildung |
|---|---|
| `st.number_input` ohne `key`: Widget-ID enthält `value=rw.x` | ID aus Beschriftung + Grenzen + Startwert + Schritt + Format (`WidgetZustand`); nach Übernehmen/Zurücksetzen zeigt das Feld den neuen Wert. |
| `st.number_input(key=...)`: Wert hängt am Schlüssel, `value` wird ignoriert, bis das Feld einen Durchlauf lang nicht angezeigt wird | ID = Schlüssel; Eingabe bleibt bei „Standardwerte wiederherstellen“ stehen, Seitenwechsel setzt zurück. |
| Eingabe wird bei Enter/Verlassen übernommen; außerhalb der Grenzen: markiert, nicht übernommen; „−“/„+“ mit Schrittweite, an den Grenzen deaktiviert; Kommaschritte auf Feldgenauigkeit gerundet | `Zahlfeld` mit demselben Verhalten. |
| Anzeige `format="%.2f"` im Browser (sprintf-js, `toFixed`) | `streamlitFeldText` mit `toFixed` (nur für diese Anzeige; Gleichstände wie 0.125 → „0.13“). |
| Speichern: `validiert()`-Ausnahme → roter Kasten, nichts gespeichert; sonst `st.success(...)` bis zur nächsten Eingabe | gleich; Fehlerkasten „Das Regelwerk wurde nicht gespeichert. …“ mit freundlichem Hinweis (seit 3m). |
| Zurücksetzen: `st.success(...)` + sofort `st.rerun()` → Meldung nie sichtbar | keine Meldung. |
| `set_page_config(page_title="Regelwerk – Apfelportfolio", page_icon="📜", layout="centered")` | Browser-Titel/-Symbol, max. 760 px. |

## 3l. Phase 6 – Abschluss

- Alle sieben Seiten sind portiert und jeweils gegen Python-Soll-Werte bzw. das laufende
  Original geprüft; 1021 Tests, Build zu einer Datei (~1 MB, gzip ~338 kB).
- **Beispiel-Spielordner** `beispiel-spielordner/` (Dummy-Daten, mit der echten Spiellogik und
  festem Seed erzeugt: `tools/beispielordner/eintrag.ts`, `npm run beispielordner`);
  `tests/beispielordner.test.ts` prüft Gültigkeit, Übereinstimmung mit dem Generator und das
  Fortsetzen einer laufenden Woche. Zum Ausprobieren der Speicherung auf einem echten Rechner.
- **Noch zu tun:** (1) Test auf einem echten Rechner (offene Frage 10: Ordnerdialog auf dem
  Netzlaufwerk, mehrere gleichzeitige Spieler, gemerkter Ordner nach Browser-Neustart);
  (2) Auflösen des Unterordners (offene Frage 5); (3) GitLab-Anbindung (offene Frage 6).

### Darstellung: beabsichtigtes Design statt tatsächlicher Streamlit-Anzeige (Entscheidung)

Der Vergleich mit dem laufenden Original zeigte: Streamlit stellt viele CSS-Absichten der Seiten
nicht dar. (1) Rahmen, die mit einem eigenen `st.markdown('<div class="...">')` geöffnet werden
(`desk-panel`, `console-panel`, `trade-button`, `start-zone`, `nav-row`), schließt der Browser
sofort – sie erscheinen als leere Kästchen (gemessen: 36 px hoch, ohne Inhalt), der Inhalt
steht darunter ohne Rahmen; (2) Schriftgrößen an `<p>`-Elementen überschreibt Streamlit mit
16 px (z. B. „Apfelportfolio“ auf Home statt 3rem, Abschnittsüberschriften, Tutorial-Titel);
(3) goldene Knöpfe („Handel abschließen“, „Spiel starten“, „Weiter ➜“) sind schlichte weiße
Streamlit-Knöpfe. **Auf Rückfrage entschieden:** Die Web-Version zeigt das beabsichtigte Design
(wie das CSS es vorsieht) auf allen Seiten. Spiellogik, Texte und Abläufe bleiben exakt.

## 3m. Nach Phase 6 – Entscheidungen des Projektteams

Umgesetzt nach Rückmeldung zur Checkliste:

- **Unterordner aufgelöst:** alter Python-Code vollständig nach `legacy/` verschoben
  (unverändert; `cd legacy && python3 -m pytest` besteht), Web-Version in die Repo-Wurzel,
  neue `README.md`. Werkzeuge in `tools/` nutzen standardmäßig `--legacy legacy`;
  `.gitlab-ci.yml` arbeitet in der Wurzel.
- **Mosterei-Verkauf wird nur noch einmal abgezogen** (Abweichung 33, Auffälligkeit 1).
- **Importeur-Limit ist ein Tageslimit** – so rechnete das Original bereits; geändert wurden nur
  die Texte, die von einer Wochengrenze sprachen (Abweichung 36, Auffälligkeiten 2/27/29).
- **Freundliche Fehlermeldungen** statt Python-Meldungen (Abweichung 34).
- **„Wähle oben dein Level“** statt „links“ (Abweichung 35, offene Frage 11).
- **Firefox/Safari:** nur ein Hinweis auf Schritt 1 des Tutorials (Abweichung 37);
  Tutorial-Zahlen 100/80 bleiben, da als „Beispiel“ gekennzeichnet.
- **Namensreservierung** bleibt wie im Original (Auffälligkeit 26); **das Regelwerk darf jeder
  ändern** (offene Frage 4).
- Referenztests unverändert: Sie spielen die Level mit der Option
  `original_mosterei_doppelabzug: true` und vergleichen den technischen Originaltext der
  Fehler (`ValueError.message`); `tests/referenz/` ist unberührt. Die korrigierte Regel ist
  in `tests/mosterei.test.ts` gegen alle Referenzwochen abgesichert (bis zum ersten
  Mosterei-Verkauf Mo–Do identisch, an diesem Tag Saldo genau um die verkaufte Menge höher).
- `beispiel-spielordner/` neu erzeugt (Ergebnisse ändern sich durch die Mosterei-Korrektur).

---

## 4. Bewusste Abweichungen

Bis Phase 6 kein abweichendes Spielverhalten; seit 3m die vom Projektteam entschiedenen
Änderungen 33–36. Strukturelle Entscheidungen der Portierung:

1. **Namen wie in Python (snake_case)** für Felder, Methoden und Klassen, damit die
   Portierung Zeile für Zeile prüfbar bleibt und Feldnamen, die als Daten vorkommen
   (`"preis_importeur"` in Ereignis-Effekten, Referenz-JSON), unverändert passen.
2. **Würfelwerte sind Pflichtparameter:** `erzeuge_tagesmarkt(w1)` und
   `erzeuge_tagesnachfrage(baeckerei_menge)` würfeln nicht mehr selbst (CLAUDE.md: Zufall nur
   über `wuerfel.ts`). Gewürfelt wird beim Aufrufer mit `wuerfleW1` /
   `wuerfleBaeckereiMenge` – gleiche Spannen wie im Original (inkl. `int()` der Mengengrenzen).
3. **Slider-Grenzen in der Logikschicht:** Die Berechnung aus `1_spielen.py` liegt als
   `eingabegrenzen_level1` in `level1Grundlast.ts`, damit sie gegen `ui_grenzen` der
   Referenzdaten getestet ist. Formel unverändert (inkl. `int()`-Abschneiden).
4. **int/float-Unterscheidung in Fehlermeldungen:** Python setzt int-Werte ohne, float-Werte
   mit „.0“ ein. TypeScript kennt nur `number`. Mengen aus der Oberfläche sind immer float
   (`float(slider)`) → `pythonRepr`; Regelwerk-Limits sind in Python als int typisiert →
   `pythonIntText` (ganzzahlig ohne „.0“, sonst repr). Einziger theoretischer Unterschied:
   ein in `config.json` als `300.0` geschriebenes Limit erschiene in Python als „300.0“, hier
   als „300“.
5. **Frozen Dataclasses** → `readonly` + `Object.freeze`; `dataclasses.asdict(regelwerk)` →
   `Regelwerk.als_dict()`; `dataclasses.replace(x, ...)` → `x.ersetzt({...})`.
6. **Tageskontext führt den Python-Typ des Wochenmarkt-Limits mit**
   (`wochenmarkt_limit_typ: "int" | "float"`): Python setzt das Limit in die Fehlermeldung als
   „300“ (int aus dem Regelwerk) bzw. „150.0“ (nach `int * 0.5`) ein. Ohne Regelwerk-Wert
   (Dataclass-Default 140.0) ist es float. Reines Hilfsfeld, ändert keine Berechnung.
7. **Ereignis-Index ist Pflichtparameter** (`erzeuge_ereignis(index)`, gewürfelt mit
   `waehleIndex`); negative Indizes zählen wie in Python vom Ende, sonst `IndexError`.
8. **`lade_ereignisse` prüft die Struktur** von `ereignisse.json` beim Laden (Felder, Typen) und
   meldet Fehler verständlich. Unbekannte Effekt-Namen fallen – wie im Original – erst bei der
   Anwendung auf (`KeyError`). Im Original waren die Ereignisse Python-Code, Strukturfehler
   waren dort Syntax-/Typfehler.
9. **Level-2-Ablauf über den Adapter:** Bei Ereignissen ohne Entscheidung erzwingt der Adapter
   `zugestimmt = false` (in `level_2.py` gibt es dann keinen Schalter, der Wert bleibt False).
   Wirkt sich nicht aus, weil solche Effekte ohnehin immer greifen.
10. **KPIs ohne pandas:** Eingabe ist ein Array von Zeilen statt DataFrame; numerisch
    bitgleich (siehe 3c). Die Gruppierungen der Seiten (`groupby("spieler")...idxmax()` in
    `3_ranking.py`, `...max()` in `home.py`, Dashboard-Charts) gehören nicht zu `kpis.py` und
    werden mit den Seiten in Phase 6 portiert.
11. **Spielstand-Dateien statt spiellog.csv** (Vorgabe): eine Datei je Woche, gespeichert nach
    jedem Tag. Im Original ging eine laufende Woche beim Neuladen der Seite verloren; jetzt
    lässt sie sich fortsetzen. Für Ranking/Dashboard/Namensprüfung zählen – wie bisher – nur
    abgeschlossene Wochen.
12. **config.json verständlich prüfen:** Gleiche Rückfall-Regeln wie `RegelwerkRepository.laden()`
    (kaputt/kein Objekt/unbekannter Schlüssel → Standardwerte `Regelwerk()`, fehlende Felder →
    Feld-Default, keine `validiert()`-Prüfung beim Laden), aber mit Meldungen. Abweichungen:
    Nicht-Zahlen (z. B. `"300"`) führen zu den Standardwerten (Original: übernommen, später
    Absturz); eine unlesbare Datei (Netzwerkfehler) führt zum eingebauten Regelwerk statt zum
    Absturz. Ohne config.json im Ordner gilt die eingebaute config/config.json (= Datei neben der
    alten EXE). Die Regelwerk-Seite schreibt config.json in den gemeinsamen Ordner (offene Frage 4).
13. **config.json-Schreibweise:** `JSON.stringify` statt `json.dumps` – gleicher Aufbau, aber
    ganzzahlige Floats erscheinen als `200` statt `200.0`. Beim Wiedereinlesen identisch.
14. **Migration nimmt exakte Zahlenwerte** (offene Frage 8), nicht pandas' leicht verfälschte
    Lesart (Auffälligkeit 19).
15. **Spielernamen wie „NA“, „null“, „None“** las die alte App per pandas als „fehlend“ (Spieler
    verschwand aus Ranking und Namensliste). Die Migration übernimmt den Namen und warnt.
16. **Kennungen und Zeitstempel** (`neue_id`, `toISOString`) sind kein Spielzufall und laufen
    daher nicht über `wuerfel.ts`.
17. **Getrennte Wochen je Spieler und Level** (Phase 6/1): Im Original teilen sich
    `1_spielen.py` und `level_2.py` dieselben Session-Schlüssel (`woche`, `tag_index`,
    `tagesmarkt`, `tagesnachfrage`) – wer mitten in einer Woche das Level wechselt, spielt
    dieselbe Woche mit dem anderen Level-Objekt weiter (Mischergebnis wird als neues Level
    geloggt); wer den Spieler wechselt, bekommt die laufende Woche unter neuem Namen
    geloggt. Das lässt sich im Spielstand-Format (eine Woche = ein Level, ein Spieler; Vorgabe
    `levelId`) nicht abbilden und ist kein Verhalten, das jemand bewusst nutzt. Jetzt hat jede
    Kombination aus Spieler und Level ihre eigene Woche.
18. **Navigation über Reiter** statt Streamlit-Seitenleiste (Vorgabe), gleiche Gruppen,
    Reihenfolge, Titel und Symbole; „Level 1“ und „Level 2“ zeigen dieselbe Spielseite.
19. **Fehlerkasten statt Python-Traceback** bei `ValueError` (Text der Meldung unverändert).
20. **Ersatzschriften** statt Google Fonts (Baloo 2, Nunito, JetBrains Mono): externe Quellen sind
    verboten, die Datei muss offline vom Netzlaufwerk laufen.
21. **Speicherort-Leiste** (neu): zeigt, wohin gespeichert wird, und bietet Ordner wählen /
    wieder verbinden bzw. die Rückfallebene. Ohne gewählten Ordner läuft das Spiel trotzdem,
    mit deutlichem Hinweis, dass nichts gespeichert wird.
22. ~~Mosterei-Slider in Level 1 mit Level-Regelwerk~~ – **aufgehoben in Phase 6/7:** wie im
    Original nutzt die Grenze jetzt die Obstbauer-Menge aus `st.session_state.regelwerk`
    (Anzeige-Regelwerk), Importeur-/Wochenmarkt-Grenzen und die Abrechnung das Regelwerk des
    Level-Objekts.
23. **Reihenfolge bei gleichen Bestwerten (Ranking) ist festgelegt:** pandas sortiert mit
    numpy-`quicksort`, der auf x86 mit SIMD (AVX-512/AVX2) nicht stabil ist – schon bei
    5 Spielern weicht die Reihenfolge gleicher Werte in 79 von 350 Stichproben von einer stabilen
    Sortierung ab, und sie hängt vom Prozessor ab. Eine exakte Nachbildung ist daher nicht
    möglich. Hier gilt: gleiche Bestwerte in Gruppenreihenfolge (alphabetisch nach Codepoints),
    Ränge fortlaufend. Gleiches für gleiche Daten im Verlauf (Log-Reihenfolge).
24. **Ranking-Reiter aus der Level-Registry** statt fest „Level 1“/„Level 2“ – heute identisch,
    ein neues Level erscheint automatisch.
25. **Plotly → Vega-Lite** (erlaubte Abhängigkeit); Aussehen nachgebildet, Achsenbeschriftung
    im Vega-Stil („Aug 01, 2026“).
26. **Klassengrenzen der Gewinnverteilung:** Plotly nutzt `nbinsx` nur als Obergrenze und wählt
    „schöne“ Grenzen nach eigenem Verfahren (in plotly.js, im Browser); Vega-Lite macht mit
    `maxbins` dasselbe nach eigenem Verfahren. Die Klassenzahl-Vorgabe ist identisch und
    getestet, die konkreten Grenzen können abweichen (reine Darstellung, nicht prüfbar ohne
    Plotly).
27. **Dashboard-Level-Auswahl bleibt fest 1–4** wie im Original (nicht aus der Level-Registry),
    weil das Original bewusst Level 3/4 anbietet.
28. **„Letzte Zeile“ auf der Startseite festgelegt:** `_spieler_kennzahlen` nimmt
    `sort_values("datum").iloc[-1]`; bei mehreren Wochen am selben letzten Tag (im Unterricht
    üblich) entscheidet numpys nicht stabile Sortierung (prozessorabhängig), welche als „letzte“
    gilt – und damit „Letzter Gewinn“ und das Level für „Letzter Rang“. Hier: die zuletzt
    abgeschlossene Woche (stabile Sortierung). Fehlendes Datum gilt wie bei pandas als letzte
    Zeile.
29. **Beabsichtigtes Design statt tatsächlicher Streamlit-Anzeige** (auf Rückfrage entschieden,
    siehe 3i): Rahmen, Schriftgrößen und goldene Knöpfe wie im CSS vorgesehen.
30. **Wiki-Kapitelwahl als Register auf der Seite** statt in der Streamlit-Seitenleiste (die
    Web-Version hat Reiter oben und keine Seitenleiste); Verhalten gleich.
31. **Streamlit-Artefakt nach „Standardwerte wiederherstellen“ nicht nachgebildet:** Weil
    `st.rerun()` den Durchlauf abbricht, räumt Streamlit alte Widget-Zustände nicht auf. Ist der
    Standardwert eines Felds ohne `key` gleich seinem Ausgangswert (z. B. Schulessen-Preis 0.40),
    lebt das alte Widget mit der vorherigen Eingabe wieder auf (gemessen: Anzeige „0.42“ statt
    „0.40“, gespeichert ist 0.4). Die Web-Version zeigt den gespeicherten Standardwert.
32. **Regelwerk ohne Spielordner:** Das Original schrieb immer `config.json` neben die EXE. Ohne
    gewählten Spielordner übernimmt die Web-Version das Regelwerk nur für die Sitzung und zeigt
    zusätzlich den Hinweis „Kein Spielordner gewählt – das Regelwerk gilt nur für diese Sitzung
    und wird nicht gespeichert.“ (neuer Text).
33. **Mosterei-Verkauf Mo–Do wird nur einmal abgezogen (Regeländerung, Entscheidung des
    Projektteams).** Original: `saldo = zukauf - lieferung - an_mosterei`, obwohl `lieferung`
    die Mosterei schon enthält (Auffälligkeit 1). Neu Mo–Do: `saldo = zukauf - lieferung`;
    Freitag unverändert. Erlöse, Preise und die Prüfung „Verkauf übersteigt Bestand“ bleiben
    gleich. Das Original-Verhalten ist per `Level1Optionen.original_mosterei_doppelabzug`
    abrufbar (nur für die Referenztests; die App nutzt es nie). Folge: Bestand und
    Wochenergebnis fallen in Wochen mit Mosterei-Verkauf Mo–Do anders aus als im Original;
    migrierte alte Ergebnisse bleiben, wie sie gespielt wurden.
34. **Freundliche Fehlermeldungen (Entscheidung des Projektteams).** `ValueError` trägt jetzt
    zwei Texte: `message` = Originaltext (z. B. „Verkauf an Mosterei (500) uebersteigt den
    verfuegbaren Bestand (122).“, weiter von den Referenztests geprüft) und `hinweis` = Text
    für die Anzeige (z. B. „Du kannst heute höchstens 122 Äpfel an die Mosterei verkaufen –
    mehr Überschuss hast du nicht.“). Angezeigt werden nur noch Hinweise: Fehlerkasten der
    Spielseite („Das geht so nicht: …“ statt „ValueError: …“), Regelwerk-Seite („Das Regelwerk
    wurde nicht gespeichert. …“), Warnungen zu `config.json`, Regler mit Mindest- ≥ Höchstwert
    (statt der englischen `StreamlitAPIException`). Eigene Meldungen der Web-Version mit
    Umlauten. Der Spielzustand hält `fehler` (Hinweis) und `fehler_technisch` (Originaltext).
35. **„Wähle oben dein Level, um zu starten.“** statt „links“ – die Navigation liegt oben
    (Auffälligkeit 25).
36. **Importeur-Texte nennen ein Tageslimit:** Regelwerk-Seite „Obergrenze Importeur (pro Tag,
    Mo–Mi)“ und „Zukauf von Montag bis Mittwoch, mit täglicher Obergrenze.“; Tutorial-Schritt
    „Der Importeur“: „… und es gibt eine tägliche Obergrenze.“ Die Spiellogik prüft weiterhin nur
    pro Tag (`_importeur_menge_woche` wird wie im Original nur mitgezählt). Tutorial-Änderungen
    stehen mit Originaltext in `tests/daten/tutorial_abweichungen.json`; `tutorial.test.ts`
    lässt genau diese Unterschiede zum Original zu, `tools/texte_exportieren.py` setzt sie beim
    Schreiben von `tutorial.md` ein.
37. **Browser-Hinweis im Tutorial (Entscheidung des Projektteams):** Auf Schritt 1 steht ein
    Hinweis, das Spiel in Chrome oder Edge zu öffnen; nur dort speichert es direkt in den
    Spielordner. Für Firefox/Safari gibt es kein automatisches Herunterladen – beide Browser
    werden im Betrieb normalerweise nicht verwendet. Neuer Text außerhalb der Schritte, die
    Schritte selbst bleiben unverändert.
38. **Startseite überarbeitet und volle Bildschirmbreite (Entscheidung des Projektteams):**
    Gespielt wird im Querformat auf 24"- bzw. 27"-Bildschirmen. Alle Seiten nutzen die ganze
    Breite (statt `layout="centered"`, max. 720–1280 px); die Grundschrift wächst mit der
    Fensterbreite (1920 px: 16 px, 2560 px: ca. 19 px). Ranking: Podium und Liste nebeneinander;
    Regelwerk: Panels in Spalten; Tutorial: breitere Karte, größere Schrift.
    Startseite: links die Händler-Karten, rechts „Neuen Händler gründen“ und der Start-Bereich.
    - Die ganze Karte ist klickbar und wählt den Händler aus; der Knopf „▶ Weiter spielen“
      entfällt. Doppelklick wählt aus und löst „▶ Spiel starten“ aus.
    - Karten zeigen Initialen-Avatar, Level, bestes Ergebnis, Wochen, letzten Rang und alle
      Abzeichen (gesperrte ausgegraut). Kennzahlen unverändert aus `spieler_kennzahlen`.
    - Gründen: Der Name wird beim Tippen geprüft (Original: erst nach Enter/Verlassen des
      Feldes), Prüfregeln und Meldungstexte unverändert. Der Knopf „✅ Gründen und loslegen“
      ist immer sichtbar und erst bei gültigem Namen aktiv; Enter gründet. Danach wird das
      Feld geleert.
    - Ein frisch gegründeter Händler ohne gespielte Woche erscheint als Karte („Neu“), solange
      er ausgewählt ist. Wie im Original kennt das Spiel ihn erst nach der ersten gespeicherten
      Woche dauerhaft.
    - Ohne Händler im Spielordner erscheint ein Hinweis statt einer leeren Fläche.
39. **Tutorial-Texte überarbeitet (Rückmeldung des Projektteams, `docs/dev_notes.md`):** Alle
    Texte der Schrittkarte mittig (auch Beispielkasten und Browser-Hinweis). Schritt 3 „Die Schule
    kauft …“; Schritt 4 Titel „… – sich verändernder Bedarf“; Schritt 5 Beispiel „Ab Donnerstag
    …“; Schritt 6 ergänzt „Am Freitag wird eine Fehlmenge automatisch am Wochenmarkt
    ausgeglichen.“; Schritt 7 ergänzt, dass der Mosterei-Preis flexibel ist (im Spiel 0,8 ×
    Wochenmarktpreis) und Sinn des Spiels ist, das Risiko dieser Unsicherheit zu minimieren;
    Schritt 8 „Das Portfolio – …“ und „Portfoliosaldo“ statt „Bilanzkreissaldo“. Alle Änderungen
    mit Originaltext in `tests/daten/tutorial_abweichungen.json`; Einträge werden jetzt über den
    Originaltitel zugeordnet, damit in Schritt 8 Titel und Text geändert werden können
    (`tests/tutorial.test.ts`, `tools/texte_exportieren.py`). Spiellogik unverändert.
40. **Wiki überarbeitet, Kapitel „Bilanzkreis“ aufgelöst (Rückmeldung des Projektteams,
    `docs/dev_notes.md`):** Neue Energiebeispiele bei Fehlmenge, Überschuss und Diversifikation;
    „Beschaffung“ = kaufen *oder verkaufen*; Kapitel Portfolio neu formuliert (Intro, Definition
    „Die Gesamtheit aller Beschaffungs- und Absatzentscheidungen in einer definierten Zeit nach
    definierter Strategie.“, Obst- und Energiebeispiel). „Bilanzkreissaldo“ wird als
    „Portfoliosaldo“ und „Freitags-Ausgleich“ unverändert ins Kapitel Portfolio verschoben; der
    Begriff „Bilanzkreis“ und das Kapitel entfallen (der Bilanzkreis wird beim Portfoliosaldo
    als Begriff der Energiewirtschaft erwähnt). Jetzt 5 Kapitel, 19 Begriffe. Diagramme im
    Kapitel Portfolio: Ring „Beschaffung“ (wie bisher, Legende jetzt unten), neuer Ring „Absatz“
    (Schulessen 60 %, Bäckerei 30 %, Mosterei 10 % – reine Beispielwerte), darunter die
    Saldo-Balken (Achse „Portfoliosaldo (Stück)“). Alle Änderungen mit Originalinhalt in
    `tests/daten/wiki_abweichungen.json`; `tests/wiki.test.ts` und `tools/texte_exportieren.py`
    wenden sie der Reihe nach auf den unveränderten Abzug `tests/daten/wiki_kapitel.json` an.
    Nicht geändert: `translations.ts` („Bilanzkreisabweichung“, „Level 4 - Bilanzkreis“).
41. **Auswertung gespielter Tage (neu, `src/dashboard/wochenanalyse.ts`):** Grundlage für die
    neue Wochenübersicht, die Preisinfo und die Wochenanalyse. Keine eigene Spiellogik: Jeder Tag
    wird aus dem Spielstand (Würfe, Zustimmung, Regelwerk, Tagesabrechnung) über die Level-Klassen
    rekonstruiert. Abgeleitet werden nur Anzeigewerte, die die Tagesabrechnung nicht direkt
    enthält: Obstbauer-Menge nach Ereignis und der automatische Freitags-Zukauf am Wochenmarkt
    (Freitag: Zukauf = Saldo + Schulessen + Bäckerei + Mosterei). `tests/wochenanalyse.test.ts`
    prüft für alle 600 Referenzwochen, dass Menge × Preis exakt die gespeicherten Einkaufskosten
    und Erlöse ergibt. Preisstufen = `erzeuge_tagesmarkt(w1)` für jeden möglichen Würfelwert.
    Aus `spiellog.csv` migrierte Wochen haben keine Tagesdaten und erscheinen nicht.
42. **„Spiel starten“ springt direkt ins Level (Entscheidung des Projektteams):** Der Start-Bereich
    der Startseite hat ein Auswahlfeld „Level“ (aus der Level-Registry, Standard Level 1, bleibt
    für die Sitzung gemerkt). „▶ Spiel starten“ und der Doppelklick auf eine Händler-Karte öffnen
    das gewählte Level. Erfolgsmeldung und Ballons nach dem Start entfallen (ersetzt Abweichung 35
    für die Startseite).
43. **Regler springen auf 0 (Entscheidung des Projektteams):** Nach einem erfolgreichen „Handel
    abschließen“ und nach „Neue Woche starten“ stehen alle Regler wieder auf 0 (Original: Wert
    blieb erhalten, solange sich die Grenzen nicht änderten). Nach einem abgelehnten Handel bleiben
    die Werte stehen, damit man korrigieren kann. `WidgetZustand.alle_zuruecksetzen()`.
44. **Spielerprofil in der Kopfzeile (Entscheidung des Projektteams):** Rechts oben Avatar und Name
    des aktiven Händlers; ein Klick öffnet eine Kachel mit Level, bestem Ergebnis, letztem Gewinn,
    letztem Rang, Wochen und allen Achievements (wie auf den Händler-Karten) sowie Knöpfen „Zum
    Dashboard“ und „Händler wechseln“. Ohne Händler: „Kein Händler gewählt“ (führt zur Startseite).
45. **Spielseite: „Ich kaufe ein“ / „Ich verkaufe“ und neue Wochenübersicht (Entscheidung des
    Projektteams):** Statt „Marktübersicht“ und „Bedarf & Fixversorgung“ zwei einheitliche Kästen
    mit den Spalten Partner – Menge – Preis – Trend (Einkauf: Obstbauer, Importeur, Wochenmarkt;
    Verkauf: Schulessen, Bäckerei, Mosterei), in Level 1 und 2 gleich beschriftet (Level 2 zeigt
    die Werte nach dem Ereignis; Ereigniskarte und Wetterkarte stehen darüber). Mengen zeigen die
    automatische Menge bzw. die heutige Höchstmenge. Fixpreise werden aus dem Regelwerk des Levels
    angezeigt (vorher aus dem Sitzungs-Regelwerk; unterscheidet sich nur nach einer Regelwerk-
    Änderung während einer laufenden Woche). Ein Klick auf den Trend klappt die Preisinfo auf:
    alle möglichen Preise (heutige Stufe markiert), Preislage günstig–teuer, Preise dieser Woche,
    Ereignis-Änderung und die Rechenregel (ein Tageswürfel für alle Marktpreise). Der Trendpfeil
    rechnet wie bisher gegen die Preishistorie. Wochenübersicht: Kacheln mit Gewinn, Saldo,
    Einkauf und Verkauf (Menge × Preis, Freitags-Ausgleich mit *); Klick öffnet darunter die
    ausführliche Tagesabrechnung (alle Partner, Preise, Beträge, Portfoliostand vorher/danach,
    Preisstufe).
46. **Geführte Tour (Entscheidung des Projektteams):** Knopf „🎓 Tutorial“ neben „Neue Woche
    starten“ hebt nacheinander Stand, (Level 2: Ereignis,) Einkauf, Verkauf, Preisinfo,
    Handelskonsole, „Handel abschließen“ und Wochenübersicht hervor. Nur während einer laufenden
    Woche.
47. **Dashboard: Wochenanalyse (Entscheidung des Projektteams):** Unter den bisherigen Inhalten
    „🔎 Wochenanalyse“ für das gewählte Level: Auswahl einer eigenen Woche (neueste zuerst, auch
    laufende), Kennzahlen (Ergebnis, Einkaufskosten, Erlöse, Ø Zukaufpreis), automatisch erzeugte
    Hinweise (Zukaufpreis vs. günstigster verfügbarer Preis der Woche, Freitags-Ausgleich,
    Mosterei-Verkäufe, bester/schwächster Tag, Spanne der Preisstufen), Diagramme „Preise und
    Zukauf je Tag“ und „Tagesergebnis und Portfoliostand“ sowie die Wochenübersicht aus
    Abweichung 45. Nur Wochen des aktiven Händlers.

---

## 5. Auffälligkeiten im Originalcode (unverändert portieren!)

1. **Mosterei-Verkauf Mo–Do wird doppelt vom Bestand abgezogen.** In
   `Level1Grundlast.rechne_tag_ab` enthält `lieferung` bereits `an_mosterei`, danach wird
   `saldo = zukauf - lieferung - an_mosterei` gerechnet. Beleg: `level1_grenzfaelle.json`,
   Fall `mosterei_maximal_mo_bis_do`, Montag: 200 − 90 − 10 − 100 ergibt Saldo −100 statt 0.
   Erlös wird nur einmal gutgeschrieben. Am Freitag tritt der Effekt nicht auf (dort ist
   `an_mosterei` beim Berechnen von `lieferung` noch 0). **Seit 3m in der App korrigiert
   (Abweichung 33).**
2. **`importeur_limit` ist keine Wochengrenze.** Laut Kommentar „max. Äpfel Mo–Mi“, genutzt wird
   es aber nur als Slider-Maximum *pro Tag*. `_importeur_menge_woche` wird hochgezählt, aber nie
   geprüft. Die Logik akzeptiert auch Mengen über dem Slider-Maximum (Fall
   `importeur_ueber_slider_max`). **Projektteam (3m): Das Tageslimit ist gewollt;** nur die
   Texte wurden angepasst (Abweichung 36).
3. **Teil-Mutation bei Fehler:** `_importeur_menge_woche` wird *vor* der Mosterei-Prüfung erhöht;
   schlägt diese fehl, bleibt die Erhöhung stehen (Fall `fehler_mosterei_nach_importeur`).
   Wirkt sich mangels Prüfung (Punkt 2) nicht aus.
4. **Level 2: Mosterei-Slider rechnet mit der Nachfrage *vor* dem Ereignis** (`level_2.py` nutzt
   `nachfrage` statt `kontext.nachfrage`), die Logik prüft gegen `kontext.nachfrage`.
   - Bei „Großauftrag der Bäckerei“ erlaubt der Slider zu viel → `ValueError` in der Logik
     (in Streamlit eine Traceback-Seite). Kommt in den Zufallswochen 18-mal vor.
   - Bei „Projektwoche“ ist das Slider-Maximum zu niedrig.
   - Die Obstbauer-Menge nimmt der Slider dagegen *nach* dem Ereignis (`kontext.obstbauer_menge`).
5. **Freitags-Ausgleich kauft am Wochenmarkt auch dann, wenn er per Ereignis geschlossen ist**,
   und ohne Rücksicht auf das Tageslimit (Fall `freitag_feiertag_fehlmenge`).
6. **Mosterei-Eingabe am Freitag wird ignoriert** (die Oberfläche setzt 0, die Logik überschreibt
   ohnehin; Fall `mosterei_eingabe_am_freitag_ignoriert`).
7. **Tote Konstanten und Default-Werte:** In `level1_grundlast.py` werden `OBSTBAUER_MENGE`,
   `OBSTBAUER_PREIS`, `SCHULESSEN_MENGE`, `SCHULESSEN_PREIS`, `WUERFEL_MIN/MAX`,
   `BAECKEREI_MENGE_FAKTOR`, `WOCHENMARKT_MAX_PRO_TAG`, `IMPORTEUR_MAX_GESAMT_MO_MI` nicht mehr
   benutzt (das Regelwerk hat sie abgelöst). Die Defaults von `Tageskontext`
   (`obstbauer_menge=100`, `wochenmarkt_limit=140`, `importeur_slider_max=IMPORTEUR_SLIDER_MAX=100`)
   werden in `wende_ereignis_an` immer mit Regelwerkswerten überschrieben. Docstrings beschreiben
   teils alte Regeln (80 Stück Schulessen, Bäckerei = 10 × W2).
8. **Level 2 `importeur_slider_max`** startet bei `regelwerk.importeur_limit` (config: 300); mit
   angenommenem Rabatt × 1,5 = 450, nicht „150“ wie im Kommentar.
9. **`config/config.json` weicht stark von den `Regelwerk`-Defaults ab** (Importeur 300 statt
   200, Wochenmarkt 300 statt 140, Schulessen 90 statt 80, Obstbauer 200 statt 100). Mit der
   Config gibt es ohne Mosterei-Verkäufe praktisch nie Fehlmengen. `Regelwerk.validiert()` wird
   beim Laden nicht aufgerufen; `wochenmarkt_limit_tag` wird auch in `validiert()` nicht geprüft.
   `RegelwerkRepository.laden()` fällt bei defekter Datei stillschweigend auf die Defaults zurück.
10. **Doppelter Modul-Import:** `app.py`, `data/repository.py` und `data/specs_repository.py`
    importieren `src.apfelportfolio...`, die Seiten und Level dagegen `apfelportfolio...`. Dadurch
    gibt es zwei verschiedene `Regelwerk`-Klassen. Funktional ohne Wirkung.
11. **Fehlermeldungen nutzen Python-Formatierung:** `f"{einkauf.wochenmarkt_menge}"` → `301.0`,
    `f"{x:.0f}"` rundet half-to-even (Banker's Rounding), bei negativem Bestand z. B. `(-120)`.
12. **Rundung der Slider-Grenzen:** Die Oberfläche nutzt `int(...)` (Abschneiden Richtung 0),
    nicht `round()`. Die Logik prüft gegen den ungerundeten Float-Wert `max(bestand, 0.0)`.
13. **Log-Zeile:** `anteil_spot=0.0`, `anteil_grundlast=1.0`, `referenzergebnis_nichthandeln=0.0`
    sind fest verdrahtet; `rest_long_short` ist die Summe der Tagessalden (nicht der Endbestand).
    `Tagesabrechnung.ausgleichskosten` ist immer 0.
14. **`data_store/spiellog.csv`** enthält gemischte Zahlenformate (`436.71999999999997` neben
    `120.50`) – relevant für Phase 5.
15. **`levels/base.py` wird nicht benutzt:** `Level1Grundlast` und `Level2Ereignisse` erben
    nicht von `Level` und haben eine eigene, tageweise Schnittstelle. `base.py`,
    `Rundenergebnis`, `Spieldurchlauf`, `Marktpreise`, `Beschaffungsentscheidung`, `Bedarf`,
    `Kostenaufstellung`, `TagesBedarf`, `Tagesergebnis`, `Wochenergebnis` und `Quellentyp`
    sind toter Code. Trotzdem 1:1 portiert.
16. **Ergebnis hängt von der Python-Version ab:** `sum()` rechnet erst ab Python 3.12
    kompensiert. Lief die alte Anwendung mit Python 3.10/3.11 (laut `pyproject.toml` erlaubt),
    können dort gespeicherte Wochenergebnisse in den letzten Binärstellen von den
    Referenzwerten (Python 3.13) abweichen. Angezeigt wird ohnehin auf 2 Nachkommastellen.
17. **Level 2 prüft das Wochenmarkt-Limit doppelt:** zuerst gegen das heutige Limit
    (`_pruefe_verfuegbarkeit`, Meldung „heutige Limit“), danach in Level 1 gegen
    `regelwerk.wochenmarkt_limit_tag` (Meldung „Tageslimit“). Die Level-1-Meldung kann in
    Level 2 nur kommen, wenn ein Ereignis das Limit *erhöht* – das tut keines der
    Standard-Ereignisse.
18. **Beschreibung eines Referenzfalls ist ungenau** (Fehler in Phase 0, Daten korrekt):
    `level2_grenzfaelle.json` → `fehler_wochenmarkt_ueber_regelwerk_limit` sagt
    „Level-1-Pruefung zuerst“; tatsächlich greift die Level-2-Prüfung zuerst (siehe 17), die
    gespeicherte Meldung „...das heutige Limit von 300 Stueck.“ stammt aus Python und ist
    richtig. Da `tests/referenz/` nicht geändert werden darf, bleibt der Text stehen.
19. **Die alte App liest ihr eigenes Log ungenau ein:** `to_csv` schreibt Wochenergebnisse
    exakt (Python-`repr`), aber `pd.read_csv` nutzt standardmäßig `float_precision="high"`, das
    nicht immer korrekt rundet: Aus `-478.05999999999995` wird `-478.06` (eine Binärstelle
    daneben). Betroffen: 193 von 773 Werten der KPI-Referenz (76 von 300 bei
    `level1_wochen`); mit `float_precision="round_trip"` wären es 0. Ranking, Dashboard und
    KPIs der alten App rechneten also mit minimal verfälschten Werten (bei 2 Nachkommastellen
    unsichtbar). Die KPI-Soll-Werte enthalten genau diese eingelesenen Werte als Eingabe.
20. **Regelwerk-Änderung erreicht laufende Level nicht** (in Phase 6/7 so nachgebildet): `st.session_state.level1/level2`
    werden einmal je Sitzung mit dem damaligen Regelwerk erzeugt; speichert die
    Regelwerk-Seite ein neues, rechnen die Level weiter mit dem alten, während die Texte der
    Spielseite (und in Level 1 die Mosterei-Slider-Grenze) schon das neue zeigen. Bis zum
    Durchlauf „Regelwerk“ unverändert nachgebildet (Level-Objekt je Sitzung); siehe
    Abweichung 22.
21. **`render_player_selector()`** in `ui/components.py` wird nirgends aufgerufen (die Startseite hat
    eigene Händler-Karten); `zeige_rundenergebnis_karten()` ebenso.
22. **Gemeinsame Session-Schlüssel der beiden Level-Seiten** – siehe Abweichung 17.
23. **Ranking bei Gleichstand prozessorabhängig** (numpy-SIMD-Sortierung) – siehe Abweichung 23.
24. **`groupby().idxmax()` mit nur fehlenden Endergebnissen** würfe in pandas 3 einen Fehler
    (Seite stürzt ab). Kann mit Spielständen dieser App nicht auftreten (Endergebnis ist immer
    gesetzt, die Migration verwirft Zeilen ohne Endergebnis); die TS-Version überspringt solche
    Spieler.
25. **„Wähle links dein Level“** (Meldung nach „Spiel starten“) verweist auf die
    Streamlit-Seitenleiste. In der Web-Version liegt die Navigation oben; der Text ist trotzdem
    wörtlich übernommen (siehe offene Frage 11). **Seit 3m „oben“ (Abweichung 35).**
26. **Neu gegründeter Händler hat noch keine Karte:** Namen kommen nur aus abgeschlossenen
    Wochen; bis zur ersten fertigen Woche erscheint der Händler nur in der Vorschau – und sein
    Name gilt noch nicht als vergeben (ein zweiter Spieler könnte ihn ebenfalls gründen).
    Unverändert übernommen.
27. **Tutorial-Texte widersprechen dem Spiel** (wörtlich übernommen): „100 Äpfel täglich“ beim
    Obstbauer und „80 Äpfel“ beim Schulessen sind die Regelwerk-Standardwerte, gespielt wird mit
    `config.json` (200 bzw. 90); „eine Obergrenze für die gesamte Woche“ beim Importeur stimmt
    nicht – das Limit gilt nur als Slider-Maximum pro Tag (Auffälligkeit 2). **Importeur-Text
    seit 3m korrigiert (Abweichung 36);** die Zahlen 100/80 bleiben als Beispiel (offene Frage 12).
28. **CSS-Absichten werden von Streamlit nicht dargestellt** (leere Rahmen, 16-px-Überschriften,
    schlichte Knöpfe) – im laufenden Original gemessen, siehe 3i und Abweichung 29.
29. **Felder mit `key` auf der Regelwerk-Seite** (W1 und Nachfragemenge) springen bei
    „Standardwerte wiederherstellen“ nicht zurück; wer danach speichert, speichert die alten
    Eingaben (gemessen, nachgebildet). Die Erfolgsmeldung nach dem Zurücksetzen ist nie zu sehen
    (`st.rerun()` direkt danach; nachgebildet). Der Text „mit begrenzter Gesamtmenge“ beim
    Importeur widerspricht dem tatsächlichen Tageslimit (Auffälligkeit 2). **Text seit 3m
    „mit täglicher Obergrenze“ (Abweichung 36).**

---

## 6. Offene Fragen

1. ~~offen~~ **Fehlertexte:** Entschieden (3m): freundliche Texte in der Anzeige, Originaltexte
   bleiben intern für die Referenztests (Abweichung 34).
2. **Level-2-Mosterei-Fehler (Auffälligkeit 4):** ~~offen~~ Phase 6/1: Fehlerkasten mit der
   Originalmeldung, Tag bleibt offen, Eingaben bleiben erhalten (wie in Streamlit). Logik
   unverändert.
3. **Speichern nach jedem Spieltag:** ~~offen~~ Umgesetzt in Phase 5: Unvollständige Wochen
   zählen nicht für Ranking/Dashboard/Namensprüfung (wie bisher).
4. ~~offen~~ **Regelwerk-Seite:** `config.json` im gemeinsamen Ordner (neben `spielstaende/`);
   ohne Datei gilt das eingebaute Regelwerk. Entschieden (3m): jeder darf es ändern, kein Schutz.
5. ~~offen~~ **Auflösen des Unterordners:** Erledigt (3m) wie vorgeschlagen. Die Zielstruktur kollidierte mit dem Legacy-Code im
   Wurzelverzeichnis (`config/`, `src/`, `tests/`, `README.md`). Vorschlag: Legacy-Code beim
   Auflösen nach `legacy/` verschieben (Pfad für `tools/referenz_erzeugen.py --legacy`
   anpassen), danach Inhalt von `apfelportfolio-web/` in die Wurzel.
6. **GitLab:** Das Repo liegt derzeit auf GitHub. Wird es nach GitLab gespiegelt/umgezogen?
   Bis dahin läuft `.gitlab-ci.yml` nirgends automatisch; lokal sind alle Jobschritte geprüft.
7. **Python-Version der alten Anwendung:** Mit welcher Python-Version wurde die EXE gebaut
   (siehe Auffälligkeit 16)? Relevant nur für den Vergleich alter Log-Werte in Phase 5.
8. ~~offen~~ **Spiellog-Migration – welcher Zahlenwert gilt?** Phase 5: exakter Text-Wert. Wegen Auffälligkeit 19 gibt es
   für ein Wochenergebnis zwei Lesarten: der exakte Wert im CSV-Text (Python `float()`,
   `round_trip`) oder der Wert, den die alte App nach `read_csv` sah (`high`). Vorschlag: der
   exakte Text-Wert (= tatsächliches Spielergebnis); die Migration weist aus, bei wie vielen
   Zeilen sich das in der letzten Binärstelle vom alten Anzeigewert unterscheidet.
9. ~~offen~~ Entschieden (3m): nur Hinweis im Tutorial, kein automatischer Download
   (Abweichung 37). **Rückfallebene (Firefox/Safari):** Soll nach jedem Spieltag automatisch eine Sammeldatei
   heruntergeladen werden (viele Downloads) oder nur per Knopf mit Hinweis „ungesichert“?
   Vorschlag für Phase 6: Knopf + deutlicher Hinweis; Chrome/Edge (Ordnerzugriff) empfehlen.
10. **Test auf einem echten Rechner** (spätestens in Phase 6): Ordner-Dialog auf dem
    Netzlaufwerk, Schreibrechte für mehrere Benutzer, gemerkter Ordner nach Browser-Neustart
    bei Start per Doppelklick.
11. ~~offen~~ **Text „Wähle links dein Level, um zu starten.“:** Entschieden (3m): „oben“.
12. ~~offen~~ **Tutorial-Zahlen** „100 Äpfel täglich“ (Obstbauer) und „80 Äpfel“ (Schulessen):
    Entschieden (3m): bleiben – sie stehen ausdrücklich als „Beispiel“ da.
