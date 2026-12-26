# Ski- & Boarderweek 2026 – App Val Thorens

Interaktive 3D-Karte mit Programm und Event-Orten für die Ski & Boarderweek (12.–19.12.2026).
Dazu ein 3D-Pistenplan mit Pisten, Liften und Hütten rund um Val Thorens und das Bergwetter für die Woche.
Die Seite läuft mit echter Uhrzeit, echter Wettervorhersage und echtem Standort. Vor der Woche zeigt sie hinter dem ersten Tor „Noch“ einen Countdown mit den Updates vom Team, Checkliste und dem Hauptact jedes Tages (Vorführung: `?demo=vorher`). Nach der Woche zeigt sie den nächsten Termin (11.–18.12.2027), „Jetzt buchen“, Instagram, den WhatsApp-Kanal und eine Demo. Mit `?demo` in der Adresse läuft die Woche 2026 als Vorführung, so als wäre gerade Mittwoch, 16.12., mit Beispielwetter und Beispielstandort; unter Info, „Demo-Uhrzeit“ lässt sich die Uhrzeit ändern.

Die App hat zwei Schwerpunkte: Ski und Snowboard fahren und die Veranstaltungen. Jede Ansicht zeigt dafür nur das Nötigste.

- **Programm:** der Tag als Abfahrt, links schwingt die Piste von Emoji zu Emoji, rechts stehen die Uhrzeit auf einem gelben Schild, Titel und Ort untereinander. Antippen führt zur Event-Seite. Im Kopf steht, was gerade läuft. Die Event-Seite zeigt Uhrzeit, Ort, den Fußweg vom eigenen Hotel und das Line-up.
- **Event-Erinnerungen:** ein Schalter für alle Events (im Start-Wizard und unter Info). Die Meldung kommt 15 Minuten vor Beginn, auch bei geschlossener App.
- **Pistenplan mit Liftzeiten:** erste und letzte Fahrt jedes Lifts, oben die Zeile „Lifte laufen bis …“. Quelle und Pflege siehe unten.
- **Updates:** kurzfristige Änderungen und Infos vom Team. Eine Änderung (Uhrzeit, Ort, Tag, Absage) wirkt sofort im Programm, auf der Karte und bei den Erinnerungen; am Event klebt ein Zettel, auf dem das Alte durchgestrichen und das Neue eingekringelt ist, dazu Überschrift und Text frei vom Team. Ungelesenes meldet die Glocke oben links: Sie wird rot, läutet und zeigt die Anzahl. Ein Tipp darauf öffnet die Liste. Was am Event gelesen ist, zählt nicht mehr mit. Bei offener App erscheint eine neue Meldung zusätzlich als Schild am oberen Rand.
- **Banner und Dorfkarte:** Heute stehen dort nur die Events, die gerade laufen, mit Ort und Uhrzeit, auf der Karte dazu das eigene Hotel. Läuft nichts, kommt das nächste Event. Wer oben einen anderen Tag wählt, sieht dessen Highlight und alle Events des Tages auf der Karte. Die Orte tragen Schilder im Schnitt der Slalomtore oben; wird es eng, fällt erst die Uhrzeit weg, dann der Name.
- **Menü:** Suche (ganze Woche mit Filtern), Pistenplan, Wetter, Deals, Info. Das eigene Hotel steht unter Info und als rotes Haus-Zeichen auf der Karte.
- **Notfall:** 112 und Pistenrettung, dazu der eigene Standort mit Koordinaten, Höhe, nächster Piste und nächstem Lift. Geht auch ohne Netz.
- **Bergwetter:** die nächsten 24 Stunden und ein Tipp für den Tag, Links zu Webcams und zur Lawinenwarnung von Météo-France.
- **Info:** Ankommen und Skipass (`#start`), Eventoffice, WhatsApp-Kanal, Aussehen (hell, dunkel, automatisch) und Schriftgröße.
- **Zwischen zwei Wochen:** eigene Seite mit einem Skipass für die nächste Woche, der an einem Band von oben hängt: Termin, Countdown und „Jetzt buchen“. Der Strichcode hat einen Strich pro Woche, vergangene Wochen werden rot. Darunter läuft ein Band mit den DJs und Acts der letzten Woche durch (aus der Spalte Line-up), dann folgt der Rückblick als Abfahrt von Tag zu Tag. Die 3D-Karte lädt dort erst, wenn sie jemand braucht (Event antippen, Pistenplan).

Direkte Adressen, zum Beispiel für den WhatsApp-Kanal: `#suche`, `#deals`, `#pisten`, `#wetter`, `#start`, `#notfall`, `#info`, `#updates` und `#e29` für ein bestimmtes Event.

