/**
 * Auswertung gespielter Tage und Wochen fuer Spielseite und Dashboard.
 *
 * Neu (keine Entsprechung im Python-Original, Entscheidung des Projektteams,
 * MIGRATION_NOTES Abweichung 41). Enthaelt KEINE eigene Spiellogik: Jeder Tag
 * wird aus dem gespeicherten Spielstand (Wuerfe, Zustimmung, Regelwerk,
 * Tagesabrechnung) ueber die Level-Klassen rekonstruiert. Daraus werden nur
 * Anzeigewerte abgeleitet, die die Tagesabrechnung nicht direkt enthaelt
 * (Obstbauer-Menge nach Ereignis, automatischer Freitags-Zukauf am Wochenmarkt).
 *
 * Moegliche Preise: Alle Marktpreise eines Tages haengen von EINEM Wuerfelwurf
 * W1 ab (Level1Grundlast.erzeuge_tagesmarkt) - die Preisstufen werden daher
 * einfach fuer jeden moeglichen Wuerfelwert ueber genau diese Funktion erzeugt.
 */
import { Regelwerk, type RegelwerkFelder, type Tagesmarkt } from "../domain/models";
import { Level1Grundlast, LETZTER_TAG_INDEX } from "../levels/level1Grundlast";
import { finde_level, type LevelId, type Tageslage } from "../levels/registry";
import type { Spielstand } from "../storage/schema";
import { abrechnung_aus_daten } from "../storage/schema";
import { formatFixed } from "../domain/runden";

// ---------------------------------------------------------------------------
// Preisstufen
// ---------------------------------------------------------------------------
export type MarktpreisFeld = "preis_importeur" | "preis_wochenmarkt" | "preis_baeckerei" | "preis_mosterei";

export const MARKTPREIS_FELDER: readonly MarktpreisFeld[] = Object.freeze([
  "preis_importeur",
  "preis_wochenmarkt",
  "preis_baeckerei",
  "preis_mosterei",
]);

export interface Preisstufe {
  /** Wuerfelwert W1 */
  readonly w1: number;
  readonly preise: Readonly<Record<MarktpreisFeld, number>>;
}

function preise_aus_markt(m: Tagesmarkt): Record<MarktpreisFeld, number> {
  return {
    preis_importeur: m.preis_importeur,
    preis_wochenmarkt: m.preis_wochenmarkt,
    preis_baeckerei: m.preis_baeckerei,
    preis_mosterei: m.preis_mosterei,
  };
}

/** Alle Preisstufen (je moeglichem Wuerfelwert W1) - ohne Ereignis-Wirkung. */
export function preisstufen(regelwerk: RegelwerkFelder): Preisstufe[] {
  const level = new Level1Grundlast(new Regelwerk({ ...regelwerk }));
  const stufen: Preisstufe[] = [];
  for (let w1 = regelwerk.baeckerei_preis_min; w1 <= regelwerk.baeckerei_preis_max; w1 += 1) {
    stufen.push(Object.freeze({ w1, preise: Object.freeze(preise_aus_markt(level.erzeuge_tagesmarkt(w1))) }));
  }
  return stufen;
}

/** Wie ein Preis innerhalb seiner moeglichen Spanne liegt (0 = guenstigste, 1 = teuerste Stufe). */
export function preislage(preis: number, stufen: readonly Preisstufe[], feld: MarktpreisFeld): number | null {
  if (stufen.length === 0) return null;
  const werte = stufen.map((s) => s.preise[feld]);
  const min = Math.min(...werte);
  const max = Math.max(...werte);
  if (max === min) return null;
  return Math.max(0, Math.min(1, (preis - min) / (max - min)));
}

// ---------------------------------------------------------------------------
// Tagesdetails
// ---------------------------------------------------------------------------
export interface TagesDetail {
  readonly tag_index: number;
  readonly tag: string;
  readonly ereignis_titel: string;
  /** Wuerfelwert W1 (Preisstufe) */
  readonly w1: number;
  readonly preise: Readonly<Record<MarktpreisFeld, number>> & { readonly obstbauer: number; readonly schulessen: number };
  /** Preise, die heute durch ein Ereignis vom gewuerfelten Wert abweichen */
  readonly durch_ereignis: readonly MarktpreisFeld[];
  readonly mengen: {
    readonly obstbauer: number;
    readonly importeur: number;
    readonly wochenmarkt: number;
    /** automatischer Zukauf am Freitag (Fehlmenge) */
    readonly wochenmarkt_auto: number;
    readonly schulessen: number;
    readonly baeckerei: number;
    /** manueller Verkauf Mo-Do */
    readonly mosterei: number;
    /** automatischer Verkauf am Freitag (Ueberschuss) */
    readonly mosterei_auto: number;
  };
  readonly einkaufskosten: number;
  readonly erloes: number;
  readonly ergebnis: number;
  readonly saldo: number;
  readonly portfoliostand_vorher: number;
  readonly portfoliostand: number;
}

/** Kleine Rechenreste (Gleitkomma) auf 0 setzen. */
function sauber(x: number): number {
  return Math.abs(x) < 1e-9 ? 0 : x;
}

