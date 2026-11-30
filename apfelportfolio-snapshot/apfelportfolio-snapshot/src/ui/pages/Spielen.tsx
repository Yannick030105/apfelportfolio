/**
 * Spielseite fuer alle Level (Level 1 und 2 auf einer Seite).
 *
 * Quelle (Python): ui/pages/1_spielen.py und ui/pages/level_2.py. Texte und
 * Slider-Grenzen wie dort; gerechnet wird nur in src/levels/ (ueber die
 * gemeinsame Schnittstelle aus registry.ts), der Zustand liegt in
 * src/state/spielzustand.ts.
 *
 * Nachgebildetes Streamlit-Verhalten (Details in MIGRATION_NOTES, Phase 6):
 *   - Jede Eingabe zeichnet die Seite neu (Rerun); der Tageskontext wird dabei
 *     wie in level_2.py jedes Mal neu berechnet.
 *   - Ein abgelehnter Handel (ValueError) erscheint als Fehlerkasten unter dem
 *     Handelstisch - mit freundlichem Hinweis statt Python-Meldung (bewusste
 *     Abweichung); wie bei einer Streamlit-Ausnahme endet die Seite dort
 *     (keine Wochenuebersicht) bis zur naechsten Eingabe.
 *
 * Ueberarbeitet (Entscheidung des Projektteams, MIGRATION_NOTES Abweichungen 43-47):
 *   - "Ich kaufe ein" / "Ich verkaufe" statt "Marktuebersicht" und "Bedarf":
 *     einheitliche Zeilen Partner - Menge - Preis - Trend, in beiden Leveln
 *     gleich beschriftet. Ein Klick auf den Trend klappt Preisstufen,
 *     Preislage und Wochenverlauf des Preises auf.
 *   - Regler springen nach "Handel abschliessen" und "Neue Woche starten" auf 0
 *     (im Original behielten sie ihren Wert).
 *   - Knopf "🎓 Tutorial" startet eine kurze gefuehrte Tour.
 *   - Wochenuebersicht mit Mengen x Preisen je Tag, Klick oeffnet die
 *     ausfuehrliche Tagesabrechnung (components/Wochenansicht.tsx).
 */
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { RegelwerkFelder, Tagesmarkt, Tagesnachfrage } from "../../domain/models";
import { pythonSumme } from "../../domain/summe";
import { preislage, preisstufen, tagesdetails, type MarktpreisFeld, type Preisstufe, type TagesDetail } from "../../dashboard/wochenanalyse";
import { WOCHENTAGE } from "../../levels/level1Grundlast";
import type { Eingabegrenzen, LevelId, Tageslage } from "../../levels/registry";
import { WidgetZustand } from "../../state/widgetZustand";
import { fix, mitVorzeichen } from "../format";
import { useSpielzustand } from "../zustandKontext";
import { Ballons, Kopfzeile, KpiKarte, Uebersetzungstabelle } from "../components/allgemein";
import { Klein, Knopf, Meldung, Schalter, Schieberegler, Text, Trenner } from "../components/streamlit";
import { Tour, type TourSchritt } from "../components/Tour";
import { Wochenansicht } from "../components/Wochenansicht";

// ---------------------------------------------------------------------------
// Texte je Level (woertlich aus 1_spielen.py bzw. level_2.py)
// ---------------------------------------------------------------------------
function beschreibung(levelId: LevelId, rw: RegelwerkFelder): string {
  if (levelId === "level2") {
    return (
      "Wie in Level 1 deckst du den Bedarf tageweise – aber jeden Tag tritt " +
      "ein Ereignis ein, das Preise, Mengen, Verfügbarkeiten oder Limits " +
      "verändert. Manche Ereignisse verlangen eine Entscheidung. Reagiere " +
      "über deine Zukäufe. Der Freitags-Ausgleich (Mosterei/Wochenmarkt) " +
      "bleibt automatisch."
    );
  }
  return (
    `Der Obstbauer liefert täglich fix ${fix(rw.obstbauer_menge, 0)} Äpfel für ` +
    `${fix(rw.obstbauer_preis, 2)} €/Stück. Das Schulessen kauft dir täglich fix ` +
    `${fix(rw.schulessen_menge, 0)} Äpfel zu ${fix(rw.schulessen_preis, 2)} €/Stück ab. ` +
    `Die Bäckerei fragt zusätzlich eine zufällige Menge zwischen ` +
    `${fix(rw.baeckerei_menge_min, 0)} und ${fix(rw.baeckerei_menge_max, 0)} Äpfeln zu ` +
    `einem tagesabhängigen Preis nach und wird immer vollständig beliefert. ` +
    "Am Freitag wird ein verbleibender Überschuss automatisch an die Mosterei " +
    "verkauft bzw. eine Fehlmenge automatisch am Wochenmarkt zugekauft."
  );
}