Beim Öffnen erscheint der Start mit dem animierten Logo (siehe den nächsten Absatz). Der Start wartet auf jede Tabelle höchstens dreieinhalb Sekunden und nimmt dann die gespeicherte Fassung; steht die App nach neun Sekunden noch nicht, erscheint ein Knopf zum Neuladen. Das Logo von E&P Reisen (`img/ep-reisen.webp`) steht als Veranstalter unter Info & Service. Beim ersten Start folgt der Start-Wizard mit höchstens drei Schritten, oben fährt die Gondel als Fortschrittsanzeige mit: 1. Hotel in der Liste oder direkt auf der 3D-Karte antippen (oder die eigene Unterkunft selbst markieren), 2. Event-Erinnerungen mit einer Beispiel-Mitteilung auf dem Sperrbildschirm, 3. im Browser die App auf den Home-Bildschirm legen, mit einer Vorschau, wie das Icon dort landet. In der installierten App entfällt Schritt 3. Jeder Schritt lässt sich überspringen, `#assistent` öffnet den Wizard jederzeit wieder. Die App-Bilder im Wizard und im Installationsdialog von Android sind `img/schirm-*.webp`.

**Start mit dem Logo.** Das Logo ist in `index.html` als Vektor nachgebaut (Inline-SVG, Klassen `lg-…`) und setzt sich beim Öffnen zusammen: Das Wappen landet, Ski und Boards fächern dahinter auf, die Stöcke schieben sich hoch, der Schriftzug springt Buchstabe für Buchstabe an seinen Platz. Der Hintergrund ist Weiß mit leisem Schneefall, das Dorfbild ist nur angedeutet und bleibt zwischen Text und Schieber frei. Beim **ersten Start** (und immer in der Demo) läuft die Animation in Ruhe, darunter stehen Snow, Party, Event, Val Thorens und das Datum, und unten wartet ein Schieber: Erst wer ihn durchzieht, öffnet die App, in der Woche folgt dann die Frage nach der Unterkunft. Antippen zeigt kurz, wohin es geht, das zweite Antippen fährt von selbst durch, Pfeil rechts und Enter gehen auch. Gezogen wird eine Gondel, die am Seil bergauf fährt, nachschwingt und den Schnee von Seil und Dach schüttelt. Bei **jedem weiteren Start** (`html.ls-q`) läuft dasselbe im Zeitraffer ohne Woche und ohne Schieber, die App öffnet sich rund eine Sekunde nach dem ersten Bild von selbst, Tippen überspringt auch das. Zum Schluss löst sich das Weiß weich in die Karte auf, das Logo gleitet an seinen Platz im Kopf, danach kommen Tage und Banner dazu. Zum Ansehen: `?demo` zeigt den ersten Start, `?demo&start=kurz` den Schnellstart. Wer weniger Bewegung eingestellt hat, sieht das fertige Logo ohne Animation.

## Adresse und Veröffentlichung

Die App läuft unter https://boarderweek-app.pages.dev (Cloudflare Pages, verbunden mit diesem Repository: jeder Commit auf `main` wird in etwa einer Minute veröffentlicht). Der Build schreibt nur `daten/stand.txt` (Zeitpunkt der Veröffentlichung, für den „Programm-Stand“ unter dem Programm), sonst wird nichts gebaut. `_headers` setzt dort `noindex` und Sicherheits-Header. Die alte Adresse https://philipply.github.io/boarderweek/ läuft vorerst parallel.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Die ganze App: Oberfläche, Programm, Karte |
| `karte/` | 3D-Bibliothek (`three.min.js`) und Kartendaten (`daten.js`: Häuser, Pisten, Lifte, Höhen). Werden erst nach dem Programm geladen. |
| `schrift/` | Schriften Barlow und Barlow Condensed (Lizenz OFL) |
| `img/` | Fotos, Logo, Standbilder der Karte, Vorschaubild beim Teilen (`vorschau.jpg`), Bildschirmfotos für die Installation unter Android (`schirm-*.webp`) |
| `sw.js` | Offline-Betrieb und Mitteilungen |
| `functions/api/lifte.js` | Holt die Liftzeiten vom offiziellen Bulletin von Val Thorens (läuft bei Cloudflare Pages, siehe „Liftzeiten“) |
| `team.html` | Team-Zugang: Programm kurzfristig ändern, Infos senden, Tabellen prüfen. Mit `?demo` als Probelauf ohne Passwort und ohne Versand |

Die App lädt keine Skripte und keine Schriften von fremden Servern. `_headers` erlaubt das auch nicht (Content-Security-Policy). Wer später einen fremden Dienst einbindet, muss ihn dort eintragen.

**Nach jeder Änderung an Karte, Schriften oder Bildern** in `sw.js` die Nummer in `CACHE` hochzählen, sonst zeigen installierte Apps die alten Dateien. Für die Tabellen in `daten/` ist das nicht nötig.

### 3D-Bibliothek

`karte/three.min.js` ist three.js 0.170 (MIT-Lizenz, `karte/three-LICENSE.txt`), auf die benutzten Teile verkleinert. Neu bauen, wenn die Karte weitere Teile von three.js braucht (dann zuerst in `karte/three-auswahl.js` ergänzen):

```
mkdir bau && cd bau && npm init -y && npm i three@0.170.0 esbuild
cp ../karte/three-auswahl.js .
npx esbuild three-auswahl.js --bundle --minify --format=esm --target=es2021 --legal-comments=none --outfile=../karte/three.min.js
```