/**
 * Alle abgeschlossenen Tage eines Spielstands als Detailzeilen.
 * Leer, wenn der Spielstand keine Tagesdaten enthaelt (z. B. aus spiellog.csv migriert).
 */
export function tagesdetails(stand: Spielstand): TagesDetail[] {
  if (stand.regelwerk === null || stand.tage.length === 0) return [];
  let level;
  try {
    level = finde_level(stand.levelId as LevelId).erzeuge(new Regelwerk({ ...stand.regelwerk }));
  } catch {
    return [];
  }
  const rw = level.regelwerk;
  let vorher = 0;
  return stand.tage.map((t) => {
    const a = abrechnung_aus_daten(t.abrechnung);
    const lage: Tageslage = level.bereite_tag_vor(t.tag_index, t.wuerfe, t.zugestimmt);
    const preise = preise_aus_markt(a.markt);
    const gewuerfelt = preise_aus_markt(lage.markt_gewuerfelt);
    const durch_ereignis = MARKTPREIS_FELDER.filter((f) => Math.abs(preise[f] - gewuerfelt[f]) > 1e-9);

    const freitag = t.tag_index === LETZTER_TAG_INDEX;
    const obstbauer = lage.obstbauer_menge;
    let wochenmarkt_auto = 0;
    let mosterei = a.an_mosterei_geliefert;
    let mosterei_auto = 0;
    if (freitag) {
      // Freitag: saldo = zukauf - (Schulessen + Baeckerei) - Mosterei (automatisch)
      const zukauf = a.bilanzkreis_saldo + a.an_schulessen_geliefert + a.an_baeckerei_geliefert + a.an_mosterei_geliefert;
      wochenmarkt_auto = sauber(zukauf - obstbauer - a.einkauf.importeur_menge - a.einkauf.wochenmarkt_menge);
      mosterei_auto = a.an_mosterei_geliefert;
      mosterei = 0;
    }
    const detail: TagesDetail = Object.freeze({
      tag_index: t.tag_index,
      tag: t.tag,
      ereignis_titel: a.ereignis_titel,
      w1: t.wuerfe.w1,
      preise: Object.freeze({ ...preise, obstbauer: rw.obstbauer_preis, schulessen: rw.schulessen_preis }),
      durch_ereignis: Object.freeze(durch_ereignis),
      mengen: Object.freeze({
        obstbauer,
        importeur: a.einkauf.importeur_menge,
        wochenmarkt: a.einkauf.wochenmarkt_menge,
        wochenmarkt_auto: Math.max(0, wochenmarkt_auto),
        schulessen: a.an_schulessen_geliefert,
        baeckerei: a.an_baeckerei_geliefert,
        mosterei,
        mosterei_auto,
      }),
      einkaufskosten: a.einkaufskosten,
      erloes: a.erloes,
      ergebnis: a.tagesergebnis,
      saldo: a.bilanzkreis_saldo,
      portfoliostand_vorher: vorher,
      portfoliostand: a.portfoliostand,
    });
    vorher = a.portfoliostand;
    return detail;
  });
}

// ---------------------------------------------------------------------------
// Wochenanalyse (Dashboard)
// ---------------------------------------------------------------------------
export interface Wochenanalyse {
  readonly ergebnis: number;
  readonly einkaufskosten: number;
  readonly erloes: number;
  /** manuell zugekaufte Menge (Importeur + Wochenmarkt, ohne Freitags-Ausgleich) */
  readonly zukauf_menge: number;
  /** durchschnittlich bezahlter Preis fuer den manuellen Zukauf; null ohne Zukauf */
  readonly zukauf_preis: number | null;
  /** guenstigster Zukaufpreis, der in dieser Woche verfuegbar war */
  readonly guenstigster_zukauf: { preis: number; quelle: string; tag: string } | null;
  readonly erkenntnisse: readonly string[];
}

// Zahlenformat wie in der restlichen Oberflaeche (Python-Format, Punkt als Dezimaltrenner)
const euro = (x: number) => `${formatFixed(x, 2)} €`;
const stk = (x: number) => formatFixed(x, Number.isInteger(x) ? 0 : 1);

/**
 * Kennzahlen und Hinweise zu einer Woche. Verfuegbarkeit des Importeurs/Wochenmarkts
 * je Tag kommt aus dem Spielstand (Level 2: Ereignisse), daher wird er mitgegeben.
 */
