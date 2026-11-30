/**
 * Spielerprofil in der Kopfzeile (neu, Abweichung 44): Avatar und Name des
 * aktiven Haendlers; ein Klick oeffnet eine kleine Kachel mit Kennzahlen und
 * Achievements. Kennzahlen wie auf den Haendler-Karten der Startseite
 * (spieler_kennzahlen, ueber alle Level).
 */
import { useEffect, useRef, useState } from "preact/hooks";
import { spieler_kennzahlen } from "../../dashboard/spielerKennzahlen";
import { fix } from "../format";
import { useNavigation } from "../navigation";
import { useSpielzustand } from "../zustandKontext";
import { Avatar } from "./avatar";

export function Spielerprofil() {
  const z = useSpielzustand();
  const navigiere = useNavigation();
  const [offen, setOffen] = useState(false);
  const rahmen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!offen) return;
    const klick = (e: MouseEvent) => {
      if (rahmen.current !== null && !rahmen.current.contains(e.target as Node)) setOffen(false);
    };
    const taste = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOffen(false);
    };
    document.addEventListener("mousedown", klick);
    document.addEventListener("keydown", taste);
    return () => {
      document.removeEventListener("mousedown", klick);
      document.removeEventListener("keydown", taste);
    };
  }, [offen]);

  const spieler = z.spieler;
  if (spieler === null) {
    return (
      <button type="button" class="profil-chip leer" onClick={() => navigiere("home")} title="Auf der Startseite einen Händler wählen">
        <span class="profil-chip-avatar">👤</span>
        <span class="profil-chip-name">Kein Händler gewählt</span>
      </button>
    );
  }

  const k = spieler_kennzahlen(z.log_zeilen(), spieler);
  const gehe = (seite: "dashboard" | "home") => {
    setOffen(false);
    navigiere(seite);
  };

  return (
    <div class="profil" ref={rahmen}>
      <button type="button" class={offen ? "profil-chip offen" : "profil-chip"} aria-expanded={offen} aria-haspopup="dialog" onClick={() => setOffen(!offen)}>
        <Avatar name={spieler} />
        <span class="profil-chip-name">{spieler}</span>
        <span class="profil-chip-pfeil" aria-hidden="true">
          ▾
        </span>
      </button>
      {offen ? (
        <div class="profil-kachel" role="dialog" aria-label={`Profil von ${spieler}`}>
          <div class="profil-kachel-kopf">
            <Avatar name={spieler} gross />
            <div>
              <p class="profil-kachel-name">{spieler}</p>
              <span class="level-chip">{k.level_label}</span>
            </div>
          </div>
          <div class="profil-kpis">
            <div>
              <span class="num">{k.best !== null ? `${fix(k.best, 2)} €` : "–"}</span>
              <span class="cap">Bestes Ergebnis</span>
            </div>
            <div>
              <span class="num">{k.letzter_gewinn !== null ? `${fix(k.letzter_gewinn, 2)} €` : "–"}</span>
              <span class="cap">Letzter Gewinn</span>
            </div>
            <div>
              <span class="num">{k.letzter_rang ? `#${k.letzter_rang}` : "–"}</span>
              <span class="cap">Letzter Rang</span>
            </div>
            <div>
              <span class="num">{k.wochen}</span>
              <span class="cap">Wochen</span>
            </div>
          </div>
          <p class="profil-abschnitt">Achievements</p>
          {k.badges.length > 0 ? (
            <ul class="profil-badges">
              {k.badges.map((b) => (
                <li key={b.titel} class={b.freigeschaltet ? "an" : "aus"}>
                  <span class="icon">{b.icon}</span>
                  <span>
                    <b>{b.titel}</b>
                    <small>{b.beschreibung}</small>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p class="profil-leer">Noch keine Woche gespielt.</p>
          )}
          <div class="profil-aktionen">
            <button type="button" class="st-button" onClick={() => gehe("dashboard")}>
              📊 Zum Dashboard
            </button>
            <button type="button" class="st-button" onClick={() => gehe("home")}>
              🔄 Händler wechseln
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