/** set_page_config(page_title=..., page_icon=...) der Original-Seiten */
export const SEITENKOPF: Readonly<Record<LevelId, { titel: string; icon: string }>> = {
  level1: { titel: "Level 1 – Apfelportfolio", icon: "🍎" },
  level2: { titel: "Level 2 – Apfelportfolio", icon: "🌩️" },
};

// ---------------------------------------------------------------------------
// Handelsuebersicht: "Ich kaufe ein" / "Ich verkaufe"
// ---------------------------------------------------------------------------
const PREISNAME: Readonly<Record<MarktpreisFeld, string>> = {
  preis_importeur: "Importeur",
  preis_wochenmarkt: "Wochenmarkt",
  preis_baeckerei: "Bäckerei",
  preis_mosterei: "Mosterei",
};

function TrendPfeil({ aktuell, vorher }: { aktuell: number; vorher: number | null }) {
  if (vorher === null) return <span class="trend flat">▬</span>;
  if (aktuell > vorher) return <span class="trend up">▲</span>;
  if (aktuell < vorher) return <span class="trend down">▼</span>;
  return <span class="trend flat">▬</span>;
}

interface Partnerzeile {
  key: string;
  icon: string;
  farbe: string;
  name: string;
  menge: string;
  preis: number;
  /** null = Fixpreis (nicht aufklappbar) */
  feld: MarktpreisFeld | null;
  gesperrt: boolean;
}

interface PreisKontext {
  lage: Tageslage;
  stufen: readonly Preisstufe[];
  vortage: readonly TagesDetail[];
  /** Markt des Vortags (Trendpfeil wie im Original aus der Preishistorie) */
  vorher: Tagesmarkt | null;
}

function PreisDetail({ feld, k }: { feld: MarktpreisFeld; k: PreisKontext }) {
  const heute = k.lage.markt[feld];
  const gewuerfelt = k.lage.markt_gewuerfelt[feld];
  const w1 = k.lage.markt_gewuerfelt.zufallspreis;
  const lage = preislage(heute, k.stufen, feld);
  const erste = k.stufen[0];
  return (
    <div class="preis-detail">
      <p class="preis-detail-titel">Mögliche Preise ({PREISNAME[feld]})</p>
      <div class="preis-stufen">
        {k.stufen.map((s) => (
          <span key={s.w1} class={s.w1 === w1 ? "preis-stufe heute" : "preis-stufe"} title={`Würfel ${s.w1}`}>
            {fix(s.preise[feld], 2)}
          </span>
        ))}
      </div>
      {lage !== null ? (
        <div class="preis-lage" aria-label={`Preislage: ${Math.round(lage * 100)} % zwischen günstigster und teuerster Stufe`}>
          <span>günstig</span>
          <span class="preis-lage-balken">
            <span class="preis-lage-punkt" style={{ left: `${lage * 100}%` }} />
          </span>
          <span>teuer</span>
        </div>
      ) : null}
      {Math.abs(heute - gewuerfelt) > 1e-9 ? (
        <p class="preis-detail-ereignis">
          ⚡ Heute durch das Ereignis verändert: gewürfelt {fix(gewuerfelt, 2)} € → heute {fix(heute, 2)} €
        </p>
      ) : null}
      <p class="preis-detail-titel">Diese Woche</p>
      <div class="preis-verlauf">
        {k.vortage.map((d) => (
          <span key={d.tag_index}>
            {d.tag.slice(0, 2)} <b>{fix(d.preise[feld], 2)}</b>
          </span>
        ))}
        <span class="heute">
          Heute <b>{fix(heute, 2)}</b>
        </span>
      </div>
      {erste !== undefined ? (
        <p class="preis-detail-info">
          🎲 Alle Marktpreise hängen vom selben Tageswürfel ab (heute {w1}, möglich {erste.w1}–{k.stufen[k.stufen.length - 1]?.w1}):
          Wochenmarkt = Importeur + {fix(erste.preise.preis_wochenmarkt - erste.preise.preis_importeur, 2)} €, Bäckerei = Importeur +{" "}
          {fix(erste.preise.preis_baeckerei - erste.preise.preis_importeur, 2)} €, Mosterei ={" "}
          {fix((erste.preise.preis_mosterei / erste.preise.preis_wochenmarkt) * 100, 0)} % des Wochenmarktpreises.
        </p>
      ) : null}
    </div>
  );
}

