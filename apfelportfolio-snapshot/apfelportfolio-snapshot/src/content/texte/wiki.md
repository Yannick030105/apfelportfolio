<!-- Automatisch erzeugt aus KAPITEL/REIHENFOLGE in ui/pages/5_wiki.py (tools/texte_exportieren.py). Texte woertlich; Format: '# schluessel | icon | titel', Absatz = Intro, '## name', Absatz = Definition, 'Obst: ', 'Energie: '. Genehmigte Aenderungen: tests/daten/wiki_abweichungen.json. -->

# obsthandel | 🍎 | Obsthandel

Die Warenwelt, in der du im Spiel jeden Tag Entscheidungen triffst.

## Bestand

Die Menge einer Ware, die aktuell verfügbar ist, um Nachfrage zu decken.

Obst: Die Äpfel, die am Morgen in deiner Kiste liegen, bevor der Verkauf beginnt.
Energie: Die Energiemenge, die ein Händler für den nächsten Liefertag bereits eingekauft hat.

## Zukauf

Zusätzliche Beschaffung von Ware, wenn der eigene Bestand die Nachfrage nicht deckt.

Obst: Du kaufst kurzfristig auf dem Wochenmarkt Äpfel nach, weil die Bäckerei mehr bestellt hat als erwartet.
Energie: Ein Energieversorger kauft am Spotmarkt zusätzlichen Strom, weil die Nachfrage höher ist als geplant.

## Fehlmenge

Die Differenz, die entsteht, wenn weniger Ware verfügbar ist, als tatsächlich gebraucht wird.

Obst: Die Bäckerei will 60 Äpfel, du hast aber nur 45 – 15 Äpfel Fehlmenge.
Energie: Ein Energieversorger hat weniger Strom eingekauft, als seine Kunden verbrauchen – die Fehlmenge muss kurzfristig am Spotmarkt beschafft werden.

## Überschuss

Ware, die am Ende eines Zeitraums nicht benötigt wurde und übrig bleibt.

Obst: Freitags bleiben dir 20 Äpfel übrig, die du an die Mosterei verkaufst.
Energie: Ein Energieversorger verkauft am Spotmarkt überschüssigen Strom, weil die Nachfrage niedriger ist als geplant.

# energiehandel | ⚡ | Energiehandel

So funktioniert der Handel mit Strom – strukturell fast identisch zum Obsthandel.

## Beschaffung

Der Prozess, benötigte Mengen rechtzeitig am Markt zu kaufen oder zu verkaufen.

Obst: Du entscheidest jeden Morgen, wie viele Äpfel du zusätzlich zum Obstbauern brauchst.
Energie: Ein Energiehändler beschafft Strommengen über Wochen und Monate im Voraus für seine Kunden.

## Lieferant

Eine feste Bezugsquelle mit meist planbarer Menge und planbarem Preis.

Obst: Der Obstbauer liefert dir täglich 100 Äpfel zu einem festen Preis.
Energie: Ein Kraftwerksbetreiber liefert vertraglich zugesicherte Energiemengen zu festen Konditionen.

## Spotmarkt

Ein Markt für kurzfristigen, sofortigen Handel zu tagesaktuellen Preisen.

Obst: Der Wochenmarkt, auf dem du jederzeit zu schwankenden Preisen nachkaufen kannst.
Energie: Die Strombörse, an der kurzfristig Energie für den nächsten Tag oder die nächste Stunde gehandelt wird.

## Vertriebspartner

Ein Abnehmer, der eine feste oder planbare Menge zu einem vereinbarten Preis abnimmt.

Obst: Das Schulessen, das täglich 80 Äpfel zu einem festen Preis abnimmt.
Energie: Ein Industriekunde mit einem Liefervertrag über eine feste Jahresmenge Energie.

# preisbildung | 📈 | Preisbildung

Wie Preise entstehen und warum sie schwanken – im Obstkorb wie im Stromnetz.

## Fixpreis

Ein im Voraus vereinbarter, unveränderlicher Preis für eine Ware.

Obst: Der Obstbauer verkauft immer zu 0,35 €/Stück – unabhängig vom Tag.
Energie: Ein langfristiger Liefervertrag mit festem Preis pro Kilowattstunde.

## Variabler Preis

Ein Preis, der sich abhängig von Angebot, Nachfrage oder Zufall täglich ändert.

