# Programm pflegen

Die App liest ihr Programm aus Tabellen in diesem Ordner. Wer eine Tabelle ändert, ändert die App. Neue Inhalte sind etwa eine Minute nach dem Speichern online und kommen beim nächsten Öffnen der App an.

Die App liegt unter https://boarderweek-app.pages.dev (Cloudflare Pages). Jede Änderung hier im Repository wird dort automatisch neu veröffentlicht. Die alte Adresse https://philipply.github.io/boarderweek/ läuft vorerst parallel weiter.

## So änderst du eine Tabelle auf github.com

1. Datei anklicken, zum Beispiel `programm.csv`.
2. Oben rechts auf den Stift (Edit) tippen.
3. Zeile ändern, ergänzen oder löschen. Kommas trennen die Spalten. Steht in einem Feld selbst ein Komma, kommt das ganze Feld in Anführungszeichen: `"Apéro, Udo West"`.
4. „Commit changes…“ und dann noch einmal „Commit changes“ tippen.

Lieber in Excel oder Google Tabellen arbeiten? Datei herunterladen, bearbeiten, als CSV speichern (Komma oder Semikolon, beides geht) und wieder hochladen.

## Prüfen, ob alles stimmt

https://boarderweek-app.pages.dev/team.html#tabellen prüft die Tabellen, ohne Passwort. Die Seite liest Programm und Deals und nennt Zeilen, die in der App fehlen (Datum oder Uhrzeit nicht lesbar, falsches Jahr), und Hinweise wie unbekannte Orte, falsch geschriebene Kategorien oder doppelte Zeilen, jeweils mit Zeilennummer. Mit „Eigene Datei prüfen“ geht das schon vor dem Hochladen.

## Die Tabellen

| Datei | Inhalt |
|---|---|
| `programm.csv` | Programm der aktuellen bzw. nächsten Woche |
| `deals.csv` | Après-Ski-Deals |
| `einstellungen.csv` | Nächster Termin, Buchungslink, Statistik, optionale Links auf Google-Tabellen |
| `neuigkeiten.csv` | Optional: Neuigkeiten, die in der App stehen sollen (meist einfacher über die Team-Seite, siehe unten) |
| `lifte.csv` | Liftzeiten als Grundlage, falls das offizielle Bulletin nicht erreichbar ist |
| `demo-2026/` | Die Woche 2026 für die Demo (`?demo` in der Woche, `?demo=vorher` 17 Tage davor). Nicht ändern. |

## programm.csv

Eine Zeile pro Programmpunkt.

| Spalte | Pflicht | Beispiel | Hinweis |
|---|---|---|---|
| Datum | ja | `2027-12-11` oder `11.12.2027` | Der früheste Tag ist Tag 1 der Woche. Die Woche hat 8 Tage (Anreise bis Abreise). Eine einzelne Zeile mit falschem Jahr wird weggelassen. |
| Start | ja | `23:00` | |
| Ende | nein | `04:00` | Leer: Partys laufen 4 Stunden, alles andere 90 Minuten. Endet nach Mitternacht? Einfach die Uhrzeit eintragen. |
| Ab | nein | `ja` | Zeigt „ab 9:00“ statt einer festen Startzeit. |
| Titel | ja | `Opening Party` | |
| Kategorie | ja | `Party` | Eine von: Party, Ski & Board, Fun & Test, Chill, Service. Bestimmt Farbe und Symbol. |
| Ort | nein | `Jackie` | Bekannte Orte stehen auf der Karte (Liste unten). Ein anderer Name erscheint nur als Text. Leer: „Überall im Ort“, bei Service „In deiner Unterkunft“. |
| Infos | nein | `Welcome Shots \| Einlass ab 22 Uhr` | Mehrere Punkte mit `\|` trennen. |
| Line-up | nein | `Apéro \| Udo West \| PA69` | Mehrere Acts mit `\|` trennen. |
| Hinweis | nein | `Wegen Wind auf 13 Uhr verschoben` | Erscheint fett in Liste und Event. |
| Emoji | nein | `🎤` | Steht in der Liste vor dem Titel. Leer lassen: die App wählt selbst eins nach Titel und Kategorie (z. B. 🍻 Snowbase, 🪩 Club, 🏂 Freestyle, 🎿 TestArea, 🚌 Bus). Die Spalte muss es nicht geben. |

