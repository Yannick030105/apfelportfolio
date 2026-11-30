/**
 * Wochenanalyse (neu, Abweichung 41): Tagesdetails werden aus dem Spielstand
 * rekonstruiert. Probe: Mengen x Preise ergeben exakt die gespeicherten
 * Einkaufskosten und Erloese - fuer alle Referenzwochen beider Level.
 */
import { describe, expect, it } from "vitest";
import { Regelwerk } from "../src/domain/models";
import { festerWuerfel } from "../src/domain/wuerfel";
import { preislage, preisstufen, tagesdetails, wochenanalyse } from "../src/dashboard/wochenanalyse";
import type { LevelId } from "../src/levels/registry";
import { Spielzustand } from "../src/state/spielzustand";
import { arbeitsspeicher } from "../src/storage/speicher";
import type { FallRef, ReferenzDokument } from "./hilfen/referenz";

const referenzen = import.meta.glob<ReferenzDokument>("./referenz/level*_wochen.json", { eager: true, import: "default" });

function wuerfelfolge(fall: FallRef, mitEreignis: boolean): number[] {
  const folge: number[] = [];
  let letzterTag = -1;
  for (const s of fall.schritte) {
    if (s.tag_index === letzterTag) continue;
    letzterTag = s.tag_index;
    folge.push(s.eingabe.w1, s.eingabe.baeckerei_menge);
    if (mitEreignis) folge.push(s.eingabe.ereignis_index as number);
  }
  return folge;
}

async function spiele(levelId: LevelId, fall: FallRef) {
  const z = new Spielzustand({
    wuerfel: festerWuerfel(wuerfelfolge(fall, levelId === "level2")),
    jetzt: () => new Date(2026, 10, 20, 9, 0, 0),
    level_optionen: { original_mosterei_doppelabzug: true },
  });
  await z.verbinde_speicher(arbeitsspeicher());
  z.regelwerk = new Regelwerk(fall.regelwerk);
  z.waehle_spieler("Anna");
  const sitzung = z.sitzung(levelId);
  for (const s of fall.schritte) {
    const lage = z.lage(sitzung);
    if (lage?.ereignis?.entscheidung_text != null) z.setze_zustimmung(levelId, s.eingabe.zugestimmt ?? false);
    await z.schliesse_tag_ab(levelId, s.eingabe.einkauf);
  }
  return sitzung.spielstand;
}

const nah = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-9);

describe("Wochenanalyse", () => {
  for (const [pfad, dok] of Object.entries(referenzen)) {
    const levelId: LevelId = pfad.includes("level2") ? "level2" : "level1";
    it(`Tagesdetails ergeben Kosten und Erloese exakt (${pfad})`, async () => {
      for (const fall of dok.faelle as FallRef[]) {
        const stand = await spiele(levelId, fall);
        const details = tagesdetails(stand);
        expect(details.length).toBe(stand.tage.length);
        for (const d of details) {
          const m = d.mengen;
          const p = d.preise;
          nah(m.obstbauer * p.obstbauer + m.importeur * p.preis_importeur + (m.wochenmarkt + m.wochenmarkt_auto) * p.preis_wochenmarkt, d.einkaufskosten);
          nah(m.schulessen * p.schulessen + m.baeckerei * p.preis_baeckerei + (m.mosterei + m.mosterei_auto) * p.preis_mosterei, d.erloes);
          expect(m.wochenmarkt_auto === 0 || m.mosterei_auto === 0).toBe(true);
          if (d.tag_index < 4) expect([m.wochenmarkt_auto, m.mosterei_auto]).toEqual([0, 0]);
        }
        const a = wochenanalyse(stand, details);
        nah(a.ergebnis, details.reduce((s, d) => s + d.ergebnis, 0));
        if (details.length === 5) nah(a.ergebnis, stand.log_zeile?.endergebnis ?? Number.NaN);
      }
    });
  }

  it("Preisstufen: ein Wuerfel bestimmt alle Marktpreise (Standard-config)", () => {
    const rw = { ...new Regelwerk().als_dict(), baeckerei_preis_min: 1, baeckerei_preis_max: 6, baeckerei_preis_aufschlag: 0.2 };
    const stufen = preisstufen(rw);
    expect(stufen.map((s) => s.w1)).toEqual([1, 2, 3, 4, 5, 6]);
    const s3 = stufen[2]!.preise;
    nah(s3.preis_importeur, 0.3);
    nah(s3.preis_wochenmarkt, 0.4);
    nah(s3.preis_baeckerei, 0.5);
    nah(s3.preis_mosterei, 0.32);
    expect(preislage(0.1, stufen, "preis_importeur")).toBe(0);
    expect(preislage(0.6, stufen, "preis_importeur")).toBeCloseTo(1);
    expect(preislage(0.35, stufen, "preis_importeur")).toBeCloseTo(0.5);
  });

  it("migrierte Wochen ohne Tagesdaten liefern keine Details", () => {
    const stand = { regelwerk: null, tage: [], levelId: "level1" } as never;
    expect(tagesdetails(stand)).toEqual([]);
  });
});
