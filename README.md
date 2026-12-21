# Ski- & Boarderweek 2026 – App Val Thorens

Interaktive 3D-Karte mit Programm und Event-Orten für die Ski & Boarderweek (12.–19.12.2026).
Dazu ein 3D-Pistenplan mit Pisten, Liften und Hütten rund um Val Thorens und das Bergwetter für die Woche.
Die Seite läuft mit echter Uhrzeit, echter Wettervorhersage und echtem Standort. Vor der Woche zeigt sie hinter dem ersten Tor „Noch“ einen Countdown mit Neuigkeiten, Checkliste und dem Hauptact jedes Tages (Vorführung: `?demo=vorher`). Nach der Woche zeigt sie den nächsten Termin (11.–18.12.2027), „Jetzt buchen“, Instagram, den WhatsApp-Kanal und eine Demo. Mit `?demo` in der Adresse läuft die Woche 2026 als Vorführung, so als wäre gerade Mittwoch, 16.12., mit Beispielwetter und Beispielstandort; unter Info, „Demo-Uhrzeit“ lässt sich die Uhrzeit ändern.

Für Gäste: Erinnerungen pro Event (Meldung in der App 15 Minuten vorher, dazu ein Kalendereintrag mit Alarm aus dem Ordner `cal/`), der Einstieg „Ankommen“ mit dem Anreisetag in vier Schritten samt Skipass-Abholung und einer Checkliste vor der Reise (direkt erreichbar über `#start`), und der WhatsApp-Kanal im Menü und am Ende jedes Tagesprogramms.

Vorgemerkte Events stehen gesammelt unter „Deine Erinnerungen“, alle Bar-Angebote unter „Après-Ski-Deals“ (beides am Ende des Tagesprogramms und unter Info).

Beim ersten Öffnen führen kurze Schritte durch den Start: Willkommen, Hotel wählen (oder die eigene Unterkunft selbst auf der Karte markieren, wenn separat gebucht wurde) und App installieren. Der Hauptact jedes Tages ist in der Liste gelb markiert, im Kopf des Programms steht, was gerade läuft. Die Start-Schritte lassen sich jederzeit über `#assistent` öffnen.

## Adresse und Veröffentlichung

Die App läuft unter https://boarderweek-app.pages.dev (Cloudflare Pages, verbunden mit diesem Repository: jeder Commit auf `main` wird in etwa einer Minute veröffentlicht). Der Build schreibt nur `daten/stand.txt` (Zeitpunkt der Veröffentlichung, für den „Programm-Stand“ unter dem Programm), sonst wird nichts gebaut. `_headers` setzt dort `noindex` und Sicherheits-Header. Die alte Adresse https://philipply.github.io/boarderweek/ läuft vorerst parallel.

## Programm pflegen

Programm, Après-Ski-Deals und Einstellungen stehen als Tabellen im Ordner `daten/` und lassen sich auf github.com im Browser ändern, ohne den Code anzufassen. Die Anleitung mit allen Spalten steht in [`daten/ANLEITUNG.md`](daten/ANLEITUNG.md). Die Demo liest `daten/demo-2026/`.

Nutzungszahlen (GoatCounter, ohne Cookies) und die Feedback-Karte am Abreisetag schalten sich ein, sobald in `daten/einstellungen.csv` ein Statistik-Code steht.

## Mitteilungen

Wer in der App Mitteilungen erlaubt, bekommt Erinnerungen 15 Minuten vor seinen Events und Nachrichten vom Team, auch bei geschlossener App (iPhone: installierte App, ab iOS 16.4). Dahinter steht ein kleiner Push-Dienst bei Cloudflare, Quellcode und Aufbau in [`push/`](push/README.md). Das Team sendet über `team.html`, wahlweise als Mitteilung, als Neuigkeit in der App oder beides; das Passwort dafür wird einmal im Cloudflare-Dashboard festgelegt (siehe [`daten/ANLEITUNG.md`](daten/ANLEITUNG.md)).

Läuft als Web-App: auf dem iPhone in Safari über „Zum Home-Bildschirm“ installierbar.

Kartengrundlage: Höhendaten (Terrain Tiles) und © OpenStreetMap-Mitwirkende. Pisten, Lifte und Hütten sind Näherungen, am Berg gelten Beschilderung und offizieller Pistenplan.
Bergwetter: Vorhersage von MET Norway (api.met.no), Lizenz CC BY 4.0, in der App zusammengefasst.
Fotos (Ordner `img/`): Ski & Boarderweek / E&P Reisen und Events.
