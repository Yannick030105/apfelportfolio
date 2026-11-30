/**
 * Dashboard-Seite: Statistik-Bildschirm im Spiel-Design.
 *
 * Quelle (Python): src/apfelportfolio/ui/pages/2_dashboard.py
 * (layout="wide", max. 1180 px). Alle Kennzahlen beziehen sich auf den
 * aktuell gewaehlten Spieler; KPIs aus kpis.ts, Seitenberechnungen aus
 * src/dashboard/dashboard.ts. Texte und Formate woertlich.
 *
 * Nachgebildetes Streamlit-Verhalten (MIGRATION_NOTES, Phase 6/3):
 *   - Log bei jedem Aufruf neu lesen (repo.alle_laden()).
 *   - st.selectbox("Level"): Auswahl bleibt, solange die Seite offen ist;
 *     beim Wiederkommen steht sie wieder auf "Level 1".
 *   - Diagramme in zwei Spalten; Achievements in der schmalen rechten Spalte.
 *
 * Neu (Entscheidung des Projektteams, MIGRATION_NOTES Abweichung 47):
 * "🔎 Wochenanalyse" - Auswahl einer eigenen Woche im gewaehlten Level mit
 * Kennzahlen, Hinweisen, Preis-/Zukauf- und Portfolio-Diagramm sowie der
 * Wochenuebersicht mit ausfuehrlicher Tagesabrechnung.
 */
import { useEffect, useMemo, useState } from "preact/hooks";
import { daten_fuer_level, DASHBOARD_LEVEL, histogramm_klassen, profil } from "../../dashboard/dashboard";
import {
  bestes_ergebnis,
  durchschnittsergebnis,
  ergebnis_streuung,
  ermittele_badges,
  hat_genug_daten_fuer_verlauf,
  schlechtestes_ergebnis,
} from "../../dashboard/kpis";
import { tagesdetails, wochenanalyse } from "../../dashboard/wochenanalyse";
import type { Spielstand } from "../../storage/schema";
import { ergebnisentwicklung_spec, gewinnverteilung_spec, lernkurve_spec } from "../charts/dashboard";
import { portfolio_spec, preise_und_zukauf_spec } from "../charts/woche";
import { Wochenansicht } from "../components/Wochenansicht";
import { KpiKarte } from "../components/allgemein";
import { Auswahl, Klein, Meldung } from "../components/streamlit";
import { VegaDiagramm } from "../components/VegaDiagramm";
import { fix } from "../format";
import { useSpielzustand } from "../zustandKontext";

function Profil({ spieler, p }: { spieler: string; p: ReturnType<typeof profil> }) {
  return (
    <div class="profile-panel">
      <div class="profile-avatar">👤</div>
      <div>
        <p class="profile-name">{spieler}</p>
        <div class="profile-stats">
          <span class="profile-stat">
            Level <b>{p.hoechstes_level !== 0 ? p.hoechstes_level : "–"}</b>
          </span>
          <span class="profile-stat">
            Bestes Ergebnis <b>{fix(p.bestes, 2)} €</b>
          </span>
          <span class="profile-stat">
            Gespielte Wochen <b>{p.anzahl_wochen}</b>
          </span>
        </div>
      </div>
    </div>
  );
}

function Diagramme({ werte, spieler, level }: { werte: readonly number[]; spieler: string; level: number }) {
  const lernkurve = useMemo(() => lernkurve_spec(werte), [werte]);
  const entwicklung = useMemo(() => ergebnisentwicklung_spec(werte), [werte]);
  const verteilung = useMemo(() => gewinnverteilung_spec(werte, histogramm_klassen(werte.length)), [werte]);
  return (
    <>
      <p class="menu-heading">Lernkurve</p>
      {hat_genug_daten_fuer_verlauf(werte.map((endergebnis) => ({ endergebnis }))) ? (
        <VegaDiagramm spec={lernkurve} beschreibung={`Lernkurve von ${spieler} in Level ${level}`} />
      ) : (
        <Klein>Noch zu wenige Durchläufe (mind. 5) für eine aussagekräftige Lernkurve. Bisher: {werte.length}</Klein>
      )}
      <p class="menu-heading">Details</p>
      <div class="raster raster-2">
        <div>
          <VegaDiagramm spec={entwicklung} beschreibung={`Ergebnisentwicklung von ${spieler} in Level ${level}`} />
        </div>
        <div>
          <VegaDiagramm spec={verteilung} beschreibung={`Gewinnverteilung von ${spieler} in Level ${level}`} />
        </div>
      </div>
    </>
  );
}