**Bekannte Orte:** Le Board, Rooftop Le Board, Le Rooftop, Forum Joseph Fontanet, Place de Caron, Place des Arolles, Easy Funpark, 360° Bar, Jackie, Saloon, Club Malaysia, Fahrenheit 7. Auch alle Hotels und Residenzen aus der Hotelwahl gehen. Neue Orte müssen einmal in die App eingebaut werden.

**Hauptact des Tages** (gelb markiert): wählt die App selbst, Party vor Ski, bei Gleichstand der Punkt mit dem größten Line-up.

**„geändert“ und „neu“:** setzt die App von selbst. Wer die App schon offen hatte, sieht 48 Stunden lang „geändert“ an Punkten mit neuer Uhrzeit, neuem Ort oder neuem Hinweis, und „neu“ an neuen Punkten. Unter dem Programm steht der Programm-Stand. Ändert sich das Programm, während jemand die App offen hat, erscheint oben „Neuer Programmstand“ zum Antippen.

**Ankommen:** Die vier Schritte am Anreisetag lesen Zeiten aus Punkten mit „Baggage“, „Check-In | Event“, „Check-In | Unterk“, „Opening“ und „Welcome“ im Titel. Fehlen sie, stehen dort Standardzeiten.

## deals.csv

| Spalte | Beispiel |
|---|---|
| Bar | `Jackie` |
| Angebot | `Bier` |
| Preis | `9 €`, `−1 €` (wird zu „1 € günstiger“) oder `−15 %` (wird zu „15 % Rabatt“) |

Ist die Bar ein bekannter Ort, erscheinen ihre Deals auch auf der Ortsseite und bei Events dort.

## einstellungen.csv

| Eintrag | Bedeutung |
|---|---|
| Nächste Woche von / bis | Termin für die Seite zwischen zwei Wochen (Countdown). Ohne Termin steht dort „Bald“ |
| Buchungslink | Ziel von „Jetzt buchen“, am besten direkt die Seite mit Preisen und Buchung |
| Statistik-Code | Name der Seite bei GoatCounter (z. B. `boarderweek` für boarderweek.goatcounter.com). Leer: keine Zählung, kein Feedback. |
| Programm-Link / Deals-Link | Optional: Link auf eine als CSV veröffentlichte Google-Tabelle mit denselben Spalten (in Google Tabellen: Datei, Teilen, Im Web veröffentlichen, CSV). Dann gilt die Google-Tabelle statt der Datei hier. Noch nicht mit einer echten Google-Tabelle ausprobiert: vor dem Einsatz einmal testen. |

## lifte.csv

Die App holt die Liftzeiten selbst vom offiziellen Bulletin des Skigebiets und zeigt dann „Stand“ mit Uhrzeit. Diese Tabelle ist die Grundlage für den Fall, dass das Bulletin nicht erreichbar ist. Vor der Woche einmal abgleichen: https://www.les3vallees.com/en/live/lifts-and-trails-opening/val-thorens

| Spalte | Beispiel |
|---|---|
| Lift | `Péclet` (Name wie im Bulletin, ohne „Funitel“ oder „Télésiège“) |
| Art | `Seilbahn`, `Gondel`, `Funitel`, `Sessellift`, `Schlepplift` oder `Förderband` |
| Auf | `09:15` |
| Zu | `16:15` |

Fällt ein Lift für die ganze Woche aus, die Zeile löschen.

## Vor der Woche

Sobald das neue Programm in `programm.csv` steht, zeigt die App bis zur Anreise eine eigene Ansicht hinter dem ersten Tor „Noch“: Countdown, Updates vom Team, die nächsten offenen Punkte der Checkliste, den Hauptact jedes Tages, WhatsApp-Kanal und Instagram. Am Anreisetag um 0 Uhr springt sie von selbst auf das Programm. Vorführen lässt sich das mit `?demo=vorher`.

## neuigkeiten.csv

Eine Zeile pro Meldung. Neuere stehen oben, Meldungen mit einem Datum in der Zukunft erscheinen erst ab dann.