function Partnerliste({
  titel,
  klasse,
  zeilen,
  k,
  tour,
  tourTrend,
  children,
}: {
  titel: string;
  klasse: string;
  zeilen: readonly Partnerzeile[];
  k: PreisKontext;
  tour: string;
  tourTrend?: string;
  children?: preact.ComponentChildren;
}) {
  const [offen, setOffen] = useState<MarktpreisFeld | null>(null);
  return (
    <div class={`desk-panel partner-panel ${klasse}`} data-tour={tour}>
      <p class="desk-panel-title">{titel}</p>
      <div class="partner-kopf" aria-hidden="true">
        <span>Partner</span>
        <span>Menge</span>
        <span>Preis</span>
        <span>Trend</span>
      </div>
      {zeilen.map((z) => {
        const ist_offen = z.feld !== null && offen === z.feld;
        const vorher = z.feld !== null && k.vorher !== null ? k.vorher[z.feld] : null;
        return (
          <div class={`partner-zeile${z.gesperrt ? " gesperrt" : ""}${ist_offen ? " offen" : ""}`} key={z.key}>
            <div class="partner-haupt">
              <span class="partner-name">
                <span class="price-icon" style={{ background: z.farbe }}>
                  {z.icon}
                </span>
                {z.name}
              </span>
              <span class="partner-menge">{z.menge}</span>
              <span class="partner-preis">{fix(z.preis, 2)} €</span>
              {z.feld !== null ? (
                <button
                  type="button"
                  class="partner-trend"
                  aria-expanded={ist_offen}
                  title="Preisinfo aufklappen"
                  data-tour={tourTrend !== undefined && z.key === tourTrend ? "preisinfo" : undefined}
                  onClick={() => setOffen(ist_offen ? null : z.feld)}
                >
                  {z.gesperrt ? <span class="trend blocked">✕</span> : <TrendPfeil aktuell={z.preis} vorher={vorher} />}
                  <span class="partner-trend-pfeil">{ist_offen ? "▴" : "▾"}</span>
                </button>
              ) : (
                <span class="partner-fix">fix</span>
              )}
            </div>
            {ist_offen && z.feld !== null ? <PreisDetail feld={z.feld} k={k} /> : null}
          </div>
        );
      })}
      {children}
    </div>
  );
}

function stk(x: number): string {
  return `${fix(x, Number.isInteger(x) ? 0 : 1)} Äpfel`;
}

function einkaufszeilen(lage: Tageslage, rw: RegelwerkFelder, basis: Eingabegrenzen): Partnerzeile[] {
  const m = lage.markt;
  const k = lage.kontext;
  const freitag = lage.tag_index === WOCHENTAGE.length - 1;
  const importeur_gesperrt = basis.importeur_max === null;
  const wochenmarkt_gesperrt = basis.wochenmarkt_max === null;
  return [
    { key: "obstbauer", icon: "🌳", farbe: "#EEF3E2", name: "Obstbauer", menge: `${stk(lage.obstbauer_menge)} · automatisch`, preis: rw.obstbauer_preis, feld: null, gesperrt: false },
    {
      key: "importeur",
      icon: "🚢",
      farbe: "#FCEBD9",
      name: "Importeur",
      menge: !importeur_gesperrt ? `bis ${stk(basis.importeur_max as number)} heute` : k !== null && !k.importeur_verfuegbar ? "heute gesperrt (Ereignis)" : "nur Mo–Mi",
      preis: m.preis_importeur,
      feld: "preis_importeur",
      gesperrt: importeur_gesperrt,
    },
    {
      key: "wochenmarkt",
      icon: "🧺",
      farbe: "#EAF1EF",
      name: "Wochenmarkt",
      menge: wochenmarkt_gesperrt ? "heute geschlossen (Ereignis)" : `bis ${stk(basis.wochenmarkt_max as number)} heute${freitag ? " · Fehlmenge automatisch" : ""}`,
      preis: m.preis_wochenmarkt,
      feld: "preis_wochenmarkt",
      gesperrt: wochenmarkt_gesperrt,
    },
  ];
}