export function wochenanalyse(stand: Spielstand, details: readonly TagesDetail[] = tagesdetails(stand)): Wochenanalyse {
  const summe = (f: (d: TagesDetail) => number) => details.reduce((s, d) => s + f(d), 0);
  const ergebnis = summe((d) => d.ergebnis);
  const einkaufskosten = summe((d) => d.einkaufskosten);
  const erloes = summe((d) => d.erloes);
  const zukauf_menge = summe((d) => d.mengen.importeur + d.mengen.wochenmarkt);
  const zukauf_kosten = summe((d) => d.mengen.importeur * d.preise.preis_importeur + d.mengen.wochenmarkt * d.preise.preis_wochenmarkt);
  const zukauf_preis = zukauf_menge > 0 ? zukauf_kosten / zukauf_menge : null;

  // Verfuegbarkeit je Tag ueber die Level-Klassen (Importeur Mo-Mi, Ereignis-Sperren)
  const verfuegbar = verfuegbarkeit(stand);
  let guenstigster: Wochenanalyse["guenstigster_zukauf"] = null;
  for (const d of details) {
    const v = verfuegbar.get(d.tag_index) ?? { importeur: false, wochenmarkt: true };
    const angebote: [string, number, boolean][] = [
      ["Importeur", d.preise.preis_importeur, v.importeur],
      ["Wochenmarkt", d.preise.preis_wochenmarkt, v.wochenmarkt],
    ];
    for (const [quelle, preis, ok] of angebote) {
      if (ok && (guenstigster === null || preis < guenstigster.preis - 1e-9)) guenstigster = { preis, quelle, tag: d.tag };
    }
  }

  const erkenntnisse: string[] = [];
  if (details.length > 0) {
    if (zukauf_preis !== null && guenstigster !== null) {
      erkenntnisse.push(
        `Du hast ${stk(zukauf_menge)} Äpfel zugekauft, im Schnitt für ${euro(zukauf_preis)}/Stk. ` +
          `Am günstigsten war diese Woche ${guenstigster.quelle} am ${guenstigster.tag} mit ${euro(guenstigster.preis)}/Stk.`,
      );
    } else if (zukauf_menge === 0) {
      erkenntnisse.push("Du hast diese Woche nichts beim Importeur oder auf dem Wochenmarkt zugekauft.");
    }
    const freitag = details.find((d) => d.tag_index === LETZTER_TAG_INDEX);
    if (freitag !== undefined && freitag.mengen.wochenmarkt_auto > 0) {
      erkenntnisse.push(
        `Am Freitag fehlten ${stk(freitag.mengen.wochenmarkt_auto)} Äpfel – sie wurden automatisch am Wochenmarkt ` +
          `für ${euro(freitag.preise.preis_wochenmarkt)}/Stk. gekauft (${euro(freitag.mengen.wochenmarkt_auto * freitag.preise.preis_wochenmarkt)}).`,
      );
    }
    if (freitag !== undefined && freitag.mengen.mosterei_auto > 0) {
      erkenntnisse.push(
        `Am Freitag blieben ${stk(freitag.mengen.mosterei_auto)} Äpfel übrig – sie gingen automatisch an die Mosterei ` +
          `für ${euro(freitag.preise.preis_mosterei)}/Stk. (${euro(freitag.mengen.mosterei_auto * freitag.preise.preis_mosterei)}).`,
      );
    }
    const mosterei_manuell = summe((d) => d.mengen.mosterei);
    if (mosterei_manuell > 0) {
      erkenntnisse.push(
        `Mo–Do hast du ${stk(mosterei_manuell)} Äpfel an die Mosterei verkauft (${euro(summe((d) => d.mengen.mosterei * d.preise.preis_mosterei))}).`,
      );
    }
    const sortiert = [...details].sort((a, b) => a.ergebnis - b.ergebnis);
    const schlechtester = sortiert[0] as TagesDetail;
    const bester = sortiert[sortiert.length - 1] as TagesDetail;
    if (details.length > 1) {
      erkenntnisse.push(`Bester Tag: ${bester.tag} (${euro(bester.ergebnis)}), schwächster Tag: ${schlechtester.tag} (${euro(schlechtester.ergebnis)}).`);
    }
    const stufen = details.map((d) => d.w1);
    if (stand.regelwerk !== null) {
      erkenntnisse.push(
        `Die Preisstufen (Tageswürfel) lagen zwischen ${Math.min(...stufen)} und ${Math.max(...stufen)} ` +
          `– möglich sind ${stand.regelwerk.baeckerei_preis_min} bis ${stand.regelwerk.baeckerei_preis_max}.`,
      );
    }
  }

  return Object.freeze({
    ergebnis,
    einkaufskosten,
    erloes,
    zukauf_menge,
    zukauf_preis,
    guenstigster_zukauf: guenstigster,
    erkenntnisse: Object.freeze(erkenntnisse),
  });
}

/** Ob Importeur/Wochenmarkt am jeweiligen Tag verfuegbar waren (aus den Level-Klassen). */
export function verfuegbarkeit(stand: Spielstand): Map<number, { importeur: boolean; wochenmarkt: boolean }> {
  const ergebnis = new Map<number, { importeur: boolean; wochenmarkt: boolean }>();
  if (stand.regelwerk === null) return ergebnis;
  let level;
  try {
    level = finde_level(stand.levelId as LevelId).erzeuge(new Regelwerk({ ...stand.regelwerk }));
  } catch {
    return ergebnis;
  }
  for (const t of stand.tage) {
    const lage = level.bereite_tag_vor(t.tag_index, t.wuerfe, t.zugestimmt);
    const grenzen = level.eingabegrenzen(lage, 0, 0);
    ergebnis.set(t.tag_index, { importeur: grenzen.importeur_max !== null, wochenmarkt: grenzen.wochenmarkt_max !== null });
  }
  return ergebnis;
}