| Spalte | Pflicht | Beispiel |
|---|---|---|
| Datum | ja | `2027-11-20` oder `20.11.2027` |
| Uhrzeit | nein | `18:00` (leer: 12 Uhr) |
| Titel | ja | `Line-up fürs Open Air steht` |
| Text | nein | `Mittwoch auf dem Rooftop Le Board, Einlass ab 16 Uhr.` |
| Link | nein | `./#e29` öffnet das Event mit dieser Nummer (Reihenfolge in `programm.csv`, ab 0 gezählt), `https://…` eine Webseite |

Kurzfristige Änderungen am Programm gehören auf die Team-Seite (nächster Abschnitt), nicht hierher.

## Kurzfristige Änderungen und Infos senden

Wer in der App die Event-Erinnerungen eingeschaltet hat (ein Schalter für alle Events, im Start-Wizard oder unter Info), bekommt 15 Minuten vor jedem Event eine Meldung und dazu die Nachrichten vom Team, auch bei geschlossener App. Beginnen mehrere Events gleichzeitig, kommt eine gemeinsame Meldung. Auf dem iPhone geht das nur in der installierten App (ab iOS 16.4). Alles, was das Team sendet, steht außerdem in der App unter „Updates“, auch für alle, die keine Mitteilungen eingeschaltet haben.

**Einmalig: Team-Passwort festlegen.** Auf dash.cloudflare.com: Workers & Pages, `boarderweek-push`, Einstellungen, Variablen und Secrets, Hinzufügen. Typ „Secret“, Name `ADMIN_TOKEN`, Wert ein selbst gewähltes Passwort mit mindestens 12 Zeichen, dann bereitstellen.

**Erst üben:** https://boarderweek-app.pages.dev/team.html?demo ist ein Probelauf ohne Passwort. Er arbeitet mit der Beispielwoche und sendet nichts. Was ihr dort abschickt, seht ihr im selben Browser in der Demo der App.

**Programm ändern (neue Uhrzeit, neuer Ort, anderer Tag, Absage):**

1. https://boarderweek-app.pages.dev/team.html öffnen und mit dem Team-Passwort anmelden.
2. Tag wählen und das Event antippen.
3. „Zeit“, „Ort“ oder „Fällt aus“ antippen und das Neue eintragen. Verschiebt ihr den Beginn, wandert das Ende mit. Ein Text für die Gäste ist freiwillig („Wegen Wind ziehen wir um“). Nur ein Text ohne Änderung geht auch, dann bekommt das Event eine Info.
4. „Weiter“ zeigt die fertige Mitteilung. Überschrift und Text entstehen von selbst, ihr könnt beide dort antippen und frei umschreiben. An Uhrzeit und Ort im Programm ändert das nichts.
5. „An alle senden“. Ist „Mitteilung aufs Handy“ aus, ändert sich nur das Programm in der App.

Die Änderung gilt sofort in Programm, Karte, Suche und Erinnerungen, die alte Angabe steht durchgestrichen daneben. `programm.csv` muss dafür niemand anfassen. Wer sie trotzdem anpasst, nimmt die Änderung danach auf der Team-Seite zurück.

**Info an alle:** der gelbe Knopf unten, für alles ohne festes Event, zum Beispiel „Shuttle fährt früher“.

**Zurücknehmen:** Unter „Gerade in der App“ steht alles, was ihr gesendet habt. „Zurücknehmen“ stellt den Stand davor wieder her. Schon zugestellte Mitteilungen bleiben auf den Handys, schickt also am besten eine Info hinterher.

„Testmitteilung an mich“ ganz unten prüft, ob Mitteilungen auf eurem Gerät ankommen (klappt, wenn dort in der App die Event-Erinnerungen an sind).

Für alles, was alle wissen müssen, bleibt der WhatsApp-Kanal der Weg, der alle erreicht. Mitteilungen ergänzen ihn für Kurzfristiges.

Technik und Datenschutz: `push/README.md`.

## Neue Saison anlegen

1. In `programm.csv` alle alten Zeilen löschen und das neue Programm eintragen. Solange keine Zeile drinsteht, zeigt die App „Nächste Boarderweek“ mit Termin aus `einstellungen.csv`.
2. `deals.csv` aktualisieren.
3. In `einstellungen.csv` den Termin danach auf das Folgejahr setzen.
4. `lifte.csv` mit dem offiziellen Bulletin abgleichen.
