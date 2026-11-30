/**
 * Initialen-Avatar eines Haendlers (Startseite, Spielerprofil in der Kopfzeile).
 * Aus Home.tsx herausgeloest, damit ihn mehrere Bausteine nutzen koennen.
 */

/** Warme Avatarfarben passend zur Handelstisch-Optik (Hintergrund, Rand, Schrift). */
const AVATAR_FARBEN: readonly [string, string, string][] = [
  ["#fde3c8", "#e8a33d", "#8a4a12"],
  ["#f9d6cf", "#c0392b", "#7a1f15"],
  ["#dcefe2", "#3f8f5c", "#245536"],
  ["#f6e7b8", "#c9a227", "#6b5208"],
  ["#e8dcf3", "#8e6bb8", "#4b2e70"],
  ["#d6e6f3", "#4f86b5", "#24496b"],
];

function avatarFarbe(name: string): [string, string, string] {
  let h = 0;
  for (const c of name) h = (h * 31 + (c.codePointAt(0) ?? 0)) >>> 0;
  return AVATAR_FARBEN[h % AVATAR_FARBEN.length] as [string, string, string];
}

function initiale(name: string): string {
  const erstes = Array.from(name.trim())[0];
  return erstes !== undefined ? erstes.toLocaleUpperCase("de-DE") : "";
}

export function Avatar({ name, gross = false }: { name: string; gross?: boolean }) {
  const text = initiale(name);
  if (text === "") {
    return (
      <div class={gross ? "haendler-avatar gross leer" : "haendler-avatar leer"} aria-hidden="true">
        🌱
      </div>
    );
  }
  const [bg, rand, schrift] = avatarFarbe(name);
  return (
    <div
      class={gross ? "haendler-avatar gross" : "haendler-avatar"}
      style={{ background: bg, borderColor: rand, color: schrift }}
      aria-hidden="true"
    >
      {text}
    </div>
  );
}

