/**
 * Wochenuebersicht mit Tageskacheln (neu gestaltet, Abweichung 45).
 *
 * Jede Kachel zeigt Gewinn, Saldo, Zukaeufe und Verkaeufe mit Menge x Preis.
 * Ein Klick auf eine Kachel oeffnet darunter die ausfuehrliche Tagesabrechnung
 * (alle Marktteilnehmer, Preise, Betraege, Portfoliostand vor/nach dem Tag).
 * Genutzt auf der Spielseite und in der Wochenanalyse des Dashboards.
 */
import { useState } from "preact/hooks";
import type { TagesDetail } from "../../dashboard/wochenanalyse";
import { WOCHENTAGE } from "../../levels/level1Grundlast";
import { fix, mitVorzeichen } from "../format";

const menge = (x: number) => fix(x, Number.isInteger(x) ? 0 : 1);
const preis = (x: number) => `${fix(x, 2)} €`;

function Posten({ name, m, p }: { name: string; m: number; p: number }) {
  return (
    <div class="day-card-posten">
      <span>{name}</span>
      <b>
        {menge(m)} × {fix(p, 2)}
      </b>
    </div>
  );
}

function Tageskachel({ d, gewaehlt, waehlen }: { d: TagesDetail; gewaehlt: boolean; waehlen: () => void }) {
  const m = d.mengen;
  const p = d.preise;
  const wm = m.wochenmarkt + m.wochenmarkt_auto;
  const most = m.mosterei + m.mosterei_auto;
  const klasse = `day-card ${d.ergebnis >= 0 ? "positiv" : "negativ"}${gewaehlt ? " gewaehlt" : ""}`;
  return (
    <button type="button" class={klasse} aria-expanded={gewaehlt} onClick={waehlen} title="Klicken für die ausführliche Tagesabrechnung">
      <p class="day-card-title">{d.tag}</p>
      {d.ereignis_titel !== "" ? <p class="day-card-event">⚡ {d.ereignis_titel}</p> : null}
      <div class="day-card-row">
        <span>Gewinn</span>
        <b>{preis(d.ergebnis)}</b>
      </div>
      <div class="day-card-row">
        <span>Saldo</span>
        <b>{mitVorzeichen(d.saldo, 0)}</b>
      </div>
      <p class="day-card-abschnitt">Einkauf</p>
      <Posten name="Obstbauer" m={m.obstbauer} p={p.obstbauer} />
      {m.importeur > 0 ? <Posten name="Importeur" m={m.importeur} p={p.preis_importeur} /> : null}
      {wm > 0 ? <Posten name={m.wochenmarkt_auto > 0 ? "Wochenmarkt*" : "Wochenmarkt"} m={wm} p={p.preis_wochenmarkt} /> : null}
      {m.importeur === 0 && wm === 0 ? <p class="day-card-leer">kein Zukauf (nur Obstbauer)</p> : null}
      <p class="day-card-abschnitt">Verkauf</p>
      <Posten name="Bäckerei" m={m.baeckerei} p={p.preis_baeckerei} />
      <Posten name="Schulessen" m={m.schulessen} p={p.schulessen} />
      {most > 0 ? <Posten name={m.mosterei_auto > 0 ? "Mosterei*" : "Mosterei"} m={most} p={p.preis_mosterei} /> : null}
      <span class="day-card-mehr" aria-hidden="true">
        {gewaehlt ? "▲ weniger" : "▼ Details"}
      </span>
    </button>
  );
}

interface Zeile {
  partner: string;
  richtung: "Einkauf" | "Verkauf";
  menge: number;
  preis: number;
  hinweis?: string;
  immer?: boolean;
}

