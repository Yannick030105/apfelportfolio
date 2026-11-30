/**
 * Diagramme der Wochenanalyse im Dashboard (neu, Abweichung 47).
 *   preise_und_zukauf_spec: Marktpreise je Tag (Linien) und Zukaufmengen (Balken, rechte Achse)
 *   portfolio_spec:         Tagesergebnis (Balken) und Portfoliostand nach dem Tag (Linie, rechte Achse)
 */
import type { TopLevelSpec } from "vega-lite";
import { AKZENT, BRAUN, GOLD } from "../../dashboard/dashboard";
import type { TagesDetail } from "../../dashboard/wochenanalyse";

const SCHEMA = "https://vega.github.io/schema/vega-lite/v6.json";
const GRUEN = "#3f8f5c";
const BLAU = "#4f86b5";

export function preise_und_zukauf_spec(details: readonly TagesDetail[]): TopLevelSpec {
  const tage = details.map((d) => d.tag.slice(0, 2));
  const preise = details.flatMap((d) => [
    { tag: d.tag.slice(0, 2), reihe: "Importeur", preis: d.preise.preis_importeur },
    { tag: d.tag.slice(0, 2), reihe: "Wochenmarkt", preis: d.preise.preis_wochenmarkt },
    { tag: d.tag.slice(0, 2), reihe: "Bäckerei", preis: d.preise.preis_baeckerei },
    { tag: d.tag.slice(0, 2), reihe: "Mosterei", preis: d.preise.preis_mosterei },
  ]);
  const mengen = details.flatMap((d) => [
    { tag: d.tag.slice(0, 2), art: "Zukauf Importeur", menge: d.mengen.importeur },
    { tag: d.tag.slice(0, 2), art: "Zukauf Wochenmarkt", menge: d.mengen.wochenmarkt + d.mengen.wochenmarkt_auto },
  ]);
  const reihen = ["Importeur", "Wochenmarkt", "Bäckerei", "Mosterei"];
  return {
    $schema: SCHEMA,
    title: { text: "Preise und Zukauf je Tag", fontSize: 14, anchor: "start" },
    width: "container",
    height: 280,
    background: "white",
    padding: 10,
    layer: [
      {
        data: { values: mengen },
        mark: { type: "bar", opacity: 0.35 },
        encoding: {
          x: { field: "tag", type: "ordinal", sort: tage, title: null, axis: { labelAngle: 0 } },
          xOffset: { field: "art" },
          y: { field: "menge", type: "quantitative", title: "Zukauf (Äpfel)", axis: { orient: "right" } },
          color: {
            field: "art",
            type: "nominal",
            scale: { domain: ["Zukauf Importeur", "Zukauf Wochenmarkt", ...reihen], range: [GOLD, GRUEN, GOLD, GRUEN, AKZENT, BRAUN] },
            legend: { orient: "top", direction: "horizontal", title: null },
          },
          tooltip: [
            { field: "tag", type: "ordinal", title: "Tag" },
            { field: "art", type: "nominal", title: "Art" },
            { field: "menge", type: "quantitative", title: "Menge" },
          ],
        },
      },
      {
        data: { values: preise },
        encoding: {
          x: { field: "tag", type: "ordinal", sort: tage, title: null },
          y: { field: "preis", type: "quantitative", title: "€ / Stück", scale: { zero: false } },
          color: { field: "reihe", type: "nominal" },
          tooltip: [
            { field: "tag", type: "ordinal", title: "Tag" },
            { field: "reihe", type: "nominal", title: "Partner" },
            { field: "preis", type: "quantitative", title: "€ / Stück", format: ".2f" },
          ],
        },
        layer: [{ mark: { type: "line", strokeWidth: 2.5 } }, { mark: { type: "point", filled: true, size: 45, opacity: 1 } }],
      },
    ],
    resolve: { scale: { y: "independent" } },
    config: { view: { stroke: null } },
  };
}

export function portfolio_spec(details: readonly TagesDetail[]): TopLevelSpec {
  const tage = details.map((d) => d.tag.slice(0, 2));
  const werte = details.map((d) => ({
    tag: d.tag.slice(0, 2),
    ergebnis: d.ergebnis,
    portfoliostand: d.portfoliostand,
    farbe: d.ergebnis >= 0 ? GOLD : AKZENT,
  }));
  return {
    $schema: SCHEMA,
    title: { text: "Tagesergebnis und Portfoliostand", fontSize: 14, anchor: "start" },
    width: "container",
    height: 280,
    background: "white",
    padding: 10,
    data: { values: werte },
    encoding: { x: { field: "tag", type: "ordinal", sort: tage, title: null, axis: { labelAngle: 0 } } },
    layer: [
      {
        mark: { type: "bar" },
        encoding: {
          y: { field: "ergebnis", type: "quantitative", title: "Tagesergebnis (€)" },
          color: { field: "farbe", type: "nominal", scale: null, legend: null },
          tooltip: [
            { field: "tag", type: "ordinal", title: "Tag" },
            { field: "ergebnis", type: "quantitative", title: "Tagesergebnis (€)", format: ".2f" },
          ],
        },
      },
      {
        encoding: {
          y: { field: "portfoliostand", type: "quantitative", title: "Portfoliostand (Äpfel)", axis: { orient: "right" } },
          tooltip: [
            { field: "tag", type: "ordinal", title: "Tag" },
            { field: "portfoliostand", type: "quantitative", title: "Portfoliostand (Äpfel)" },
          ],
        },
        layer: [
          { mark: { type: "line", color: BLAU, strokeWidth: 2.5 } },
          { mark: { type: "point", color: BLAU, filled: true, size: 45, opacity: 1 } },
        ],
      },
    ],
    resolve: { scale: { y: "independent" } },
    config: { view: { stroke: null } },
  };
}
