/**
 * Wiki-Inhalt: wiki.md muss KAPITEL/REIHENFOLGE aus 5_wiki.py ergeben -
 * woertlich, bis auf die ausdruecklich genehmigten Aenderungen in
 * tests/daten/wiki_abweichungen.json (jede mit Originaltext); Diagramme je Kapitel.
 */
import { describe, expect, it } from "vitest";
import soll from "./daten/wiki_kapitel.json";
import abweichungen from "./daten/wiki_abweichungen.json";
import { lies_wiki, WIKI } from "../src/content/wiki";
import { wiki_diagramme } from "../src/ui/charts/wiki";

type Begriff = { name: string; definition: string; obst: string; energie: string };
type Kapitel = { icon: string; titel: string; intro: string; begriffe: Begriff[] };
type Aenderung = {
  art: string;
  kapitel?: string;
  begriff?: string | Begriff;
  feld?: string;
  alt?: unknown;
  neu?: string;
  von?: string;
  nach?: string;
  name?: string;
  position?: number;
};

/** Wendet wiki_abweichungen.json der Reihe nach an (wie tools/texte_exportieren.py). */
function sollMitAbweichungen(): { reihenfolge: string[]; kapitel: Record<string, Kapitel> } {
  const kapitel: Record<string, Kapitel> = JSON.parse(JSON.stringify(soll.kapitel));
  const reihenfolge = [...soll.reihenfolge];
  const begriff = (k: string, name: string): Begriff => {
    const treffer = kapitel[k]!.begriffe.filter((b) => b.name === name);
    expect(treffer.length, `${k}/${name}`).toBe(1);
    return treffer[0]!;
  };
  for (const a of abweichungen.aenderungen as Aenderung[]) {
    if (a.art === "feld") {
      const ziel = (typeof a.begriff === "string" ? begriff(a.kapitel!, a.begriff) : kapitel[a.kapitel!]) as unknown as Record<string, string>;
      expect(ziel[a.feld!], `${a.kapitel}/${String(a.begriff)}/${a.feld}: Originaltext`).toBe(a.alt);
      ziel[a.feld!] = a.neu!;
    } else if (a.art === "begriff_verschieben") {
      const b = begriff(a.von!, a.name!);
      kapitel[a.von!]!.begriffe.splice(kapitel[a.von!]!.begriffe.indexOf(b), 1);
      kapitel[a.nach!]!.begriffe.splice(a.position!, 0, b);
    } else if (a.art === "begriff_entfernen") {
      const original = a.begriff as Begriff;
      const b = begriff(a.kapitel!, original.name);
      expect(b, `${a.kapitel}/${original.name}: Originalinhalt`).toEqual(original);
      kapitel[a.kapitel!]!.begriffe.splice(kapitel[a.kapitel!]!.begriffe.indexOf(b), 1);
    } else if (a.art === "kapitel_entfernen") {
      const { begriffe, ...rest } = kapitel[a.kapitel!]!;
      expect(begriffe, `${a.kapitel}: leer`).toEqual([]);
      expect(rest, `${a.kapitel}: Originalinhalt`).toEqual(a.alt);
      delete kapitel[a.kapitel!];
      reihenfolge.splice(reihenfolge.indexOf(a.kapitel!), 1);
    } else {
      throw new Error(`unbekannte Art ${a.art}`);
    }
  }
  return { reihenfolge, kapitel };
}

describe("Wiki", () => {
  it("Kapitel und Begriffe woertlich wie im Original (plus genehmigte Aenderungen)", () => {
    const erwartet = sollMitAbweichungen();
    expect([...WIKI.reihenfolge]).toEqual(erwartet.reihenfolge);
    expect(JSON.parse(JSON.stringify(WIKI.kapitel))).toEqual(erwartet.kapitel);
    expect(WIKI.reihenfolge).toEqual(["obsthandel", "energiehandel", "preisbildung", "portfolio", "beispiele"]);
    expect(Object.values(WIKI.kapitel).reduce((n, k) => n + k.begriffe.length, 0)).toBe(19);
  });

  it("Diagramme: Preisbildung eins, Portfolio drei (Beschaffung, Absatz, Saldo), sonst keins", () => {
    expect(WIKI.reihenfolge.map((k) => [k, wiki_diagramme(k).length])).toEqual([
      ["obsthandel", 0],
      ["energiehandel", 0],
      ["preisbildung", 1],
      ["portfolio", 3],
      ["beispiele", 0],
    ]);
    const texte = JSON.stringify(wiki_diagramme("portfolio"));
    for (const t of ["Beschaffung", "Absatz", "Schulessen", "Bäckerei", "Mosterei", "Portfoliosaldo"]) {
      expect(texte).toContain(t);
    }
    expect(texte).not.toContain("Bilanzkreis");
  });

  it("Formatfehler werden gemeldet", () => {
    expect(() => lies_wiki("# a | b\n\nIntro\n")).toThrow("Kapitelkopf");
    expect(() => lies_wiki("# a | 🍎 | A\n\nIntro\n\n## X\n\nDef\n\nObst: o\n")).toThrow('Begriff "X"');
  });
});