Obst: Der Preis beim Importeur oder auf dem Wochenmarkt schwankt von Tag zu Tag.
Energie: Der Börsenpreis für Strom, der stündlich je nach Angebot und Nachfrage schwankt.

## Preisaufschlag

Ein zusätzlicher Betrag, der auf einen Basispreis aufgeschlagen wird.

Obst: Die Bäckerei zahlt einen Aufschlag zusätzlich zum gewürfelten Basispreis.
Energie: Ein Risikoaufschlag, den Händler auf den Einkaufspreis legen, um Preisschwankungen abzusichern.

## Zufallsereignis

Ein unvorhersehbares Ereignis, das Preise, Mengen oder Verfügbarkeiten kurzfristig verändert.

Obst: Ein Wetterereignis lässt die Erntemenge des Obstbauern in Level 2 schwanken.
Energie: Ein Kraftwerksausfall oder Wetterumschwung, der kurzfristig Angebot und Preis am Strommarkt verändert.

# portfolio | 📦 | Portfolio

Alles, was du einkaufst und verkaufst, im Blick – und was am Ende der Woche ausgeglichen wird.

## Portfolio

Die Gesamtheit aller Beschaffungs- und Absatzentscheidungen in einer definierten Zeit nach definierter Strategie.

Obst: Alle deine Käufe (Obstbauer, Importeur, Wochenmarkt) und Verkäufe (Schulessen, Bäckerei, Mosterei) in einer Woche.
Energie: Das Portfolio eines Energieversorgers umfasst alle Lieferverträge mit seinen Kunden und alle Handelsgeschäfte, mit denen er die benötigten Mengen an den Strommärkten kauft oder verkauft.

## Diversifikation

Die Verteilung von Beschaffung oder Absatz auf mehrere Quellen, um Risiko zu streuen.

Obst: Du beziehst Äpfel nicht nur vom Obstbauern, sondern auch vom Importeur und Wochenmarkt.
Energie: Ein Versorger hat mehrere Handelspartner und gegebenenfalls eigene Kraftwerke, statt die Energie nur aus einer Quelle zu beziehen.

## Portfoliosaldo

Die Differenz zwischen beschaffter und benötigter Menge zu einem Zeitpunkt.

Obst: Am Ende des Tages hast du 10 Äpfel mehr eingekauft, als verkauft wurden – Saldo +10.
Energie: Ein Versorger hat mehr Energie eingekauft, als seine Kunden verbraucht haben – ein positiver Saldo. In der Energiewirtschaft wird dieser Saldo im sogenannten Bilanzkreis abgerechnet.

## Freitags-Ausgleich

Ein automatischer Mechanismus, der am Ende einer Periode Über- oder Unterdeckung auflöst.

Obst: Freitags geht dein Überschuss automatisch an die Mosterei, eine Fehlmenge wird automatisch am Wochenmarkt gedeckt.
Energie: Regelenergie gleicht am Ende jeder Bilanzierungsperiode Abweichungen zwischen Einspeisung und Verbrauch aus.

## Wochenergebnis

Der finanzielle Gesamterfolg aller Entscheidungen über einen abgeschlossenen Zeitraum.

Obst: Dein Endergebnis in Euro am Ende der Spielwoche.
Energie: Der Deckungsbeitrag eines Energieportfolios am Ende einer Handelsperiode.

# beispiele | 💡 | Beispiele

Eine durchgerechnete Woche – Schritt für Schritt vom Apfel zum Energiehandel übersetzt.

## Beispieltag: Montag

Ein typischer Tagesablauf mit festen und variablen Beschaffungsquellen.

Obst: Obstbauer liefert 100 Äpfel (0,35 €), Schulessen kauft 80 Äpfel (0,40 €), Bäckerei fragt 35 Äpfel zu variablem Preis nach.
Energie: Ein Kraftwerksvertrag liefert eine Grundmenge, ein Industriekunde nimmt eine feste Menge ab, der Rest wird am Spotmarkt gehandelt.

## Beispielwoche: Ergebnis

Die Zusammenfassung aller Einnahmen und Ausgaben einer Handelsperiode.

Obst: Einnahmen aus Schulessen, Bäckerei und Mosterei minus Ausgaben bei Obstbauer, Importeur und Wochenmarkt ergeben dein Wochenergebnis.
Energie: Erlöse aus Lieferverträgen und Spotmarktverkäufen minus Beschaffungskosten ergeben den Deckungsbeitrag der Handelswoche.