Den Ordner `bau` danach löschen.

## Programm pflegen

Programm, Après-Ski-Deals und Einstellungen stehen als Tabellen im Ordner `daten/` und lassen sich auf github.com im Browser ändern, ohne den Code anzufassen. Die Anleitung mit allen Spalten steht in [`daten/ANLEITUNG.md`](daten/ANLEITUNG.md). Die Demo liest `daten/demo-2026/`.

Nutzungszahlen (GoatCounter, ohne Cookies) und die Feedback-Karte am Abreisetag schalten sich ein, sobald in `daten/einstellungen.csv` ein Statistik-Code steht.

## Mitteilungen

Wer in der App die Event-Erinnerungen einschaltet, bekommt 15 Minuten vor jedem Event eine Meldung und dazu die Nachrichten vom Team, auch bei geschlossener App (iPhone: installierte App, ab iOS 16.4). Dahinter steht ein kleiner Push-Dienst bei Cloudflare, Quellcode und Aufbau in [`push/`](push/README.md). Das Team sendet über `team.html`: Änderungen am Programm und freie Infos stehen in der App unter „Updates“ und gehen auf Wunsch als Mitteilung aufs Handy. Das Passwort dafür wird einmal im Cloudflare-Dashboard festgelegt (siehe [`daten/ANLEITUNG.md`](daten/ANLEITUNG.md)).

**So reist eine Änderung.** Sie steckt im Link der Meldung, zum Beispiel `./#e29&war=4_17:00_open-air-konzert&zeit=18:00&ende=21:00&ort=Le%20Board`. `war` nennt Tag, Uhrzeit und Titel aus der Tabelle und findet damit das Event, `tag`, `zeit`, `ende`, `ort` und `aus=1` nennen das Neue. Die App (`updApply()` in `index.html`) und die Team-Seite (`applied()` in `team.html`) lesen die Links nach denselben Regeln, die neueste Meldung gewinnt. Wird eine Meldung zurückgenommen, gilt wieder der Stand davor. Wer hier etwas ändert, muss beide Stellen ändern. Die App fragt in der Woche alle zweieinhalb Minuten nach, dazu bei jedem Öffnen und sobald eine Mitteilung ankommt.

**Probelauf.** `team.html?demo` arbeitet mit der Beispielwoche und legt Meldungen nur im Browser ab. `?demo` zeigt sie im selben Browser zwölf Stunden lang.

## Liftzeiten

Die App zeigt für jeden Lift in Val Thorens und Orelle die erste und letzte Fahrt. Zwei Quellen, in dieser Reihenfolge:

1. `api/lifte` (Datei `functions/api/lifte.js`): liest das offizielle Bulletin des Skigebiets (Lumiplan, `bulletinv3.lumiplan.pro`, Station `val-thorens`) und gibt Name, Art, Öffnung, Schluss und Status zurück. Die App fragt höchstens alle 10 Minuten, Cloudflare hält die Antwort ebenso lange vor. Läuft nur bei Cloudflare Pages.
2. `daten/lifte.csv`: die Grundlage, wenn das Bulletin nicht erreichbar ist (und für die alte Adresse bei GitHub Pages). Vor der Woche einmal mit dem Bulletin abgleichen, Spalten siehe [`daten/ANLEITUNG.md`](daten/ANLEITUNG.md).

Die Zeiten sind die geplanten Zeiten des Betreibers. Bei Wind oder Lawinengefahr gelten die Anzeigen am Lift.

Läuft als Web-App: auf dem iPhone in Safari über „Zum Home-Bildschirm“ installierbar.

Kartengrundlage: Höhendaten (Terrain Tiles) und © OpenStreetMap-Mitwirkende. Pisten, Lifte und Hütten sind Näherungen, am Berg gelten Beschilderung und offizieller Pistenplan.

Liftstationen und Hütten stehen mit ihren echten Grundrissen und Höhen im Modell. Die Grundrisse stammen aus der BD TOPO® des IGN (Licence Ouverte 2.0), Form und Farben sind nach den Luftbildern des IGN gesetzt. In `karte/daten.js` liegen sie unter `GEO.s` (Stationen: Liftenden, Form, Dach- und Wandfarbe, Höhe, Grundriss) und `GEO.h` (Hüttenteile: Chalet, Flachdach, Terrasse, Pergola, Bartresen). Die Formen der Stationen: `cap` Stationshaube, `flat` Halle mit Flachdach, `gable` Halle mit Satteldach, `barrel` Tonnendach, `truss` offenes Stahlfachwerk. Förderbänder sind Lifte der Art 4, überdachte tragen `c` (1 klare Galerie, 2 weiße Röhre).
Bergwetter: Vorhersage von MET Norway (api.met.no), Lizenz CC BY 4.0, in der App zusammengefasst.
Liftzeiten: Bulletin der Bergbahnen Val Thorens / Orelle (Lumiplan).
Fotos (Ordner `img/`): Ski & Boarderweek / E&P Reisen und Events.