function verkaufszeilen(lage: Tageslage, rw: RegelwerkFelder, grenzen: Eingabegrenzen): Partnerzeile[] {
  const m = lage.markt;
  const mosterei =
    grenzen.mosterei_max === null
      ? "Überschuss automatisch (Freitag)"
      : grenzen.mosterei_max === 0
        ? "kein Überschuss"
        : `bis ${stk(grenzen.mosterei_max)} (Überschuss)`;
  return [
    { key: "schulessen", icon: "🏫", farbe: "#F3ECF7", name: "Schulessen", menge: `${stk(lage.nachfrage.schulessen)} · automatisch`, preis: rw.schulessen_preis, feld: null, gesperrt: false },
    { key: "baeckerei", icon: "🥐", farbe: "#FBEAEA", name: "Bäckerei", menge: `${stk(lage.nachfrage.baeckerei_bestellt)} · automatisch`, preis: m.preis_baeckerei, feld: "preis_baeckerei", gesperrt: false },
    { key: "mosterei", icon: "🍹", farbe: "#F1EEE8", name: "Mosterei", menge: mosterei, preis: m.preis_mosterei, feld: "preis_mosterei", gesperrt: false },
  ];
}

/** Kurzer Nachrichtentext, abgeleitet aus den vorhandenen Tagesdaten. */
function marktnachricht(nachfrage: Tagesnachfrage, rw: RegelwerkFelder): string {
  const spanne = rw.baeckerei_menge_max - rw.baeckerei_menge_min;
  const schwelle_hoch = rw.baeckerei_menge_min + spanne * 0.66;
  const schwelle_niedrig = rw.baeckerei_menge_min + spanne * 0.33;
  if (nachfrage.baeckerei_bestellt >= schwelle_hoch) {
    return "📢 Heute hohe Nachfrage der Bäckerei – plane den Zukauf großzügig ein.";
  }
  if (nachfrage.baeckerei_bestellt <= schwelle_niedrig) {
    return "📢 Ruhiger Tag: Die Bäckerei fragt heute nur wenig nach.";
  }
  return "📢 Die Nachfrage der Bäckerei liegt heute im mittleren Bereich.";
}

/** Erwartete Ernte (Obstbauer-Liefermenge nach Ereigniswirkung) - nur Level 2. */
function Wetterkarte({ lage, rw }: { lage: Tageslage; rw: RegelwerkFelder }) {
  const erwartete_ernte = lage.obstbauer_menge;
  const regulaere_ernte = rw.obstbauer_menge;
  let icon = "⛅";
  let sub = "Ernte wie gewohnt.";
  if (erwartete_ernte > regulaere_ernte) {
    icon = "☀️";
    sub = "Gute Ernte – mehr Äpfel als üblich verfügbar.";
  } else if (erwartete_ernte < regulaere_ernte) {
    icon = "🌧️";
    sub = "Geringere Ernte als üblich – Angebot ist knapper.";
  }
  return (
    <div class="weather-card">
      <p class="weather-card-title">🌤️ Wetterkarte</p>
      <div class="weather-main">
        <span class="weather-icon">{icon}</span>
        <div>
          <div class="weather-harvest">{fix(erwartete_ernte, 0)} Äpfel</div>
          <div class="weather-sub">Erwartete Ernte (regulär {fix(regulaere_ernte, 0)})</div>
        </div>
      </div>
      <p class="weather-sub" style={{ marginTop: "0.5rem" }}>
        {sub}
      </p>
    </div>
  );
}

