/**
 * Kurze gefuehrte Tour (neu, Abweichung 46): hebt nacheinander Bereiche der
 * Seite hervor (Elemente mit data-tour="<ziel>") und erklaert sie in einer
 * kleinen Sprechblase. Schritte ohne sichtbares Ziel werden uebersprungen.
 */
import { useEffect, useLayoutEffect, useState } from "preact/hooks";

export interface TourSchritt {
  readonly ziel: string;
  readonly titel: string;
  readonly text: string;
}

interface Rechteck {
  top: number;
  left: number;
  width: number;
  height: number;
}

function finde(ziel: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-tour="${ziel}"]`);
}

export function Tour({ schritte, beenden }: { schritte: readonly TourSchritt[]; beenden: () => void }) {
  const sichtbar = schritte.filter((s) => finde(s.ziel) !== null);
  const [index, setIndex] = useState(0);
  const [rechteck, setRechteck] = useState<Rechteck | null>(null);
  const schritt = sichtbar[Math.min(index, sichtbar.length - 1)];

  // Ziel in den sichtbaren Bereich holen und vermessen
  useLayoutEffect(() => {
    if (schritt === undefined) return;
    const el = finde(schritt.ziel);
    if (el === null) return;
    el.scrollIntoView({ block: "center", behavior: "auto" });
    const messen = () => {
      const r = el.getBoundingClientRect();
      setRechteck({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    messen();
    window.addEventListener("resize", messen);
    window.addEventListener("scroll", messen, true);
    return () => {
      window.removeEventListener("resize", messen);
      window.removeEventListener("scroll", messen, true);
    };
  }, [schritt?.ziel]);

  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if (e.key === "Escape") beenden();
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, sichtbar.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    };
    document.addEventListener("keydown", taste);
    return () => document.removeEventListener("keydown", taste);
  }, [sichtbar.length, beenden]);

  if (schritt === undefined || rechteck === null) return null;
  const rand = 8;
  const unten = rechteck.top + rechteck.height + 16 + 220 < window.innerHeight;
  const blaseTop = unten ? rechteck.top + rechteck.height + rand + 10 : Math.max(12, rechteck.top - rand - 10);
  const blaseLeft = Math.min(Math.max(12, rechteck.left), window.innerWidth - 392);
  const letzter = index >= sichtbar.length - 1;

  return (
    <div class="tour" role="dialog" aria-modal="true" aria-label="Geführte Tour">
      <div class="tour-sperre" onClick={beenden} />
      <div
        class="tour-fokus"
        style={{
          top: `${rechteck.top - rand}px`,
          left: `${rechteck.left - rand}px`,
          width: `${rechteck.width + 2 * rand}px`,
          height: `${rechteck.height + 2 * rand}px`,
        }}
      />
      <div class="tour-blase" style={{ top: `${blaseTop}px`, left: `${blaseLeft}px`, transform: unten ? "none" : "translateY(-100%)" }}>
        <p class="tour-schritt">
          Schritt {index + 1} von {sichtbar.length}
        </p>
        <p class="tour-titel">{schritt.titel}</p>
        <p class="tour-text">{schritt.text}</p>
        <div class="tour-knoepfe">
          <button type="button" class="st-button" onClick={beenden}>
            Beenden
          </button>
          <span>
            <button type="button" class="st-button" disabled={index === 0} onClick={() => setIndex(index - 1)}>
              ⬅ Zurück
            </button>{" "}
            <button type="button" class="st-button primaer" onClick={() => (letzter ? beenden() : setIndex(index + 1))}>
              {letzter ? "Fertig ✓" : "Weiter ➜"}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