function wochen_label(s: Spielstand): string {
  const d = s.gestartet_am !== null ? new Date(s.gestartet_am) : null;
  const datum =
    d !== null && !Number.isNaN(d.getTime())
      ? `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} Uhr`
      : "ohne Datum";
  const ergebnis = s.tage.reduce((summe, t) => summe + t.abrechnung.erloes - t.abrechnung.einkaufskosten, 0);
  const status = s.status === "abgeschlossen" ? `${fix(ergebnis, 2)} €` : `läuft (Tag ${s.tage.length}/5, ${fix(ergebnis, 2)} €)`;
  return `Woche vom ${datum} · ${status}`;
}

/** Eigene Wochen mit Tagesdaten, neueste zuerst. */
function eigene_wochen(staende: readonly Spielstand[], spieler: string, level: number): Spielstand[] {
  return staende
    .filter((s) => s.spieler === spieler && s.level === level && s.tage.length > 0 && s.regelwerk !== null)
    .sort((a, b) => ((a.gestartet_am ?? "") < (b.gestartet_am ?? "") ? 1 : (a.gestartet_am ?? "") > (b.gestartet_am ?? "") ? -1 : 0));
}

function Wochenanalyse({ wochen }: { wochen: readonly Spielstand[] }) {
  const [auswahl, setAuswahl] = useState<string | null>(null);
  const stand = wochen.find((w) => w.id === auswahl) ?? wochen[0];
  const details = useMemo(() => (stand !== undefined ? tagesdetails(stand) : []), [stand]);
  const analyse = useMemo(() => (stand !== undefined ? wochenanalyse(stand, details) : null), [stand, details]);
  const preise = useMemo(() => preise_und_zukauf_spec(details), [details]);
  const portfolio = useMemo(() => portfolio_spec(details), [details]);

  return (
    <section class="wochenanalyse">
      <p class="menu-heading">🔎 Wochenanalyse</p>
      {stand === undefined || analyse === null ? (
        <Klein>
          Für dieses Level gibt es noch keine Woche mit gespeicherten Tagesdaten. (Aus dem alten Spiellog übernommene Wochen enthalten keine
          Tagesdaten.)
        </Klein>
      ) : (
        <>
          <Auswahl beschriftung="Woche" optionen={wochen.map((w) => w.id)} wert={stand.id} anzeige={(id) => wochen_label(wochen.find((w) => w.id === id) as Spielstand)} onChange={setAuswahl} />
          <div class="raster raster-4">
            <KpiKarte label="Ergebnis" wert={`${fix(analyse.ergebnis, 2)} €`} />
            <KpiKarte label="Einkaufskosten" wert={`${fix(analyse.einkaufskosten, 2)} €`} />
            <KpiKarte label="Erlöse" wert={`${fix(analyse.erloes, 2)} €`} />
            <KpiKarte label="Ø Zukaufpreis" wert={analyse.zukauf_preis !== null ? `${fix(analyse.zukauf_preis, 2)} €` : "–"} />
          </div>
          {analyse.erkenntnisse.length > 0 ? (
            <div class="erkenntnisse">
              <p class="erkenntnisse-titel">💡 Was diese Woche auffällt</p>
              <ul>
                {analyse.erkenntnisse.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          ) : null}
          <div class="raster raster-2">
            <div>
              <VegaDiagramm key={`p-${stand.id}`} spec={preise} beschreibung="Preise und Zukaufmengen je Tag der gewählten Woche" />
            </div>
            <div>
              <VegaDiagramm key={`s-${stand.id}`} spec={portfolio} beschreibung="Tagesergebnis und Portfoliostand je Tag der gewählten Woche" />
            </div>
          </div>
          <Wochenansicht
            key={stand.id}
            details={details}
            titel="📅 Tage der Woche – Kachel anklicken für die ausführliche Abrechnung"
            preisstufe_spanne={stand.regelwerk !== null ? [stand.regelwerk.baeckerei_preis_min, stand.regelwerk.baeckerei_preis_max] : undefined}
          />
        </>
      )}
    </section>
  );
}

export function Dashboard() {
  const z = useSpielzustand();
  const [level_auswahl, setLevel] = useState<number>(DASHBOARD_LEVEL[0] as number);
  useEffect(() => {
    void z.lade_spielstaende(); // wie repo.alle_laden() bei jedem Aufruf
  }, [z]);

  const spieler = z.spieler;
  const df_alle = z.log_zeilen();
  const df = spieler === null ? [] : daten_fuer_level(df_alle, spieler, level_auswahl);
  const werte = useMemo(() => df.map((r) => r.endergebnis), [df.map((r) => r.endergebnis).join("|")]);

  const kopf = (
    <div class="db-hero">
      <p class="db-hero-titel">📊 Dashboard</p>
      <p class="db-hero-text">Deine Handelsstatistik im Überblick.</p>
    </div>
  );

  if (spieler === null) {
    return (
      <div class="seite-db">
        {kopf}
        <Meldung art="info">Wähle auf der Startseite zuerst einen Händler aus, um dein Dashboard zu sehen.</Meldung>
      </div>
    );
  }
  if (df_alle.length === 0) {
    return (
      <div class="seite-db">
        {kopf}
        <Meldung art="info">Noch keine Durchläufe vorhanden. Spiel zuerst eine Runde.</Meldung>
      </div>
    );
  }

  const streuung = ergebnis_streuung(df);
  return (
    <div class="seite-db">
      {kopf}
      <Profil spieler={spieler} p={profil(df_alle, spieler)} />
      <Auswahl
        beschriftung="Level"
        optionen={DASHBOARD_LEVEL}
        wert={level_auswahl}
        anzeige={(l) => `Level ${l}`}
        onChange={setLevel}
      />
      {df.length === 0 ? (
        <>
          <Meldung art="info">Noch keine Durchläufe für dieses Level. Spiel zuerst eine Runde.</Meldung>
          <Wochenanalyse key={level_auswahl} wochen={eigene_wochen(z.spielstaende, spieler, level_auswahl)} />
        </>
      ) : (
        <>
        <div class="raster raster-haupt-seite">
          <div>
            <div class="raster raster-4">
              <KpiKarte label="Durchschnitt" wert={`${fix(durchschnittsergebnis(df) as number, 2)} €`} />
              <KpiKarte label="Bestes Ergebnis" wert={`${fix(bestes_ergebnis(df) as number, 2)} €`} />
              <KpiKarte label="Schlechtestes Ergebnis" wert={`${fix(schlechtestes_ergebnis(df) as number, 2)} €`} />
              <KpiKarte label="Stabilität" wert={streuung !== null ? `${fix(streuung, 2)} €` : "–"} />
            </div>
            <Diagramme werte={werte} spieler={spieler} level={level_auswahl} />
          </div>
          <div>
            <p class="menu-heading">Achievements</p>
            {ermittele_badges(df).map((erfolg) => (
              <div class={erfolg.freigeschaltet ? "badge-card unlocked" : "badge-card locked"} key={erfolg.titel}>
                <div class="badge-icon">{erfolg.icon}</div>
                <div>
                  <p class="badge-title">{erfolg.titel}</p>
                  <p class="badge-desc">{erfolg.beschreibung}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <Wochenanalyse key={level_auswahl} wochen={eigene_wochen(z.spielstaende, spieler, level_auswahl)} />
        </>
      )}
    </div>
  );
}