function Ereigniskarte({ lage }: { lage: Tageslage }) {
  const e = lage.ereignis;
  if (e === null) return null;
  return (
    <div class="event-card">
      <p class="event-card-title">⚡ {e.titel}</p>
      <p class="event-card-desc">{e.beschreibung}</p>
      {e.hinweis !== "" ? <p class="event-card-tip">💡 {e.hinweis}</p> : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Gefuehrte Tour
// ---------------------------------------------------------------------------
function tourschritte(mitEreignissen: boolean): TourSchritt[] {
  return [
    { ziel: "kpis", titel: "Dein Stand", text: "Hier siehst du Kontostand, Portfoliostand (Äpfel im Lager), den aktuellen Tag und dein Wochenergebnis." },
    ...(mitEreignissen
      ? [{ ziel: "ereignis", titel: "Ereignis des Tages", text: "In Level 2 passiert jeden Tag etwas. Lies zuerst, was das Ereignis verändert – manchmal musst du Ja oder Nein sagen." }]
      : []),
    { ziel: "einkauf", titel: "1. Ich kaufe ein", text: "Der Obstbauer liefert automatisch. Beim Importeur (nur Mo–Mi) und am Wochenmarkt kannst du zusätzlich einkaufen – bis zur angezeigten Tagesmenge." },
    { ziel: "verkauf", titel: "2. Ich verkaufe", text: "Schulessen und Bäckerei bekommen ihre Äpfel automatisch. Rechne: Reicht dein Bestand für ihren Bedarf? Überschuss kannst du Mo–Do an die Mosterei verkaufen." },
    { ziel: "preisinfo", titel: "3. Ist der Preis gut?", text: "Klicke auf den Trend, um alle möglichen Preise, die Preislage von günstig bis teuer und den Verlauf dieser Woche zu sehen." },
    { ziel: "konsole", titel: "4. Mengen einstellen", text: "Stelle mit den Reglern ein, wie viele Äpfel du zukaufst oder an die Mosterei verkaufst." },
    { ziel: "abschliessen", titel: "5. Handel abschließen", text: "Ein Klick rechnet den Tag ab. Danach springen die Regler auf 0 und der nächste Tag beginnt. Am Freitag gleicht das Spiel automatisch aus." },
    { ziel: "woche", titel: "6. Wochenübersicht", text: "Jeder abgeschlossene Tag erscheint hier. Klicke auf eine Kachel, um die ausführliche Abrechnung mit allen Preisen und Mengen zu sehen." },
  ];
}

// ---------------------------------------------------------------------------
// Seite
// ---------------------------------------------------------------------------
const SLIDER_IMPORTEUR = "Zukauf beim Importeur (Äpfel)";
const SLIDER_WOCHENMARKT = "Zukauf am Wochenmarkt (Äpfel)";
const SLIDER_MOSTEREI = "Verkauf an Mosterei";

export function Spielen({ levelId }: { levelId: LevelId }) {
  const z = useSpielzustand();
  // Widget-Zustand lebt so lange wie die Seite (Seitenwechsel = Streamlit verwirft ihn)
  const widgets = useRef(new WidgetZustand()).current;
  const [, setDurchlauf] = useState(0);
  const [tour, setTour] = useState(false);
  widgets.beginneDurchlauf();
  useEffect(() => widgets.beendeDurchlauf());

  const sitzung = z.spieler !== null ? z.sitzung(levelId) : null;
  const stand = sitzung?.spielstand;
  const details = useMemo(() => (stand !== undefined ? tagesdetails(stand) : []), [stand]);
  const rwLevel = sitzung?.level.regelwerk;
  const stufen = useMemo(() => (rwLevel !== undefined ? preisstufen(rwLevel.als_dict()) : []), [rwLevel]);

  if (sitzung === null) {
    return <Meldung art="fehler">Bitte wähle zuerst auf der Startseite einen Spieler aus.</Meldung>;
  }

  const level = sitzung.level;
  const rw = z.regelwerk; // st.session_state.regelwerk (Beschreibungstext)
  const woche = sitzung.woche;
  const tag_index = sitzung.tag_index;
  const mitEreignissen = level.hat_ereignisse;
  const spanne: [number, number] = [level.regelwerk.baeckerei_preis_min, level.regelwerk.baeckerei_preis_max];

  /** Jede Eingabe startet einen neuen Durchlauf (Streamlit-Rerun) ohne Fehlerkasten. */
  const neuzeichnen = (aktion: () => void) => {
    aktion();
    z.verwerfe_fehler(levelId);
    setDurchlauf((d) => d + 1);
  };

  const neue_woche = async () => {
    await z.neue_woche(levelId);
    widgets.alle_zuruecksetzen();
    setDurchlauf((d) => d + 1);
  };

  const kopf = (
    <>
      <Kopfzeile titel={level.titel} />
      <Text>{beschreibung(levelId, rw)}</Text>
      <Uebersetzungstabelle />
      <Trenner />
      <div class="raster raster-4" data-tour="kpis">
        <KpiKarte label="Kontostand (Woche bisher)" wert={`${fix(pythonSumme(woche.tage.map((t) => t.tagesergebnis)), 2)} €`} />
        <KpiKarte label="Portfoliostand" wert={`${mitVorzeichen(level.portfoliostand, 0)} Äpfel`} />
        <KpiKarte label="Tag" wert={`${Math.min(tag_index + 1, WOCHENTAGE.length)} / ${WOCHENTAGE.length}`} />
        <KpiKarte label="Wochenergebnis" wert={`${fix(woche.wochenergebnis, 2)} €`} />
      </div>
      <div class="abstand-l" />
      <div class="spiel-knoepfe">
        <Knopf onClick={() => void neue_woche()}>🔄 Neue Woche starten</Knopf>
        <Knopf onClick={() => setTour(true)} disabled={tag_index >= WOCHENTAGE.length}>
          🎓 Tutorial
        </Knopf>
      </div>
      <div class="abstand-s" />
    </>
  );

  if (tag_index >= WOCHENTAGE.length) {
    const ergebnis = woche.wochenergebnis;
    return (
      <>
        {kopf}
        <Wochenansicht details={details} preisstufe_spanne={spanne} />
        <p class="menu-heading">🏁 Woche beendet</p>
        {ergebnis >= 0 ? (
          <>
            <Meldung art="erfolg">Starke Woche! Wochenergebnis: {fix(ergebnis, 2)} €</Meldung>
            <Ballons key={sitzung.spielstand.id} />
          </>
        ) : (
          <Meldung art="fehler">Die Woche war negativ. Wochenergebnis: {fix(ergebnis, 2)} €</Meldung>
        )}
      </>
    );
  }

  const lage = z.lage(sitzung);
  if (lage === null) return kopf; // Tag wird gerade gezogen
  const tag_name = WOCHENTAGE[tag_index] as string;
  const ereignis = lage.ereignis;
  const kontext = lage.kontext;

  // --- Handelskonsole: Slider in der Reihenfolge des Originals --------------
  const basis = level.eingabegrenzen(lage, 0, 0, rw);
  let importeur_menge = 0;
  let importeurAnzeige;
  if (basis.importeur_max !== null) {
    const id = WidgetZustand.id("slider", SLIDER_IMPORTEUR, [0, basis.importeur_max, 0]);
    importeur_menge = widgets.wert(id, 0);
    importeurAnzeige = (
      <>
        <p class="console-slider-label">🚢 Importeur</p>
        <Schieberegler beschriftung={SLIDER_IMPORTEUR} min={0} max={basis.importeur_max} wert={importeur_menge} onChange={(w) => neuzeichnen(() => widgets.setze(id, w))} />
      </>
    );
  } else if (kontext !== null && !kontext.importeur_verfuegbar) {
    importeurAnzeige = <Klein>🚢 Importeur heute nicht verfügbar (Ereignis).</Klein>;
  } else {
    importeurAnzeige = <Klein>🚢 Importeur nicht mehr verfügbar (nur Mo–Mi).</Klein>;
  }

  let wochenmarkt_menge = 0;
  let wochenmarktAnzeige;
  if (basis.wochenmarkt_max !== null) {
    const id = WidgetZustand.id("slider", SLIDER_WOCHENMARKT, [0, basis.wochenmarkt_max, 0]);
    wochenmarkt_menge = widgets.wert(id, 0);
    wochenmarktAnzeige = (
      <>
        <p class="console-slider-label">🧺 Wochenmarkt</p>
        <Schieberegler beschriftung={SLIDER_WOCHENMARKT} min={0} max={basis.wochenmarkt_max} wert={wochenmarkt_menge} onChange={(w) => neuzeichnen(() => widgets.setze(id, w))} />
      </>
    );
  } else {
    wochenmarktAnzeige = <Klein>🧺 Wochenmarkt heute geschlossen (Ereignis).</Klein>;
  }

  // Mosterei-Maximum haengt von den aktuell eingestellten Zukaeufen ab
  const grenzen = level.eingabegrenzen(lage, importeur_menge, wochenmarkt_menge, rw);
  let mosterei_menge = 0;
  let mostereiAnzeige;
  if (grenzen.mosterei_max === null) {
    mostereiAnzeige = <Klein>🍹 Freitags-Ausgleich läuft automatisch: Überschuss → Mosterei, Fehlmenge → Wochenmarkt.</Klein>;
  } else if (grenzen.mosterei_max === 0) {
    mostereiAnzeige = (
      <>
        <p class="console-slider-label">🍹 Mosterei</p>
        <Klein>Kein Überschuss vorhanden – heute kein Verkauf an die Mosterei möglich.</Klein>
      </>
    );
  } else {
    const id = WidgetZustand.id("slider", SLIDER_MOSTEREI, [0, grenzen.mosterei_max, 0]);
    mosterei_menge = widgets.wert(id, 0);
    mostereiAnzeige = (
      <>
        <p class="console-slider-label">🍹 Mosterei</p>
        <Schieberegler beschriftung={SLIDER_MOSTEREI} min={0} max={grenzen.mosterei_max} wert={mosterei_menge} onChange={(w) => neuzeichnen(() => widgets.setze(id, w))} />
      </>
    );
  }

  const abschliessen = async () => {
    await z.schliesse_tag_ab(levelId, {
      importeur_menge,
      wochenmarkt_menge,
      mosterei_menge,
    });
    // Neu: nach erfolgreichem Abschluss beginnen alle Regler wieder bei 0
    if (sitzung.fehler === null) {
      widgets.alle_zuruecksetzen();
      setDurchlauf((d) => d + 1);
    }
  };

  const preiskontext: PreisKontext = {
    lage,
    stufen,
    vortage: details,
    vorher: sitzung.preishistorie.length > 0 ? (sitzung.preishistorie[sitzung.preishistorie.length - 1] as Tagesmarkt) : null,
  };
  const lrw = level.regelwerk;

  return (
    <>
      {kopf}
      <p class="menu-heading">
        🛒 Handelstisch – {tag_name} (Tag {tag_index + 1} von 5)
      </p>
      {mitEreignissen ? (
        <div class="raster raster-ereignis" data-tour="ereignis">
          <div>
            <Ereigniskarte lage={lage} />
            {ereignis !== null && ereignis.entscheidung_text !== null ? (
              <Schalter beschriftung={ereignis.entscheidung_text} wert={sitzung.ereignis_zugestimmt} onChange={(w) => z.setze_zustimmung(levelId, w)} />
            ) : null}
          </div>
          <div>
            <Wetterkarte lage={lage} rw={rw} />
          </div>
        </div>
      ) : null}

      <div class="raster raster-tisch-3">
        <div>
          <Partnerliste titel="⬇️ Ich kaufe ein" klasse="einkauf" zeilen={einkaufszeilen(lage, lrw, basis)} k={preiskontext} tour="einkauf" tourTrend="wochenmarkt" />
        </div>
        <div>
          <Partnerliste titel="⬆️ Ich verkaufe" klasse="verkauf" zeilen={verkaufszeilen(lage, lrw, grenzen)} k={preiskontext} tour="verkauf">
            <div class="news-box">{marktnachricht(lage.nachfrage, rw)}</div>
          </Partnerliste>
        </div>
        <div>
          <div class="console-panel" data-tour="konsole">
            <p class="console-title">🎛️ Handelskonsole</p>
            {importeurAnzeige}
            {wochenmarktAnzeige}
            {mostereiAnzeige}
            <div class="abstand-s" />
            <span data-tour="abschliessen" class="tour-block">
              <Knopf klasse="trade-button" onClick={() => void abschliessen()}>
                💰 Handel abschließen
              </Knopf>
            </span>
          </div>
        </div>
      </div>

      {sitzung.fehler !== null ? (
        <Meldung art="fehler">
          <strong>Das geht so nicht:</strong> {sitzung.fehler}
        </Meldung>
      ) : (
        <>
          <div class="abstand-m" />
          <div data-tour="woche">
            <Wochenansicht details={details} preisstufe_spanne={spanne} />
          </div>
        </>
      )}
      {tour ? <Tour schritte={tourschritte(mitEreignissen)} beenden={() => setTour(false)} /> : null}
    </>
  );
}