/** Ausfuehrliche Tagesabrechnung als Tabelle. */
export function Tagesabrechnung({ d, preisstufe_spanne }: { d: TagesDetail; preisstufe_spanne?: [number, number] }) {
  const m = d.mengen;
  const p = d.preise;
  const zeilen: Zeile[] = [
    { partner: "🌳 Obstbauer", richtung: "Einkauf", menge: m.obstbauer, preis: p.obstbauer, hinweis: "fix", immer: true },
    { partner: "🚢 Importeur", richtung: "Einkauf", menge: m.importeur, preis: p.preis_importeur, immer: true },
    { partner: "🧺 Wochenmarkt", richtung: "Einkauf", menge: m.wochenmarkt, preis: p.preis_wochenmarkt, immer: true },
    { partner: "🧺 Wochenmarkt", richtung: "Einkauf", menge: m.wochenmarkt_auto, preis: p.preis_wochenmarkt, hinweis: "Freitags-Ausgleich (automatisch)" },
    { partner: "🏫 Schulessen", richtung: "Verkauf", menge: m.schulessen, preis: p.schulessen, hinweis: "fix", immer: true },
    { partner: "🥐 Bäckerei", richtung: "Verkauf", menge: m.baeckerei, preis: p.preis_baeckerei, immer: true },
    { partner: "🍹 Mosterei", richtung: "Verkauf", menge: m.mosterei, preis: p.preis_mosterei, immer: d.tag_index < 4 },
    { partner: "🍹 Mosterei", richtung: "Verkauf", menge: m.mosterei_auto, preis: p.preis_mosterei, hinweis: "Freitags-Ausgleich (automatisch)" },
  ];
  const ereignis_preise: Record<string, string> = {
    preis_importeur: "Importeur",
    preis_wochenmarkt: "Wochenmarkt",
    preis_baeckerei: "Bäckerei",
    preis_mosterei: "Mosterei",
  };
  return (
    <div class="tagesabrechnung">
      <div class="tagesabrechnung-kopf">
        <p class="tagesabrechnung-titel">📋 {d.tag} – ausführliche Abrechnung</p>
        {d.ereignis_titel !== "" ? <p class="day-card-event">⚡ {d.ereignis_titel}</p> : null}
      </div>
      <div class="tagesabrechnung-raster">
        <div class="tabelle-scroll">
        <table class="st-tabelle tagesabrechnung-tabelle">
          <thead>
            <tr>
              <th>Partner</th>
              <th>Richtung</th>
              <th class="zahl">Menge</th>
              <th class="zahl">Preis</th>
              <th class="zahl">Betrag</th>
            </tr>
          </thead>
          <tbody>
            {zeilen
              .filter((z) => z.immer === true || z.menge > 0)
              .map((z, i) => (
                <tr key={i} class={z.menge === 0 ? "leer" : z.richtung === "Einkauf" ? "einkauf" : "verkauf"}>
                  <td>
                    {z.partner}
                    {z.hinweis !== undefined ? <small> · {z.hinweis}</small> : null}
                  </td>
                  <td>{z.richtung === "Einkauf" ? "⬇ Einkauf" : "⬆ Verkauf"}</td>
                  <td class="zahl">{menge(z.menge)}</td>
                  <td class="zahl">{preis(z.preis)}</td>
                  <td class="zahl">{z.menge === 0 ? "–" : `${z.richtung === "Einkauf" ? "−" : "+"}${preis(z.menge * z.preis)}`}</td>
                </tr>
              ))}
          </tbody>
        </table>
        </div>
        <div class="tagesabrechnung-summen">
          <div>
            <span>Einkaufskosten</span>
            <b>−{preis(d.einkaufskosten)}</b>
          </div>
          <div>
            <span>Erlöse</span>
            <b>+{preis(d.erloes)}</b>
          </div>
          <div class="ergebnis">
            <span>Tagesergebnis</span>
            <b class={d.ergebnis >= 0 ? "positiv" : "negativ"}>{preis(d.ergebnis)}</b>
          </div>
          <hr />
          <div>
            <span>Portfoliostand vorher</span>
            <b>{mitVorzeichen(d.portfoliostand_vorher, 0)} Äpfel</b>
          </div>
          <div>
            <span>Saldo des Tages</span>
            <b>{mitVorzeichen(d.saldo, 0)} Äpfel</b>
          </div>
          <div>
            <span>Portfoliostand danach</span>
            <b>{mitVorzeichen(d.portfoliostand, 0)} Äpfel</b>
          </div>
          <hr />
          <div>
            <span>Preisstufe (Tageswürfel)</span>
            <b>
              {d.w1}
              {preisstufe_spanne !== undefined ? ` von ${preisstufe_spanne[0]}–${preisstufe_spanne[1]}` : ""}
            </b>
          </div>
          {d.durch_ereignis.length > 0 ? (
            <p class="tagesabrechnung-hinweis">⚡ Durch das Ereignis verändert: {d.durch_ereignis.map((f) => ereignis_preise[f]).join(", ")}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function Wochenansicht({
  details,
  preisstufe_spanne,
  titel = "📅 Wochenübersicht",
}: {
  details: readonly TagesDetail[];
  preisstufe_spanne?: [number, number];
  titel?: string | null;
}) {
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const auswahl = gewaehlt !== null ? details.find((d) => d.tag_index === gewaehlt) : undefined;
  const auto = details.some((d) => d.mengen.wochenmarkt_auto > 0 || d.mengen.mosterei_auto > 0);
  return (
    <div class="wochenansicht">
      {titel !== null ? <p class="menu-heading">{titel}</p> : null}
      <div class="raster raster-5">
        {WOCHENTAGE.map((tag_name, i) => {
          const d = details.find((x) => x.tag_index === i);
          if (d === undefined) {
            return (
              <div class="day-card offen" key={tag_name}>
                <p class="day-card-title">{tag_name}</p>
                <div class="day-card-row">
                  <span>noch offen</span>
                  <b>–</b>
                </div>
              </div>
            );
          }
          return <Tageskachel key={tag_name} d={d} gewaehlt={gewaehlt === i} waehlen={() => setGewaehlt(gewaehlt === i ? null : i)} />;
        })}
      </div>
      {auto ? <p class="day-card-fussnote">* inklusive automatischem Freitags-Ausgleich</p> : null}
      {auswahl !== undefined ? <Tagesabrechnung d={auswahl} preisstufe_spanne={preisstufe_spanne} /> : null}
    </div>
  );
}
